import type { Example } from './stage.js';

export const createParticlesExample: Example = (stage) => {
  const count = 14000;
  const seeds = Float32Array.from({ length: count * 2 }, (_, i) => (i * 0.61803398875) % 1);

  const mesh = stage.createMesh({
    data: { primitive: 'points', attributes: { seed: { size: 2, data: seeds } } },
    state: { depth: 'none', blend: 'additive' },

    vertex: `#version 300 es
 in vec2 seed;
 uniform vec2 resolution;
 uniform float time;
 out vec3 tint;

 void main(){
   float a = seed.x * 6.283185;
   float b = fract(seed.y*133.7)*6.283185;
   float r = .55 + .17*cos(b+time);
   vec3 p = vec3(cos(a)*r,sin(a)*r,.22*sin(b)+.21*cos(a*3.+time));

   float tilt = .8+.42*sin(time*.45);
   mat2 rot = mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
   p.yz = rot*p.yz;
   p.xy = rot*p.xy;

   gl_Position=vec4(p.xy * min(resolution.x,resolution.y) / resolution,p.z,1.);
   gl_PointSize=1.5+3.*fract(seed.y*31.);
   tint=mix(vec3(.15,.55,1.),vec3(1.,.2,.5),.5+.5*sin(a+time));
 }`,

    fragment: `#version 300 es
 precision highp float;
 in vec3 tint;
 out vec4 color;

 void main(){
   float opacity = 1.-smoothstep(.0,.5,distance(gl_PointCoord,vec2(.5)));
   color=vec4(tint,opacity*.7);
 }`,
  });

  return ({ time }) => stage.renderer.render(mesh.setUniform('time', time));
};
