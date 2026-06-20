export { Renderer, type RendererOptions, type CanvasSize, type Pass } from './core/renderer.js'
export { Program, type ProgramOptions } from './core/program.js'
export { Mesh, type MeshOptions } from './core/mesh.js'
export { Geometry } from './core/geometry.js'
export type { Attribute, VertexData, Primitive } from './core/vertex-data.js'
export { Transform } from './core/transform.js'
export {
  Texture,
  type Source,
  type TextureOptions,
  type Pixels,
  type Dimensions,
} from './core/texture.js'
export { RenderTarget, type TargetOptions } from './core/render-target.js'
export type { Uniform, Uniforms, Automatic } from './internal/uniforms.js'
export type { RenderState } from './internal/render-state.js'
export { Vector2, Vector3 } from './math/vector.js'
export {
  Matrix4,
  type Coordinates,
  type Perspective,
  type Bounds,
  type View,
  type Pose,
} from './math/matrix-4.js'
export { PerspectiveCamera, OrthographicCamera, type Camera } from './cameras/camera.js'
export { triangle, fullscreen } from './geometries/triangle.js'
export { plane, type PlaneOptions } from './geometries/plane.js'
export { box, type BoxOptions } from './geometries/box.js'
export { sphere, type SphereOptions } from './geometries/sphere.js'
