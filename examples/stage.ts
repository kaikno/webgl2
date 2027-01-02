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

interface StageMeshOptions extends ProgramOptions, Omit<MeshOptions, 'program' | 'geometry'> {
  data: VertexData;
}

// An example owns everything it creates until the visitor switches examples.
export class Stage {
  private readonly resources: Array<{ dispose(): void }> = [];

  constructor(readonly renderer: Renderer) {}

  trackResource<T extends { dispose(): void }>(resource: T) {
    this.resources.push(resource);
    return resource;
  }

  readonly createMesh = ({ data, uniforms, state, ...shaders }: StageMeshOptions) => {
    const geometry = this.trackResource(this.renderer.createGeometry(data));
    const program = this.trackResource(this.renderer.createProgram(shaders));

    return new Mesh({
      geometry,
      program,
      uniforms,
      state,
    });
  };

  dispose() {
    for (const resource of this.resources.splice(0)) {
      resource.dispose();
    }
  }
}

export const fullscreenVertexShader = `#version 300 es
in vec3 position;
in vec2 uv;
out vec2 coords;

void main(){
 coords = uv;
 gl_Position = vec4(position, 1.);
}`;
