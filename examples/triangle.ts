import { createTriangle } from '../src/index.js';
import type { Example } from './stage.js';

export const createTriangleExample: Example = (stage) => {
  const mesh = stage.createMesh({
    data: createTriangle(),

    vertex: `#version 300 es
 in vec3 position;
 uniform vec2 resolution;
 out vec3 tint;

 void main(){
   vec2 scale = min(resolution.x, resolution.y) / resolution;
   vec2 p = position.xy * vec2(.49,.424) + vec2(0.,.16);
   gl_Position = vec4(p * scale + vec2(0.,.06), 0., 1.);

   tint = gl_VertexID == 0 ? vec3(.2,.25,1.) :
          gl_VertexID == 1 ? vec3(1.,.2,.36) : vec3(.35,1.,.92);
 }`,

    fragment: `#version 300 es
 precision highp float;
 in vec3 tint;
 out vec4 color;

 void main(){ color = vec4(tint,1.); }`,
  });

  return () => stage.renderer.render(mesh);
};
