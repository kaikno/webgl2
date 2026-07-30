import { createFullscreenTriangle } from '../src/index.js';
import type { Example } from './stage.js';
import { fullscreenVertexShader } from './stage.js';

export const createRingsExample: Example = ({ createMesh, renderer }) => {
  const mesh = createMesh({
    vertex: fullscreenVertexShader,
    data: createFullscreenTriangle(),
    fragment: `#version 300 es
 precision highp float;
 in vec2 coords;
 uniform vec2 resolution, pointer;
 uniform float time;
 out vec4 color;

 void main(){
   vec2 p = (coords-.5) * resolution / min(resolution.x,resolution.y);
   p -= .18 * (pointer-.5);

   float radius = length(p);
   float angle = atan(p.y,p.x);
   float d = radius + .035*sin(6.*angle+time-9.*radius);
   float rings = pow(.5+.5*cos(d*130.-time*2.),6.);

   vec3 tint = .5+.5*cos(6.*d+time*.4+vec3(0.,4.,2.));
   float glow = exp(-8.*abs(d-.3));
   color = vec4(.018+tint*glow*(.35+1.6*rings),1.);
 }`,
  });

  return ({ time, pointer }) =>
    renderer.render(mesh.setUniform('time', time).setUniform('pointer', pointer));
};
