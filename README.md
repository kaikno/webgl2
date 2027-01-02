# @kaikno/webgl2

A small TypeScript library for native WebGL2 with no runtime dependencies. You write the GLSL shaders and control when to draw.

[View on npm](https://www.npmjs.com/package/@kaikno/webgl2)

```sh
npm install @kaikno/webgl2
```

## Draw a triangle

Add a `<canvas>` to the page and run this in your app’s entry module.

```js
import { createTriangle, Mesh, Renderer } from '@kaikno/webgl2';

const renderer = new Renderer(document.querySelector('canvas'));
const geometry = renderer.createGeometry(createTriangle());

const program = renderer.createProgram({
  vertex: `#version 300 es
    in vec3 position;
    void main() {
      gl_Position = vec4(position, 1.0);
    }`,
  fragment: `#version 300 es
    precision highp float;
    out vec4 color;
    void main() {
      color = vec4(0.2, 0.9, 0.7, 1.0);
    }`,
});

renderer.clear().render(new Mesh({ geometry, program }));
```

## Examples

Run `pnpm install` and `pnpm dev` from the repository to explore the [examples](https://github.com/kaikno/webgl2/tree/main/examples), including particles, texture transitions and pointer-driven distortion.
