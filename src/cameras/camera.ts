import type { Bounds, Perspective, View } from '../math/matrix-4.js';
import { Matrix4 } from '../math/matrix-4.js';

export interface Camera {
  writeViewMatrix(destination: Float32Array): void;
  writeProjectionMatrix(destination: Float32Array): void;
}

class ProjectionCamera<ProjectionSettings> implements Camera {
  private readonly viewMatrix = new Matrix4();
  private readonly projectionMatrix = new Matrix4();

  constructor(
    private readonly buildProjection: (
      matrix: Matrix4,
      projectionSettings: ProjectionSettings,
    ) => void,
    projectionSettings: ProjectionSettings,
  ) {
    this.configureProjection(projectionSettings);
    this.lookAt({
      eye: [0, 0, 3],
    });
  }

  configureProjection(projectionSettings: ProjectionSettings) {
    this.buildProjection(this.projectionMatrix, projectionSettings);
    return this;
  }

  lookAt(view: View) {
    this.viewMatrix.setView(view);
    return this;
  }

  writeViewMatrix(destination: Float32Array) {
    this.viewMatrix.toFloat32Array(destination);
  }

  writeProjectionMatrix(destination: Float32Array) {
    this.projectionMatrix.toFloat32Array(destination);
  }
}

export class PerspectiveCamera extends ProjectionCamera<Perspective> {
  constructor(projectionSettings: Perspective) {
    super((matrix, options) => matrix.setPerspective(options), projectionSettings);
  }
}

export class OrthographicCamera extends ProjectionCamera<Bounds> {
  constructor(projectionSettings: Bounds) {
    super((matrix, options) => matrix.setOrthographic(options), projectionSettings);
  }
}
