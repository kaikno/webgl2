import { createFullscreenTriangle } from '../src/index.js';
import { createLandscape } from './landscape.js';
import type { Example } from './stage.js';
import { fullscreenVertexShader } from './stage.js';

export const createTransitionExample: Example = (stage) => {
  const { renderer } = stage;
  const target = stage.trackResource(renderer.createRenderTarget({ width: 900, height: 600 }));
  const duskTexture = stage.trackResource(
    renderer.createTexture(createLandscape('dusk'), { orientation: 'flip-y' }),
  );
  const dawnTexture = stage.trackResource(
    renderer.createTexture(createLandscape('dawn'), { orientation: 'flip-y' }),
  );

  const transitionMesh = stage.createMesh({
    data: createFullscreenTriangle(),
    vertex: fullscreenVertexShader,
    uniforms: { first: duskTexture, second: dawnTexture },
    fragment: `#version 300 es
 precision highp float;
 in vec2 coords;
 uniform sampler2D first, second;
 uniform float progress;
 out vec4 color;

 void main(){
   float x=coords.x+.08*sin(9.*coords.y+progress*6.);
   float amount=smoothstep(x-.18,x+.18,progress);
   vec2 offset=vec2(.12*amount*(1.-amount),0.);

   color=mix(texture(first,coords+offset),texture(second,coords-offset),amount);
 }`,
  });

  const outputMesh = stage.createMesh({
    data: createFullscreenTriangle(),
    vertex: fullscreenVertexShader,
    uniforms: { image: target.color },
    fragment: `#version 300 es
 precision highp float;
 in vec2 coords;
 uniform vec2 resolution;
 uniform sampler2D image;
 out vec4 color;

 void main(){
   vec2 scale=resolution/vec2(1.5,1.);
   vec2 uv=.5+(coords-.5)*scale/max(scale.x,scale.y);

   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
   color=texture(image,uv)+vec4(vec3(.065*(grain-.5)),0.);
 }`,
  });

  return ({ time }) => {
    transitionMesh.setUniform('progress', 0.5 + 0.8 * Math.sin(time * 0.8));
    renderer.clear(target).render(transitionMesh, { target });

    renderer.render(outputMesh);
  };
};
