import type { MeshOptions, ProgramOptions, Renderer, VertexData } from '../src/index.js';
import { Mesh } from '../src/index.js';

export interface Frame {
  time: number;
  pointer: [number, number];
  width: number;
  height: number;
}

export type Draw = (frame: Frame) => void;
export type Example = (stage: Stage) => Draw;

interface ObjectOptions extends ProgramOptions, Omit<MeshOptions, 'program' | 'geometry'> {
  data: VertexData;
}

// An example owns everything it creates until the visitor switches examples.
export class Stage {
  private readonly assets: Array<{ dispose(): void }> = [];

  constructor(readonly renderer: Renderer) {}

  keep<T extends { dispose(): void }>(asset: T) {
    this.assets.push(asset);
    return asset;
  }

  mesh({ data, uniforms, state, ...shaders }: ObjectOptions) {
    const geometry = this.keep(this.renderer.geometry(data));
    const program = this.keep(this.renderer.program(shaders));

    return new Mesh({ geometry, program, uniforms, state });
  }

  dispose() {
    for (const asset of this.assets.splice(0)) {
      asset.dispose();
    }
  }
}

export const screen = `#version 300 es
in vec3 position;
in vec2 uv;
out vec2 coords;

void main(){
 coords = uv;
 gl_Position = vec4(position, 1.);
}`;
