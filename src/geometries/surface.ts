import type { VertexData } from '../core/vertex-data.js';
import type { Coordinates } from '../math/matrix-4.js';

export function dimension(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError('Expected a positive dimension');
  }

  return value;
}

export function segments(value: number, minimum = 1) {
  if (!Number.isInteger(value) || value < minimum) {
    throw new RangeError('Invalid segment count');
  }

  return value;
}

interface Grid {
  columns: number;
  rows: number;
}

export class Surface {
  private positions: number[] = [];
  private normals: number[] = [];
  private coordinates: number[] = [];
  private indices: number[] = [];

  vertex(position: Coordinates, normal: Coordinates, uv: readonly [number, number]) {
    this.positions.push(...position);
    this.normals.push(...normal);
    this.coordinates.push(...uv);
  }

  grid({ columns, rows }: Grid, sample: (u: number, v: number) => void) {
    const offset = this.positions.length / 3;

    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        sample(column / columns, row / rows);
      }
    }

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const start = offset + row * (columns + 1) + col;
        const next = start + columns + 1;
        this.indices.push(start, start + 1, next, next, start + 1, next + 1);
      }
    }
  }

  build(): VertexData {
    const Index = this.positions.length / 3 > 65535 ? Uint32Array : Uint16Array;

    return {
      attributes: {
        position: {
          size: 3,
          data: new Float32Array(this.positions),
        },
        normal: {
          size: 3,
          data: new Float32Array(this.normals),
        },
        uv: {
          size: 2,
          data: new Float32Array(this.coordinates),
        },
      },
      indices: this.indices.length ? new Index(this.indices) : undefined,
    };
  }
}
