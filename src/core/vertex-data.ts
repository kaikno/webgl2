export interface Attribute {
  size: 1 | 2 | 3 | 4
  data: Float32Array
  usage?: 'static' | 'dynamic'
}

export type Primitive = 'triangles' | 'triangle-strip' | 'points' | 'lines' | 'line-strip'

export interface VertexData {
  attributes: Record<string, Attribute>
  indices?: Uint16Array | Uint32Array
  primitive?: Primitive
}

export function count({ attributes, indices }: VertexData) {
  const entries = Object.entries(attributes)
  if (!entries.length) {
    throw new Error('Geometry requires an attribute')
  }

  const first = entries[0][1]
  const vertices = first.data.length / first.size

  for (const [name, { data, size }] of entries) {
    if (
      !vertices ||
      !Number.isInteger(vertices) ||
      size < 1 ||
      size > 4 ||
      !Number.isInteger(size) ||
      data.length !== vertices * size
    ) {
      throw new RangeError(`Invalid attribute length or size: ${name}`)
    }
  }

  if (indices) {
    validate(indices, vertices)
  }

  return indices?.length ?? vertices
}

function validate(indices: Uint16Array | Uint32Array, vertices: number) {
  if (!indices.length) {
    throw new RangeError('Empty index buffer')
  }

  // WebGL2 reserves the largest unsigned index for primitive restart.
  const restart = indices instanceof Uint16Array ? 65535 : 4294967295

  for (const index of indices) {
    if (index >= vertices || index === restart) {
      throw new RangeError(`Invalid vertex index: ${index}`)
    }
  }
}
