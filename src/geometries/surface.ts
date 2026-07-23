import type { VertexData } from '../core/vertex-data.js';
import type { Coordinates } from '../math/matrix-4.js';

export function validateDimension(dimension: number) {
  if (!Number.isFinite(dimension) || dimension <= 0) {
    throw new RangeError('Expected a positive dimension');
  }

  return dimension;
}

export function validateSegmentCount(segmentCount: number, minimum = 1) {
  if (!Number.isInteger(segmentCount) || segmentCount < minimum) {
    throw new RangeError('Invalid segment count');
  }

  return segmentCount;
}

interface Grid {
  columns: number;
  rows: number;
}

export class Surface {
  private positions: number[] = [];
  private normals: number[] = [];
  private textureCoordinates: number[] = [];
  private indices: number[] = [];

  appendVertex(position: Coordinates, normal: Coordinates, uv: readonly [number, number]) {
    this.positions.push(...position);
    this.normals.push(...normal);
    this.textureCoordinates.push(...uv);
  }

  appendGrid({ columns, rows }: Grid, appendSample: (u: number, v: number) => void) {
    const firstVertex = this.positions.length / 3;

    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        appendSample(column / columns, row / rows);
      }
    }

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const currentRowIndex = firstVertex + row * (columns + 1) + column;
        const nextRowIndex = currentRowIndex + columns + 1;
        this.indices.push(
          currentRowIndex,
          currentRowIndex + 1,
          nextRowIndex,
          nextRowIndex,
          currentRowIndex + 1,
          nextRowIndex + 1,
        );
      }
    }
  }

  buildVertexData(): VertexData {
    const IndexArray = this.positions.length / 3 > 65535 ? Uint32Array : Uint16Array;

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
          data: new Float32Array(this.textureCoordinates),
        },
      },
      indices: this.indices.length ? new IndexArray(this.indices) : undefined,
    };
  }
}
