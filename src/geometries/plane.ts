import { dimension, Surface, segments } from './surface.js';

export interface PlaneOptions {
  width?: number;
  height?: number;
  columns?: number;
  rows?: number;
}

export function plane(options: PlaneOptions = {}) {
  const width = dimension(options.width ?? 1);
  const height = dimension(options.height ?? 1);
  const columns = segments(options.columns ?? 1);
  const rows = segments(options.rows ?? 1);

  const surface = new Surface();
  surface.grid({ columns, rows }, (u, v) => {
    surface.vertex([(u - 0.5) * width, (v - 0.5) * height, 0], [0, 0, 1], [u, v]);
  });

  return surface.build();
}
