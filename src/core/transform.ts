import { type Coordinates, Matrix4, type Pose } from '../math/matrix-4.js'

function origin(): Pose {
  return { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }
}

export class Transform {
  private pose = origin()
  private readonly matrix = new Matrix4()

  move(position: Coordinates) {
    this.pose.position = [...position]
    return this
  }

  rotate(rotation: Coordinates) {
    this.pose.rotation = [...rotation]
    return this
  }

  scale(factors: Coordinates) {
    this.pose.scale = [...factors]
    return this
  }

  reset() {
    this.pose = origin()
    return this
  }

  write(destination: Float32Array = new Float32Array(16)) {
    return this.matrix.compose(this.pose).write(destination)
  }
}
