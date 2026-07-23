import { Surface, validateDimension, validateSegmentCount } from './surface.js';

export interface SphereOptions {
  radius?: number;
  columns?: number;
  rows?: number;
}

export function createSphere(options: SphereOptions = {}) {
  const radius = validateDimension(options.radius ?? 1);
  const columns = validateSegmentCount(options.columns ?? 32, 3);
  const rows = validateSegmentCount(options.rows ?? 16, 2);

  const surface = new Surface();
  surface.appendGrid({ columns, rows }, (u, v) => {
    const latitude = (v - 0.5) * Math.PI;
    const longitude = u * 2 * Math.PI;

    const x = Math.cos(latitude) * Math.sin(longitude);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude) * Math.cos(longitude);

    surface.appendVertex([radius * x, radius * y, radius * z], [x, y, z], [u, v]);
  });

  return surface.buildVertexData();
}
