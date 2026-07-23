import { Surface, validateDimension, validateSegmentCount } from './surface.js';

export interface PlaneOptions {
  width?: number;
  height?: number;
  columns?: number;
  rows?: number;
}

export function createPlane(options: PlaneOptions = {}) {
  const width = validateDimension(options.width ?? 1);
  const height = validateDimension(options.height ?? 1);
  const columns = validateSegmentCount(options.columns ?? 1);
  const rows = validateSegmentCount(options.rows ?? 1);

  const surface = new Surface();
  surface.appendGrid({ columns, rows }, (u, v) => {
    surface.appendVertex([(u - 0.5) * width, (v - 0.5) * height, 0], [0, 0, 1], [u, v]);
  });

  return surface.buildVertexData();
}
