# webgl2

A small TypeScript library for interactive WebGL2 experiences. It uses native WebGL2 and ships as a browser ES module with type declarations and zero runtime dependencies. You write the GLSL ES 3.00 shaders and decide when to draw.

## Run the examples

Use Node.js 22.13+ or 24 and npm. From this checkout run `npm ci`, then `npm run dev`. Open the address printed by Vite. Choose an example in the gallery or append one of these fragments to the address.

| Example              | Source                                       | What to look for                              |
| -------------------- | -------------------------------------------- | --------------------------------------------- |
| `#triangle`          | [First light](examples/triangle.ts)          | Vertex colors in a single draw                |
| `#mouse-distortion`  | [Liquid field](examples/mouse-distortion.ts) | Pointer-driven vertex displacement            |
| `#rotating-box`      | [In orbit](examples/rotating-box.ts)         | Perspective and a rotating model              |
| `#textured-plane`    | [Afterglow](examples/textured-plane.ts)      | Canvas upload, UVs and subdivisions           |
| `#particles`         | [Stardust](examples/particles.ts)            | Custom point attributes and additive blending |
| `#fullscreen-shader` | [Resonance](examples/fullscreen-shader.ts)   | Camera-free fragment shader                   |
| `#image-transition`  | [Daybreak](examples/image-transition.ts)     | Two samplers and an offscreen pass            |

The [gallery](examples/main.ts) handles timing, input and resizing. The [stage](examples/stage.ts) keeps track of GPU resources for each example. Both are example code outside the library.

## Draw a triangle

Run `npm run build` and serve the project over HTTP. With a `<canvas width="640" height="480"></canvas>` on the page, use this in a module script at the project root.

```js
import { createTriangle, Mesh, Renderer } from './dist/webgl2.js';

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
    uniform vec3 tint;
    out vec4 color;
    void main() {
      color = vec4(tint, 1.0);
    }`,
});
const mesh = new Mesh({ geometry, program, uniforms: { tint: [0.2, 0.9, 0.7] } });
renderer.clear().render(mesh);
```

For a local package install, build first and run `npm pack`. Install the resulting tarball in the consuming project and import from `@kaikno/webgl2`.

## Rendering

- Construct `Renderer` with a canvas or an existing `WebGL2RenderingContext`. Keep your own reference to the context for native calls. Canvas creation options include `alpha` (`'transparent'` or `'opaque'`) and `antialias` (`'none'` or `'multisample'`). Set `background` to an RGBA tuple for clearing. The default is transparent black.
- Call `renderer.resize({ width, height, pixelRatio: 2 })` with CSS dimensions. The ratio defaults to 1. Set CSS size separately. Reconfigure the camera's aspect ratio when the canvas changes shape.
- Call `renderer.clear()`, then `renderer.render(mesh)` or `renderer.render([first, second], { camera })`. Each mesh produces one draw in the order supplied. Clearing is explicit. Call these from your own animation loop when a frame changes.
- Meshes share geometry, programs and textures. Each mesh stores its own uniforms. Change a value with `mesh.setUniform('time', seconds)`. Every active custom uniform needs a value on every mesh.
- Pass `state` to `new Mesh` for render state. Depth defaults to `'write'` (LESS, writes enabled). Use `'read'` for testing only or `'none'` to disable both. Culling supports `'none'`, `'front'` and `'back'`. Blending supports `'none'`, `'alpha'` and `'additive'`, with straight-alpha shader output. Both default to `'none'`.
- Rendering binds the framebuffer, viewport, shader program, vertex array, texture units and draw state. It leaves the target and viewport selected. It unbinds the program and vertex array after successful drawing. Native code should restore other state it changes, such as scissor, color masks, pixel unpack settings and stencil tests, before returning control.

## Geometry and shaders

`createTriangle()`, `createFullscreenTriangle()`, `createPlane()`, `createBox()` and `createSphere()` return CPU-side vertex data. Pass the result to `renderer.createGeometry()` to upload it. Built-ins provide `position` and `normal` as three floats and `uv` as two. The fullscreen triangle covers clip space with a single primitive.

- `createPlane({ width, height, columns, rows })` defaults to a unit square with one quad.
- `createBox({ width, height, depth })` defaults to a unit cube.
- `createSphere({ radius, columns, rows })` defaults to radius 1 with 32 columns and 16 rows.

Custom geometry takes a map of equally long vertex streams. Each attribute has a `Float32Array` named `data` and a `size` from 1 through 4. Set `usage: 'dynamic'` for frequent updates. Use `geometry.updateAttribute(attributeName, components)` to replace a stream with the same length. Optional `indices` are a `Uint16Array` or `Uint32Array`. The largest value in each format is reserved for primitive restart. The `primitive` is one of `'triangles'` (default), `'triangle-strip'`, `'points'`, `'lines'` and `'line-strip'`.

Provide complete `vertex` and `fragment` strings. Only active attributes and uniforms are bound. Use `attributes: { position: 'point' }` in program options to connect geometry field `position` to shader input `point`.

| Automatic GLSL uniform | Value                            |
| ---------------------- | -------------------------------- |
| `mat4 model`           | Mesh transform                   |
| `mat4 view`            | Camera orientation and position  |
| `mat4 projection`      | Camera projection                |
| `vec2 resolution`      | Current drawing target in pixels |

Use `automatic: { model: 'world', resolution: null }` to rename the model matrix and supply your own resolution. A camera is required only for active automatic view or projection uniforms.

Custom uniforms accept numbers for `float` and `int`, booleans for `bool`, and number arrays or `Float32Array` for `vec2`, `vec3`, `vec4`, `mat3` and `mat4`. You can also pass `Vector2`, `Vector3`, `Matrix4` or a `Texture` for `sampler2D`. Uniform arrays, structs, uniform blocks and integer vertex inputs are outside this version's scope.

## Transforms and cameras

```ts
const camera = new PerspectiveCamera({
  fov: Math.PI / 3,
  aspect: width / height,
  near: 0.1,
  far: 100,
});
camera.lookAt({ eye: [0, 1, 4], target: [0, 0, 0] });
mesh.transform.moveTo([0, 0, -1]).rotateTo([0, seconds, 0]).scaleTo([1, 2, 1]);
renderer.clear().render(mesh, { camera });
```

Use `projection * view * model * vec4(position, 1.0)` in the vertex shader. Each call to `moveTo`, `rotateTo` or `scaleTo` replaces that part of the transform. For example, calling `moveTo([1, 0, 0])` twice leaves the mesh at x = 1. `reset()` restores the identity. Scale is applied first, followed by X, Y and Z rotations in radians, then translation. Matrices use column-major storage and right-handed coordinates. Cameras look down negative Z from `[0, 0, 3]` by default. Perspective field of view is vertical. `OrthographicCamera` takes `left`, `right`, `bottom`, `top`, `near` and `far`. Both cameras accept new projection settings via `configureProjection()`.

Vector and matrix operations mutate the receiver. Matrix multiplication appends on the right, so repeated calls to `matrix.translate(offset)` accumulate. Use `toFloat32Array()` for a copy or `toFloat32Array(destination)` to reuse a float array.

## Textures and passes

`renderer.createTexture(source, options)` takes a decoded image, canvas, image bitmap, video with a ready frame or `{ width, height, data }` with RGBA8 bytes. The application loads assets and controls playback. Call `texture.upload(source)` when the pixels change. Choose `filter` from `'linear'`, `'nearest'`, `'mipmap'`, and `wrap` from `'clamp'`, `'repeat'`, `'mirror'`. The first value in each list is the default. Use `orientation: 'flip-y'` for top-down HTML sources. For image bitmaps select orientation when creating the bitmap.

```ts
const target = renderer.createRenderTarget({ width: 512, height: 512, depth: 'buffer' });
output.setUniform('image', target.color);
renderer.clear(target).render(mesh, { camera, target });
renderer.clear().render(output);
```

A target owns an RGBA8 texture and optionally a depth buffer. Resize with `target.resize({ width, height })`. Sample its color in a different pass. For feedback, alternate two targets.

## Cleanup

Call `dispose()` on each geometry, program, independent texture, render target and renderer when done. Repeated disposal is safe. The renderer leaves shared resources alive. Treat `target.color` as borrowed and let the target manage its lifetime. Meshes, transforms and cameras need no cleanup. Use one WebGL2 context per set of resources. If the context is lost, stop the frame loop and recreate resources after restoration.

## Migrating to the renamed API

This is a breaking change. Update imports, method calls and any custom implementations of `Camera`. The GLSL uniform names and shader code stay the same.

| Where               | Previous name                 | New name                                      |
| ------------------- | ----------------------------- | --------------------------------------------- |
| Geometry factories  | `triangle`, `fullscreen`      | `createTriangle`, `createFullscreenTriangle`  |
| Geometry factories  | `box`, `plane`, `sphere`      | `createBox`, `createPlane`, `createSphere`    |
| Renderer            | `program`, `geometry`         | `createProgram`, `createGeometry`             |
| Renderer            | `texture`, `target`           | `createTexture`, `createRenderTarget`         |
| Resize options      | `'pixel-ratio'`               | `pixelRatio`                                  |
| Mesh                | `uniform`                     | `setUniform`                                  |
| Geometry            | `update`                      | `updateAttribute`                             |
| Texture             | `update`, `bind`, `attach`    | `upload`, `bindToUnit`, `attachToFramebuffer` |
| RenderTarget        | `bind`                        | `bindFramebuffer`                             |
| Program             | `use`                         | `bindForDraw`                                 |
| Transform           | `move`, `rotate`, `scale`     | `moveTo`, `rotateTo`, `scaleTo`               |
| Transform           | `write`                       | `writeModelMatrix`                            |
| Built-in cameras    | `look`, `configure`           | `lookAt`, `configureProjection`               |
| Camera interface    | `view`, `projection`          | `writeViewMatrix`, `writeProjectionMatrix`    |
| Matrix4             | `identity`, `look`            | `setIdentity`, `setView`                      |
| Matrix4             | `perspective`, `orthographic` | `setPerspective`, `setOrthographic`           |
| Vectors             | `distance`                    | `distanceTo`                                  |
| Vectors and Matrix4 | `write`                       | `toFloat32Array`                              |

## Development

### Naming

Use kebab-case filenames, PascalCase for types and classes, and camelCase for functions, methods, parameters and variables. Follow [Google’s TypeScript style guide](https://google.github.io/styleguide/tsguide.html#descriptive-names) for descriptive identifiers.

- Start operations with a [verb](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/names-of-type-members). Use `create` for new resources, `set` for replacements and `write` for filling an output buffer.
- Name [parameters](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/naming-parameters) for their role. Use `attributeName`, `textureUnit` or `destination`. Include units when they matter, as in `eulerRadians`.
- Keep familiar graphics terms like `gl` and `uv`. Match WebGL terminology where it clarifies a distinction, such as the index count and index type in [drawElements](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/drawElements).

### Commands

- `npm run check` checks types, including examples and tests.
- `npm run build` writes the ES module and declarations to `dist/`.
- `npm test` runs unit tests and Chromium pixel tests, colocated in each module's `__tests__` folder. Use `npm test -- --project unit` for just the CPU tests. Set `CHROMIUM_PATH` to a Chromium executable or install one with `npx playwright install chromium` if `/usr/bin/chromium` is absent.
- `npm run lint` runs Biome's lint, formatting and import checks. `npm run format` formats the project with Biome. Conditionals and loops use braces with multiline bodies. Imports are sorted by module and grouped into Node built-ins, external packages and local modules. Named imports are sorted too.
- `npm ci` sets up Husky through the `prepare` script. Before each commit, lint-staged runs the same `npm run format` command on staged code and stages the formatted result. Unstaged edits stay out of the commit.
- Use `npm install --save-dev <package>` for development tools. The project's `.npmrc` saves exact versions by default. Commit both the manifest and lockfile.
- `npm run size` bundles the source with minification and checks gzip budgets of 8 KiB for the core and 20 KiB for all exports.
