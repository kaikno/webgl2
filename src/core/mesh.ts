import type { RenderState } from '../internal/render-state.js';
import { applyRenderState } from '../internal/render-state.js';
import type { GL } from '../internal/resources.js';
import type { Frame, Instance, Uniform, Uniforms } from '../internal/uniforms.js';
import type { Geometry } from './geometry.js';
import type { Program } from './program.js';
import { Transform } from './transform.js';

export interface MeshOptions {
  geometry: Geometry;
  program: Program;
  transform?: Transform;
  uniforms?: Uniforms;
  state?: RenderState;
}

export class Mesh {
  readonly transform: Transform;

  private readonly geometry: Geometry;
  private readonly program: Program;
  private readonly state: RenderState;
  private readonly instance: Instance;

  constructor(options: MeshOptions) {
    this.geometry = options.geometry;
    this.program = options.program;

    this.transform = options.transform ?? new Transform();
    this.instance = {
      uniforms: { ...options.uniforms },
      transform: this.transform,
    };

    this.state = {
      ...options.state,
    };
  }

  setUniform(uniformName: string, value: Uniform) {
    this.instance.uniforms[uniformName] = value;
    return this;
  }

  draw(gl: GL, frame: Frame) {
    applyRenderState(gl, this.state);

    const layout = this.program.bindForDraw(gl, frame, this.instance);
    this.geometry.draw(gl, layout);
  }
}
