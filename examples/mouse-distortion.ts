import { createPlane } from '../src/index.js';
import type { Example } from './stage.js';

const vertex = `#version 300 es
in vec3 position;
uniform vec2 pointer;
uniform vec2 resolution;
uniform float time;
out vec2 coords;

void main() {
 vec2 ratio = resolution / resolution.y;
 vec2 delta = (position.xy * .5 + .5 - pointer) * ratio;
 float r = length(delta);
 float wave = exp(-12. * r * r) * sin(18. * r - time * 2.);

 coords = position.xy * .5 + .5;
 gl_Position = vec4(position.xy + delta * wave * .6 / ratio, 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 coords;
uniform float time;
uniform vec2 resolution;
out vec4 color;

vec3 ribbon(vec2 p, float t, float phase) {
 float x = p.x;
 float spine = .14 * sin(x * 4. + t + phase) + .085 * sin(x * 7. - t * .8);
 float width = .17 + .13 * sin(x * 4.8 + phase - t * .55);
 float y = (p.y - spine) / width;

 float u = .5 + atan(y) / 3.14159;
 float fold = sin(6.28 * u + x * 2.8 + t + phase);
 float v = u + .08 * fold;

 float band = smoothstep(.08,.38,u) * (1. - smoothstep(.61,.92,u));
 float thread = .5 + .5 * cos(v * 400.);
 float lines = mix(.13,pow(thread, 5.),1.-smoothstep(.004,.012,fwidth(v)));
 float shine = pow(.5 + .5 * cos(29. * v + x * 2. + t), 6.);

 float warmth = smoothstep(-.35,.9,sin(x * 3. + u * 4. - t * .6 + phase));
 vec3 base = mix(vec3(.045,.15,1.),vec3(1.,.07,.2),warmth);
 vec3 light = mix(vec3(.18,.94,1.),vec3(1.,.55,.14),warmth);
 vec3 silk = base * (.09 + .65 * lines) + light * shine * (.55 + lines);

 return silk * band * (.4 + .95 * pow(1. - fold * fold, 2.));
}

void main(){
 vec2 p = (coords - .5) * resolution / resolution.y;
 p.y -= .055 + .26 * p.x;
 float t = time * .36;

 vec3 field = ribbon(p, t, .2);
 field += .56 * ribbon(p * vec2(-.92,1.3), t, 3.);

 float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00583))));
 color = vec4(vec3(.014,.02,.046) + field + grain * .016, 1.);
}`;

export const createDistortionExample: Example = (stage) => {
  const mesh = stage.createMesh({
    vertex,
    fragment,
    data: createPlane({ width: 2.4, height: 2.4, columns: 128, rows: 128 }),
  });

  return ({ time, pointer }) => {
    mesh.setUniform('time', time).setUniform('pointer', pointer);
    stage.renderer.render(mesh);
  };
};
