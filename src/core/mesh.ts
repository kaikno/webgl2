import type { GL } from '../internal/resources.js'
import { apply, type RenderState } from '../internal/render-state.js'
import type { Uniforms, Uniform, Frame } from '../internal/uniforms.js'
import type { Geometry } from './geometry.js'
import type { Program } from './program.js'
import { Transform } from './transform.js'

export interface MeshOptions {
  geometry: Geometry
  program: Program
  transform?: Transform
  uniforms?: Uniforms
  state?: RenderState
}

export class Mesh {
  readonly transform: Transform
  private readonly geometry: Geometry
  private readonly program: Program
  private readonly state: RenderState
  private readonly uniforms: Uniforms

  constructor(options: MeshOptions) {
    this.geometry = options.geometry
    this.program = options.program
    this.transform = options.transform ?? new Transform()
    this.uniforms = { ...options.uniforms }
    this.state = { ...options.state }
  }

  uniform(name: string, value: Uniform) {
    this.uniforms[name] = value
    return this
  }

  draw(gl: GL, frame: Frame) {
    apply(gl, this.state)
    const layout = this.program.use(gl, frame, {
      uniforms: this.uniforms,
      transform: this.transform,
    })
    this.geometry.draw(gl, layout)
  }
}
