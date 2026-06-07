import { Surface, dimension, segments } from './surface.js'
export interface SphereOptions {
  radius?: number
  columns?: number
  rows?: number
}

export function sphere(options: SphereOptions = {}) {
  const radius = dimension(options.radius ?? 1)
  const columns = segments(options.columns ?? 32, 3),
    rows = segments(options.rows ?? 16, 2)
  const surface = new Surface()
  for (let row = 0; row <= rows; row++) {
    const v = row / rows,
      latitude = (v - 0.5) * Math.PI
    for (let column = 0; column <= columns; column++) {
      const u = column / columns,
        longitude = u * 2 * Math.PI
      const x = Math.cos(latitude) * Math.sin(longitude),
        y = Math.sin(latitude),
        z = Math.cos(latitude) * Math.cos(longitude)
      surface.vertex([radius * x, radius * y, radius * z], [x, y, z], [u, v])
    }
  }
  surface.grid(columns, rows)
  return surface.build()
}
