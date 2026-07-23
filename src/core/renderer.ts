import type { Camera } from '../cameras/camera.js';
import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';
import { Geometry } from './geometry.js';
import type { Mesh } from './mesh.js';
import type { ProgramOptions } from './program.js';
import { Program } from './program.js';
import type { TargetOptions } from './render-target.js';
import { RenderTarget } from './render-target.js';
import type { Dimensions, Source, TextureOptions } from './texture.js';
import { Texture, validateDimensions } from './texture.js';
import type { VertexData } from './vertex-data.js';

export interface RendererOptions {
  background?: readonly [number, number, number, number];
  alpha?: 'opaque' | 'transparent';
  antialias?: 'none' | 'multisample';
}

export interface CanvasSize extends Dimensions {
  pixelRatio?: number;
}

export interface Pass {
  camera?: Camera;
  target?: RenderTarget;
}

export class Renderer {
  private readonly gl: GL;
  private readonly resources: Resources;
  private readonly background: readonly [number, number, number, number];

  constructor(canvasOrContext: HTMLCanvasElement | GL, options: RendererOptions = {}) {
    const contextOptions: WebGLContextAttributes = {
      alpha: options.alpha !== 'opaque',
      antialias: options.antialias === 'multisample',
    };

    const gl =
      'getContext' in canvasOrContext
        ? canvasOrContext.getContext('webgl2', contextOptions)
        : canvasOrContext;
    if (!gl) {
      throw new Error('WebGL2 is unavailable');
    }

    this.gl = gl;
    this.resources = new Resources(gl);
    this.background = options.background ?? [0, 0, 0, 0];
  }

  createProgram(options: ProgramOptions) {
    this.resources.assertUsable(this.gl);
    return new Program(this.gl, options);
  }

  createGeometry(vertexData: VertexData) {
    this.resources.assertUsable(this.gl);
    return new Geometry(this.gl, vertexData);
  }

  createTexture(source: Source, options?: TextureOptions) {
    this.resources.assertUsable(this.gl);
    return new Texture(this.gl, source, options);
  }

  createRenderTarget(options: TargetOptions) {
    this.resources.assertUsable(this.gl);
    return new RenderTarget(this.gl, options);
  }

  resize(size: CanvasSize) {
    const gl = this.gl;
    this.resources.assertUsable(gl);

    const pixelRatio = size.pixelRatio ?? 1;
    if (!(size.width > 0 && size.height > 0 && pixelRatio > 0)) {
      throw new RangeError('Expected positive canvas size and pixel ratio');
    }

    const width = Math.round(size.width * pixelRatio);
    const height = Math.round(size.height * pixelRatio);
    validateDimensions({ width, height });

    if (gl.canvas.width !== width) {
      gl.canvas.width = width;
    }

    if (gl.canvas.height !== height) {
      gl.canvas.height = height;
    }

    this.bindRenderTarget();
    return this;
  }

  private bindRenderTarget(target?: RenderTarget) {
    const gl = this.gl;
    this.resources.assertUsable(gl);

    if (target) {
      return target.bindFramebuffer(gl);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const width = gl.drawingBufferWidth,
      height = gl.drawingBufferHeight;
    gl.viewport(0, 0, width, height);

    return { width, height };
  }

  clear(target?: RenderTarget) {
    const gl = this.gl;
    this.bindRenderTarget(target);

    gl.clearColor(...this.background);
    gl.clearDepth(1);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    return this;
  }

  render(meshes: Mesh | readonly Mesh[], { camera, target }: Pass = {}) {
    const frame = {
      camera,
      size: this.bindRenderTarget(target),
      attachment: target?.color,
    };

    try {
      if ('draw' in meshes) {
        meshes.draw(this.gl, frame);
        return this;
      }

      for (const mesh of meshes) {
        mesh.draw(this.gl, frame);
      }
    } finally {
      this.gl.useProgram(null);
    }

    return this;
  }

  dispose() {
    this.resources.dispose();
  }
}
