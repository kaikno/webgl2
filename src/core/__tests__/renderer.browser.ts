import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  createBox,
  createFullscreenTriangle,
  createPlane,
  createTriangle,
  Matrix4,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  Renderer,
  Vector2,
  Vector3,
} from '../../index.js';

function createTestContext() {
  const gl = document.createElement('canvas').getContext('webgl2', { antialias: false });

  if (!gl) {
    throw new Error('Tests require WebGL2');
  }

  return gl;
}

const gl = createTestContext();
let renderer: Renderer;
const resources: Array<{ dispose(): void }> = [];

function trackResource<T extends { dispose(): void }>(resource: T) {
  resources.push(resource);
  return resource;
}

beforeEach(() => {
  renderer = trackResource(new Renderer(gl));
  renderer.resize({ width: 16, height: 16, pixelRatio: 2 }).clear();
});

afterEach(() => {
  for (const resource of resources.splice(0).reverse()) {
    resource.dispose();
  }

  expect(gl.getError()).toBe(gl.NO_ERROR);
});

const vertex = `#version 300 es
in vec3 position;
void main(){gl_Position=vec4(position,1.);}`;

const fragment = `#version 300 es
precision highp float;
out vec4 color;
void main(){color=vec4(1.,0.,0.,1.);}`;

function readPixel(x = 16, y = 16) {
  const data = new Uint8Array(4);
  gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, data);
  return [...data];
}

const red = [255, 0, 0, 255];
const green = [0, 255, 0, 255];
const clear = [0, 0, 0, 0];

it('renders a triangle with explicit clearing and pixel ratio', () => {
  const geometry = trackResource(renderer.createGeometry(createTriangle()));
  const program = trackResource(renderer.createProgram({ vertex, fragment }));

  renderer.render(new Mesh({ geometry, program }));

  expect(gl.drawingBufferWidth).toBe(32);
  expect(readPixel()).toEqual(red);
  expect(readPixel(0, 31)).toEqual(clear);

  renderer.clear();
  expect(readPixel()).toEqual(clear);
});

it('reuses indexed buffers with different locations and aliases', () => {
  const geometry = trackResource(renderer.createGeometry(createPlane()));

  for (const slot of [1, 3, 1]) {
    const program = trackResource(
      renderer.createProgram({
        vertex: vertex
          .replace('in vec3', `layout(location=${slot}) in vec3`)
          .replaceAll('position', 'point'),
        fragment,
        attributes: { position: 'point' },
      }),
    );

    renderer.clear().render(new Mesh({ geometry, program }));
    expect(readPixel()).toEqual(red);
  }

  geometry.updateAttribute('position', new Float32Array(12));
  renderer
    .clear()
    .render(
      new Mesh({ geometry, program: trackResource(renderer.createProgram({ vertex, fragment })) }),
    );

  expect(readPixel()).toEqual(clear);
  expect(() => geometry.updateAttribute('position', new Float32Array(1))).toThrow('length');
});

it('keeps per-object uniforms independent when sharing a program', () => {
  const program = trackResource(
    renderer.createProgram({
      vertex: vertex
        .replace('void main', 'uniform mat4 world; void main')
        .replace('=vec4', '=world*vec4'),
      fragment: fragment
        .replace('void main', 'uniform vec4 tint; void main')
        .replace('vec4(1.,0.,0.,1.)', 'tint'),
      automatic: { model: 'world' },
    }),
  );

  const geometry = trackResource(renderer.createGeometry(createPlane()));
  const left = new Mesh({ geometry, program, uniforms: { tint: [1, 0, 0, 1] } });
  const right = new Mesh({ geometry, program }).setUniform('tint', [0, 1, 0, 1]);

  left.transform.moveTo([-0.5, 0, 0]);
  right.transform.moveTo([0.5, 0, 0]);

  renderer.render([left, right]);

  expect(readPixel(8)).toEqual(red);
  expect(readPixel(24)).toEqual(green);
});

it('projects an indexed box with both cameras', () => {
  const program = trackResource(
    renderer.createProgram({
      vertex: `#version 300 es
 in vec3 position;
 uniform mat4 projection,view,model;
 void main(){gl_Position=projection*view*model*vec4(position,1.);}`,
      fragment,
    }),
  );

  const geometry = trackResource(renderer.createGeometry(createBox()));
  const mesh = new Mesh({ geometry, program, state: { cull: 'back' } });

  expect(() => renderer.render(mesh)).toThrow('Camera');

  const perspective = new PerspectiveCamera({ fov: 1, aspect: 1, near: 0.1, far: 10 });
  const orthographic = new OrthographicCamera({
    left: -1,
    right: 1,
    bottom: -1,
    top: 1,
    near: 0,
    far: 10,
  });

  for (const camera of [perspective, orthographic]) {
    renderer.clear().render(mesh, { camera });
    expect(readPixel()).toEqual(red);
    expect(readPixel(1, 1)).toEqual(clear);
  }
});

it('uploads scalar, vector and matrix values and rejects missing or invalid values', () => {
  const geometry = trackResource(renderer.createGeometry(createFullscreenTriangle()));
  const program = trackResource(
    renderer.createProgram({
      vertex,
      fragment: `#version 300 es
 precision highp float;
 uniform mat4 m;
 uniform mat3 basis;
 uniform bool enabled;
 uniform vec2 point;
 uniform vec3 tint;
 uniform float alpha;
 uniform int mode;
 out vec4 color;
 void main(){
 color=enabled && mode==2 ? m*vec4(basis*tint*point.x,alpha):vec4(0.);
 }`,
    }),
  );

  const mesh = new Mesh({
    geometry,
    program,
    uniforms: {
      m: new Matrix4(),
      basis: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      point: new Vector2(1, 0),
      tint: new Vector3(1, 0, 0),
      mode: 2,
      enabled: true,
    },
  });

  expect(() => renderer.render(mesh)).toThrow('Missing uniform: alpha');
  expect(() => renderer.render(mesh.setUniform('alpha', [1]))).toThrow('Invalid uniform');

  renderer.render(mesh.setUniform('alpha', 1));
  expect(readPixel()).toEqual(red);
});

it('samples an updated texture and a resized framebuffer in one pass', () => {
  const target = trackResource(
    renderer.createRenderTarget({ width: 4, height: 4, depth: 'buffer' }),
  );
  const geometry = trackResource(renderer.createGeometry(createFullscreenTriangle()));
  const program = trackResource(
    renderer.createProgram({
      vertex,
      fragment: fragment
        .replace('void main', 'uniform vec2 resolution; void main')
        .replace('1.,0.,0.,1.', 'resolution.x/8.,0.,0.,1.'),
    }),
  );
  const mesh = new Mesh({ geometry, program });

  renderer.clear(target).render(mesh, { target });
  expect(readPixel(1, 1)[0]).toBeCloseTo(128, 0);

  target.resize({ width: 8, height: 8 });
  renderer.clear(target).render(mesh, { target });

  const source = trackResource(
    renderer.createTexture(
      { width: 1, height: 1, data: new Uint8Array(green) },
      { filter: 'nearest' },
    ),
  );

  const combine = trackResource(
    renderer.createProgram({
      vertex,
      fragment: `#version 300 es
 precision highp float;
 uniform sampler2D image,pass;
 out vec4 color;
 void main(){color=texture(image,vec2(.5))+texture(pass,vec2(.5));}`,
    }),
  );

  const output = new Mesh({
    geometry,
    program: combine,
    uniforms: { image: source, pass: target.color },
  });

  renderer.render(output);
  expect(readPixel(31, 31)).toEqual([255, 255, 0, 255]);

  source.upload({ width: 1, height: 1, data: new Uint8Array(clear) });
  renderer.clear().render(output);
  expect(readPixel()).toEqual(red);

  expect(() => renderer.render(output, { target })).toThrow('active render target');

  target.dispose();
  expect(() => renderer.render(output)).toThrow('disposed');
});

it('blends in submission order and restores depth writes for clearing', () => {
  const geometry = trackResource(renderer.createGeometry(createFullscreenTriangle()));
  const first = new Mesh({
    geometry,
    program: trackResource(renderer.createProgram({ vertex, fragment })),
  });
  const second = new Mesh({
    geometry,
    program: trackResource(
      renderer.createProgram({ vertex, fragment: fragment.replace('1.,0.,0.,1.', '0.,1.,0.,.5') }),
    ),
    state: { depth: 'none', blend: 'alpha' },
  });

  renderer.render([first, second]);
  expect(readPixel()[1]).toBeCloseTo(128, 0);

  renderer.clear().render(first);
  expect(readPixel()).toEqual(red);
});

describe('diagnostics and ownership', () => {
  it('reports the failing stage, source and link errors', () => {
    expect(() => renderer.createProgram({ vertex: 'broken', fragment })).toThrow(
      /vertex shader compilation failed[\s\S]*1 \| broken/,
    );

    expect(() => renderer.createProgram({ vertex, fragment: 'broken' })).toThrow(
      'fragment shader compilation failed',
    );

    expect(() =>
      renderer.createProgram({
        vertex,
        fragment: fragment
          .replace('void main', 'in vec4 missing; void main')
          .replace('vec4(1.,0.,0.,1.)', 'missing'),
      }),
    ).toThrow('link failed');
  });

  it('rejects mixed contexts and disposed resources', () => {
    const other = trackResource(new Renderer(document.createElement('canvas')));
    const geometry = trackResource(renderer.createGeometry(createTriangle()));
    const program = trackResource(renderer.createProgram({ vertex, fragment }));
    const mesh = new Mesh({ geometry, program });

    expect(() => other.render(mesh)).toThrow('different WebGL2 context');

    geometry.dispose();
    geometry.dispose();
    expect(() => renderer.render(mesh)).toThrow('disposed');

    program.dispose();
    expect(() => renderer.render(mesh)).toThrow('disposed');

    renderer.dispose();
    expect(() => renderer.clear()).toThrow('disposed');
  });

  it('rejects missing attributes and bad pixel lengths', () => {
    const geometry = trackResource(
      renderer.createGeometry({
        attributes: { other: { size: 2, data: new Float32Array([0, 1]) } },
      }),
    );
    const program = trackResource(renderer.createProgram({ vertex, fragment }));

    expect(() => renderer.render(new Mesh({ geometry, program }))).toThrow('position');
    expect(() => renderer.createTexture({ width: 1, height: 1, data: new Uint8Array(3) })).toThrow(
      'RGBA8',
    );
  });
});

it('accepts a decoded image and updates from a playing video frame', async () => {
  const source = document.createElement('canvas');
  source.width = source.height = 8;
  const paint = source.getContext('2d');
  if (!paint) {
    throw new Error('Missing canvas 2D context');
  }

  paint.fillStyle = '#ff0000';
  paint.fillRect(0, 0, 8, 8);

  const image = new Image();
  image.src = source.toDataURL();
  await image.decode();

  const texture = trackResource(renderer.createTexture(image));
  const mesh = new Mesh({
    geometry: trackResource(renderer.createGeometry(createFullscreenTriangle())),
    program: trackResource(
      renderer.createProgram({
        vertex,
        fragment: fragment
          .replace('void main', 'uniform sampler2D image; void main')
          .replace('vec4(1.,0.,0.,1.)', 'texture(image,vec2(.5))'),
      }),
    ),
    uniforms: { image: texture },
  });

  renderer.render(mesh);
  expect(readPixel()).toEqual(red);

  const video = document.createElement('video');
  const stream = source.captureStream(10);
  video.srcObject = stream;
  video.muted = true;

  try {
    paint.fillStyle = '#00ff00';
    paint.fillRect(0, 0, 8, 8);
    await video.play();

    texture.upload(video);
    renderer.clear().render(mesh);
    expect(readPixel()[1]).toBeGreaterThan(245);
  } finally {
    for (const trackResource of stream.getTracks()) {
      trackResource.stop();
    }
    video.srcObject = null;
  }
});

it('allows explicit control over conventional names and 32-bit indices', () => {
  const program = trackResource(
    renderer.createProgram({
      vertex,
      automatic: { resolution: null },
      fragment: fragment
        .replace('void main', 'uniform float resolution; void main')
        .replace('1.,0.,0.,1.', 'resolution,0.,0.,1.'),
    }),
  );

  const data = createPlane();
  if (!data.indices) {
    throw new Error('Expected indexed plane');
  }

  data.indices = new Uint32Array(data.indices);
  const geometry = trackResource(renderer.createGeometry(data));

  renderer.render(new Mesh({ geometry, program, uniforms: { resolution: 1 } }));
  expect(readPixel()).toEqual(red);
});
