import type { Bounds, Perspective, View } from '../math/matrix-4.js';
import { Matrix4 } from '../math/matrix-4.js';

export interface Camera {
  view(destination: Float32Array): void;
  projection(destination: Float32Array): void;
}

class Lens<Settings> implements Camera {
  private readonly orientation = new Matrix4();
  private readonly lens = new Matrix4();

  constructor(
    private readonly project: (matrix: Matrix4, settings: Settings) => void,
    settings: Settings,
  ) {
    this.configure(settings);
    this.look({
      eye: [0, 0, 3],
    });
  }

  configure(settings: Settings) {
    this.project(this.lens, settings);
    return this;
  }

  look(view: View) {
    this.orientation.look(view);
    return this;
  }

  view(destination: Float32Array) {
    this.orientation.write(destination);
  }

  projection(destination: Float32Array) {
    this.lens.write(destination);
  }
}

export class PerspectiveCamera extends Lens<Perspective> {
  constructor(settings: Perspective) {
    super((matrix, options) => matrix.perspective(options), settings);
  }
}

export class OrthographicCamera extends Lens<Bounds> {
  constructor(settings: Bounds) {
    super((matrix, options) => matrix.orthographic(options), settings);
  }
}
