import { Surface, validateDimension } from './surface.js';

export interface BoxOptions {
  width?: number;
  height?: number;
  depth?: number;
}

type Point = [number, number, number];

export function createBox({ width = 1, height = 1, depth = 1 }: BoxOptions = {}) {
  const halfExtents = [width, height, depth].map((value) => validateDimension(value) / 2);
  const surface = new Surface();

  for (let axis = 0; axis < 3; axis++) {
    for (const side of [-1, 1]) {
      surface.appendGrid({ columns: 1, rows: 1 }, (u, v) => {
        const normal: Point = [0, 0, 0];
        normal[axis] = side;

        const horizontalAxis = (axis + 1) % 3;
        const verticalAxis = (axis + 2) % 3;
        const position: Point = [0, 0, 0];

        position[axis] = side * halfExtents[axis];
        position[horizontalAxis] = side * (2 * u - 1) * halfExtents[horizontalAxis];
        position[verticalAxis] = (2 * v - 1) * halfExtents[verticalAxis];

        surface.appendVertex(position, normal, [u, v]);
      });
    }
  }

  return surface.buildVertexData();
}
