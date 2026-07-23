import { readAttributeLayout } from '../internal/layout.js';
import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';
import type { Sources } from '../internal/shader-compiler.js';
import { linkProgram } from '../internal/shader-compiler.js';
import type { Automatic, Frame, Instance } from '../internal/uniforms.js';
import { createUniformUploaders } from '../internal/uniforms.js';

export interface ProgramOptions extends Sources {
  attributes?: Record<string, string>;
  automatic?: Automatic;
}

export class Program {
  private readonly resources: Resources;
  private readonly handle: WebGLProgram;
  private readonly uniformUploaders;
  private readonly attributeLayout;

  constructor(gl: GL, options: ProgramOptions) {
    this.resources = new Resources(gl);
    this.handle = this.resources.track(gl.createProgram(), (value) => gl.deleteProgram(value));
    this.resources.initialize(() => linkProgram(gl, this.handle, options));

    this.attributeLayout = this.resources.initialize(() =>
      readAttributeLayout(gl, this.handle, options.attributes ?? {}),
    );

    this.uniformUploaders = this.resources.initialize(() =>
      createUniformUploaders(gl, this.handle, options.automatic ?? {}),
    );
  }

  bindForDraw(gl: GL, frame: Frame, instance: Instance) {
    this.resources.assertUsable(gl);
    gl.useProgram(this.handle);

    for (const upload of this.uniformUploaders) {
      upload(frame, instance);
    }

    return this.attributeLayout;
  }

  dispose() {
    this.resources.dispose();
  }
}
