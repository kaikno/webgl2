import type { Coordinates, Pose } from '../math/matrix-4.js';
import { Matrix4 } from '../math/matrix-4.js';

function createDefaultPose(): Pose {
  return {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  };
}

export class Transform {
  private pose = createDefaultPose();
  private readonly matrix = new Matrix4();

  moveTo(position: Coordinates) {
    this.pose.position = [...position];
    return this;
  }

  rotateTo(eulerRadians: Coordinates) {
    this.pose.rotation = [...eulerRadians];
    return this;
  }

  scaleTo(factors: Coordinates) {
    this.pose.scale = [...factors];
    return this;
  }

  reset() {
    this.pose = createDefaultPose();
    return this;
  }

  writeModelMatrix(destination: Float32Array = new Float32Array(16)) {
    return this.matrix.compose(this.pose).toFloat32Array(destination);
  }
}
