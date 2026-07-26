import { createPlane } from '../src/index.js';
import { createLandscape } from './landscape.js';
import type { Example } from './stage.js';

export const createTextureExample: Example = (stage) => {
  const image = stage.trackResource(
    stage.renderer.createTexture(createLandscape('dusk'), {
      orientation: 'flip-y',
      filter: 'mipmap',
    }),
  );

  const mesh = stage.createMesh({
    data: createPlane({
      width: 1.5,
      height: 1,
      columns: 80,
      rows: 24,
    }),
    uniforms: {
      uImage: image,
    },

    vertex: `#version 300 es
 in vec3 position;
 in vec2 uv;
 uniform vec2 resolution;
 uniform float time;
 out vec2 coords;

 void main(){
   vec2 p=position.xy;
   p.y+=.055*sin(p.x*6.+time*1.6);

   vec2 scale=min(resolution.x,resolution.y)/resolution;
   gl_Position=vec4(p*scale+vec2(0.,.11),0.,1.);
   coords=uv;
 }`,

    fragment: `#version 300 es
 precision highp float;
 in vec2 coords;
 uniform sampler2D uImage;
 out vec4 color;

 void main(){color=texture(uImage,coords);}`,
  });

  return ({ time }) => stage.renderer.render(mesh.setUniform('time', time));
};
