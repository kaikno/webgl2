import { createBox, PerspectiveCamera } from '../src/index.js';
import type { Example } from './stage.js';

export const createBoxExample: Example = (stage) => {
  const projectionSettings = { fov: 1, aspect: 1, near: 0.1, far: 20 };
  const camera = new PerspectiveCamera(projectionSettings);

  const mesh = stage.createMesh({
    data: createBox(),
    state: { cull: 'back' },

    vertex: `#version 300 es
 in vec3 position;
 in vec3 normal;
 in vec2 uv;
 uniform mat4 projection, view, model;
 out vec3 direction;
 out vec2 coords;

 void main(){
   direction = mat3(model) * normal;
   coords = uv;
   gl_Position = projection * view * model * vec4(position,1.);
 }`,

    fragment: `#version 300 es
 precision highp float;
 in vec3 direction;
 in vec2 coords;
 out vec4 color;

 void main(){
   vec2 edge = min(coords,1.-coords);
   float rim = 1.-smoothstep(.0,.012,min(edge.x,edge.y));

   float light = .5 + .5 * dot(direction,normalize(vec3(-1.,2.,.5)));
   vec3 tint = mix(vec3(.08,.025,.32),vec3(.3,1.,.95),light*light);
   color=vec4(tint*(.55+.45*coords.y)+rim*.5,1.);
 }`,
  });

  return ({ time, pointer, width, height }) => {
    const aspect = width / height;
    camera.configureProjection({ ...projectionSettings, aspect });

    const size = Math.min(1, aspect);
    mesh.transform.scaleTo([size, size, size]);
    mesh.transform
      .moveTo([0, 0.14, 0])
      .rotateTo([pointer[1] - 0.25, time * 0.55 + pointer[0], 0.22]);

    stage.renderer.render(mesh, { camera });
  };
};
