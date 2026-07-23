import { Surface } from './surface.js';

export function createTriangle() {
  const surface = new Surface();

  surface.appendVertex([-1, -1, 0], [0, 0, 1], [0, 0]);
  surface.appendVertex([1, -1, 0], [0, 0, 1], [1, 0]);
  surface.appendVertex([0, 1, 0], [0, 0, 1], [0.5, 1]);

  return surface.buildVertexData();
}

export function createFullscreenTriangle() {
  const surface = new Surface();

  surface.appendVertex([-1, -1, 0], [0, 0, 1], [0, 0]);
  surface.appendVertex([3, -1, 0], [0, 0, 1], [2, 0]);
  surface.appendVertex([-1, 3, 0], [0, 0, 1], [0, 2]);

  return surface.buildVertexData();
}
