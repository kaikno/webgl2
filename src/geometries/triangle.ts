import { Surface } from './surface.js';

export function triangle() {
  const surface = new Surface();

  surface.vertex([-1, -1, 0], [0, 0, 1], [0, 0]);
  surface.vertex([1, -1, 0], [0, 0, 1], [1, 0]);
  surface.vertex([0, 1, 0], [0, 0, 1], [0.5, 1]);

  return surface.build();
}

export function fullscreen() {
  const surface = new Surface();

  surface.vertex([-1, -1, 0], [0, 0, 1], [0, 0]);
  surface.vertex([3, -1, 0], [0, 0, 1], [2, 0]);
  surface.vertex([-1, 3, 0], [0, 0, 1], [0, 2]);

  return surface.build();
}
