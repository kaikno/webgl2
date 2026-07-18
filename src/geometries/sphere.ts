import { dimension, Surface, segments } from './surface.js';

export interface SphereOptions {
  radius?: number;
  columns?: number;
  rows?: number;
}

export function sphere(options: SphereOptions = {}) {
  const radius = dimension(options.radius ?? 1);
  const columns = segments(options.columns ?? 32, 3);
  const rows = segments(options.rows ?? 16, 2);

  const surface = new Surface();
  surface.grid({ columns, rows }, (u, v) => {
    const latitude = (v - 0.5) * Math.PI;
    const longitude = u * 2 * Math.PI;

    const x = Math.cos(latitude) * Math.sin(longitude);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude) * Math.cos(longitude);

    surface.vertex([radius * x, radius * y, radius * z], [x, y, z], [u, v]);
  });

  return surface.build();
}
