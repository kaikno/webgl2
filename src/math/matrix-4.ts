import { Vector3 } from './vector.js';

export type Coordinates = readonly [number, number, number];

export interface View {
  eye: Coordinates;
  target?: Coordinates;
  up?: Coordinates;
}

export interface Perspective {
  fov: number;
  aspect: number;
  near: number;
  far: number;
}

export interface Bounds {
  left: number;
  right: number;
  bottom: number;
  top: number;
  near: number;
  far: number;
}

export interface Pose {
  position: Coordinates;
  rotation: Coordinates;
  scale: Coordinates;
}

export class Matrix4 {
  private readonly data = new Float32Array(16);

  constructor() {
    this.setIdentity();
  }

  toFloat32Array(destination: Float32Array = new Float32Array(16)) {
    destination.set(this.data);
    return destination;
  }

  setIdentity() {
    this.data.fill(0);
    this.data[0] = this.data[5] = this.data[10] = this.data[15] = 1;
    return this;
  }

  multiply(right: Matrix4) {
    const product = new Float32Array(16);

    for (let index = 0; index < 16; index++) {
      const row = index % 4,
        columnOffset = index - row;

      for (let k = 0; k < 4; k++) {
        product[index] += this.data[row + k * 4] * right.data[columnOffset + k];
      }
    }

    this.data.set(product);
    return this;
  }

  transpose() {
    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < row; column++) {
        const index = row + 4 * column;
        const transposedIndex = column + 4 * row;

        const value = this.data[index];
        this.data[index] = this.data[transposedIndex];
        this.data[transposedIndex] = value;
      }
    }

    return this;
  }

  invert() {
    const rows = Array.from({ length: 4 }, (_, row) =>
      Array.from({ length: 8 }, (_, column) =>
        column < 4 ? this.data[row + 4 * column] : Number(column - 4 === row),
      ),
    );

    for (let i = 0; i < 4; i++) {
      eliminateColumn(rows, i);
    }

    for (let i = 0; i < 16; i++) {
      this.data[i] = rows[i % 4][4 + Math.floor(i / 4)];
    }

    return this;
  }

  translate(offset: Coordinates) {
    const translation = new Matrix4();
    translation.data.set(offset, 12);
    return this.multiply(translation);
  }

  scale(factors: Coordinates) {
    for (let i = 0; i < 12; i++) {
      this.data[i] *= factors[Math.floor(i / 4)];
    }

    return this;
  }

  rotate(eulerRadians: Coordinates) {
    return this.multiply(
      new Matrix4().compose({
        rotation: eulerRadians,
        position: [0, 0, 0],
        scale: [1, 1, 1],
      }),
    );
  }

  compose({ position, rotation, scale }: Pose) {
    const [x, y, z] = rotation;

    const cx = Math.cos(x);
    const cy = Math.cos(y);
    const cz = Math.cos(z);

    const sx = Math.sin(x);
    const sy = Math.sin(y);
    const sz = Math.sin(z);

    const matrix = this.setIdentity().data;

    matrix[0] = cz * cy;
    matrix[1] = sz * cy;
    matrix[2] = -sy;

    matrix[4] = cz * sy * sx - sz * cx;
    matrix[5] = sz * sy * sx + cz * cx;
    matrix[6] = cy * sx;

    matrix[8] = cz * sy * cx + sz * sx;
    matrix[9] = sz * sy * cx - cz * sx;
    matrix[10] = cy * cx;

    matrix.set(position, 12);
    return this.scale(scale);
  }

  setPerspective({ fov, aspect, near, far }: Perspective) {
    if (
      ![fov, aspect, near, far].every(Number.isFinite) ||
      !(aspect > 0 && fov > 0 && fov < Math.PI && near > 0 && near < far)
    ) {
      throw new RangeError('Invalid perspective frustum');
    }

    const focalLength = 1 / Math.tan(fov / 2);
    const matrix = this.setIdentity().data;

    matrix[0] = focalLength / aspect;
    matrix[5] = focalLength;

    matrix[10] = (far + near) / (near - far);
    matrix[11] = -1;
    matrix[14] = (2 * far * near) / (near - far);
    matrix[15] = 0;

    return this;
  }

  setOrthographic({ left, right, bottom, top, near, far }: Bounds) {
    if (
      ![left, right, bottom, top, near, far].every(Number.isFinite) ||
      !(right > left && top > bottom && far > near)
    ) {
      throw new RangeError('Invalid orthographic bounds');
    }

    const matrix = this.setIdentity().data;

    matrix[0] = 2 / (right - left);
    matrix[5] = 2 / (top - bottom);
    matrix[10] = 2 / (near - far);

    matrix[12] = -(right + left) / (right - left);
    matrix[13] = -(top + bottom) / (top - bottom);
    matrix[14] = (far + near) / (near - far);

    return this;
  }

  setView({ eye, target = [0, 0, 0], up = [0, 1, 0] }: View) {
    const origin = new Vector3(...eye);
    const back = new Vector3(...eye).subtract(new Vector3(...target)).normalize();
    const right = new Vector3(...up).cross(back).normalize();
    const vertical = new Vector3(...back.toFloat32Array()).cross(right);

    const matrix = this.setIdentity().data;
    for (const [row, axis] of [right, vertical, back].entries()) {
      for (const [column, value] of axis.toFloat32Array().entries()) {
        matrix[row + 4 * column] = value;
      }

      matrix[12 + row] = -axis.dot(origin);
    }

    return this;
  }
}

function eliminateColumn(rows: number[][], pivotColumn: number) {
  let pivotRow = pivotColumn;
  for (let row = pivotColumn + 1; row < 4; row++) {
    if (Math.abs(rows[row][pivotColumn]) > Math.abs(rows[pivotRow][pivotColumn])) {
      pivotRow = row;
    }
  }

  const divisor = rows[pivotRow][pivotColumn];
  if (!divisor) {
    throw new RangeError('Singular matrix');
  }

  const normalizedRow = rows[pivotRow].map((value) => value / divisor);
  rows[pivotRow] = rows[pivotColumn];
  rows[pivotColumn] = normalizedRow;

  for (let row = 0; row < 4; row++) {
    if (row === pivotColumn) {
      continue;
    }

    const factor = rows[row][pivotColumn];
    for (let column = 0; column < 8; column++) {
      rows[row][column] -= normalizedRow[column] * factor;
    }
  }
}
