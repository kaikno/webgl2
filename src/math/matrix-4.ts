import { Vector3 } from './vector.js'

export type Coordinates = readonly [number, number, number]

export interface View {
  eye: Coordinates
  target?: Coordinates
  up?: Coordinates
}

export interface Perspective {
  fov: number
  aspect: number
  near: number
  far: number
}

export interface Bounds {
  left: number
  right: number
  bottom: number
  top: number
  near: number
  far: number
}

export interface Pose {
  position: Coordinates
  rotation: Coordinates
  scale: Coordinates
}

export class Matrix4 {
  private readonly data = new Float32Array(16)

  constructor() {
    this.identity()
  }

  write(destination: Float32Array = new Float32Array(16)) {
    destination.set(this.data)
    return destination
  }

  identity() {
    this.data.fill(0)
    this.data[0] = this.data[5] = this.data[10] = this.data[15] = 1
    return this
  }

  multiply(other: Matrix4) {
    const product = new Float32Array(16)

    for (let i = 0; i < 16; i++) {
      const row = i % 4,
        column = i - row

      for (let k = 0; k < 4; k++) {
        product[i] += this.data[row + k * 4] * other.data[column + k]
      }
    }

    this.data.set(product)
    return this
  }

  transpose() {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < row; col++) {
        const a = row + 4 * col,
          b = col + 4 * row

        const value = this.data[a]
        this.data[a] = this.data[b]
        this.data[b] = value
      }
    }

    return this
  }

  invert() {
    const rows = Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 8 }, (_, col) =>
        col < 4 ? this.data[row + 4 * col] : Number(col - 4 === row),
      ),
    )

    for (let i = 0; i < 4; i++) {
      eliminate(rows, i)
    }

    for (let i = 0; i < 16; i++) {
      this.data[i] = rows[i % 4][4 + Math.floor(i / 4)]
    }

    return this
  }

  translate(position: Coordinates) {
    const translation = new Matrix4()
    translation.data.set(position, 12)
    return this.multiply(translation)
  }

  scale(factors: Coordinates) {
    for (let i = 0; i < 12; i++) {
      this.data[i] *= factors[Math.floor(i / 4)]
    }

    return this
  }

  rotate(rotation: Coordinates) {
    return this.multiply(
      new Matrix4().compose({
        rotation,
        position: [0, 0, 0],
        scale: [1, 1, 1],
      }),
    )
  }

  compose({ position, rotation, scale }: Pose) {
    const [x, y, z] = rotation
    const cx = Math.cos(x),
      cy = Math.cos(y),
      cz = Math.cos(z)
    const sx = Math.sin(x),
      sy = Math.sin(y),
      sz = Math.sin(z)

    // Column vectors undergo X, then Y, then Z rotation.
    const m = this.identity().data

    m[0] = cz * cy
    m[1] = sz * cy
    m[2] = -sy

    m[4] = cz * sy * sx - sz * cx
    m[5] = sz * sy * sx + cz * cx
    m[6] = cy * sx

    m[8] = cz * sy * cx + sz * sx
    m[9] = sz * sy * cx - cz * sx
    m[10] = cy * cx

    m.set(position, 12)
    return this.scale(scale)
  }

  perspective({ fov, aspect, near, far }: Perspective) {
    if (
      ![fov, aspect, near, far].every(Number.isFinite) ||
      !(aspect > 0 && fov > 0 && fov < Math.PI && near > 0 && near < far)
    ) {
      throw new RangeError('Invalid perspective frustum')
    }

    const f = 1 / Math.tan(fov / 2)
    const m = this.identity().data

    m[0] = f / aspect
    m[5] = f

    m[10] = (far + near) / (near - far)
    m[11] = -1
    m[14] = (2 * far * near) / (near - far)
    m[15] = 0

    return this
  }

  orthographic({ left, right, bottom, top, near, far }: Bounds) {
    if (
      ![left, right, bottom, top, near, far].every(Number.isFinite) ||
      !(right > left && top > bottom && far > near)
    ) {
      throw new RangeError('Invalid orthographic bounds')
    }

    const m = this.identity().data

    m[0] = 2 / (right - left)
    m[5] = 2 / (top - bottom)
    m[10] = 2 / (near - far)

    m[12] = -(right + left) / (right - left)
    m[13] = -(top + bottom) / (top - bottom)
    m[14] = (far + near) / (near - far)

    return this
  }

  look({ eye, target = [0, 0, 0], up = [0, 1, 0] }: View) {
    const origin = new Vector3(...eye)
    const back = new Vector3(...eye).subtract(new Vector3(...target)).normalize()
    const right = new Vector3(...up).cross(back).normalize()
    const vertical = new Vector3(...back.write()).cross(right)

    const m = this.identity().data
    for (const [row, axis] of [right, vertical, back].entries()) {
      for (const [col, value] of axis.write().entries()) {
        m[row + 4 * col] = value
      }

      m[12 + row] = -axis.dot(origin)
    }

    return this
  }
}

// Pivot before dividing to handle invertible matrices with a zero diagonal.
function eliminate(rows: number[][], column: number) {
  let pivot = column
  for (let row = column + 1; row < 4; row++) {
    if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) {
      pivot = row
    }
  }

  const divisor = rows[pivot][column]
  if (!divisor) {
    throw new RangeError('Singular matrix')
  }

  const normalized = rows[pivot].map((value) => value / divisor)
  rows[pivot] = rows[column]
  rows[column] = normalized

  for (let i = 0; i < 4; i++) {
    if (i === column) {
      continue
    }

    const factor = rows[i][column]
    for (let j = 0; j < 8; j++) {
      rows[i][j] -= normalized[j] * factor
    }
  }
}
