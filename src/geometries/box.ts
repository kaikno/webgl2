import { Surface, dimension } from './surface.js'

export interface BoxOptions {
  width?: number
  height?: number
  depth?: number
}
type Point = [number, number, number]

export function box({ width = 1, height = 1, depth = 1 }: BoxOptions = {}) {
  const half = [width, height, depth].map((value) => dimension(value) / 2)
  const surface = new Surface()
  for (let axis = 0; axis < 3; axis++) {
    for (const side of [-1, 1]) {
      const normal: Point = [0, 0, 0]
      normal[axis] = side
      const horizontal = (axis + 1) % 3,
        vertical = (axis + 2) % 3
      for (const v of [0, 1]) {
        for (const u of [0, 1]) {
          const position: Point = [0, 0, 0]
          position[axis] = side * half[axis]
          position[horizontal] = side * (2 * u - 1) * half[horizontal]
          position[vertical] = (2 * v - 1) * half[vertical]
          surface.vertex(position, normal, [u, v])
        }
      }
      surface.grid(1, 1)
    }
  }
  return surface.build()
}
