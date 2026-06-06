import { Surface, dimension, segments } from './surface.js'

export interface PlaneOptions {
  width?: number
  height?: number
  columns?: number
  rows?: number
}
export function plane(options: PlaneOptions = {}) {
  const width = dimension(options.width ?? 1),
    height = dimension(options.height ?? 1)
  const columns = segments(options.columns ?? 1),
    rows = segments(options.rows ?? 1)
  const surface = new Surface()
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const u = column / columns,
        v = row / rows
      surface.vertex([(u - 0.5) * width, (v - 0.5) * height, 0], [0, 0, 1], [u, v])
    }
  }
  surface.grid(columns, rows)
  return surface.build()
}
