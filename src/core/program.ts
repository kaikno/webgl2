import { inspect } from '../internal/layout.js';
import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';
import type { Sources } from '../internal/shader-compiler.js';
import { link } from '../internal/shader-compiler.js';
import type { Automatic, Frame, Instance } from '../internal/uniforms.js';
import { reflect } from '../internal/uniforms.js';

export interface ProgramOptions extends Sources {
  attributes?: Record<string, string>;
  automatic?: Automatic;
}

export class Program {
  private readonly resources: Resources;
  private readonly handle: WebGLProgram;
  private readonly uploads;
  private readonly layout;

  constructor(gl: GL, options: ProgramOptions) {
    this.resources = new Resources(gl);
    this.handle = this.resources.own(gl.createProgram(), (value) => gl.deleteProgram(value));
    this.resources.initialize(() => link(gl, this.handle, options));

    this.layout = this.resources.initialize(() =>
      inspect(gl, this.handle, options.attributes ?? {}),
    );

    this.uploads = this.resources.initialize(() =>
      reflect(gl, this.handle, options.automatic ?? {}),
    );
  }

  use(gl: GL, frame: Frame, instance: Instance) {
    this.resources.check(gl);
    gl.useProgram(this.handle);

    for (const upload of this.uploads) {
      upload(frame, instance);
    }

    return this.layout;
  }

  dispose() {
    this.resources.dispose();
  }
}
