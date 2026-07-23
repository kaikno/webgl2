export interface Attribute {
  size: 1 | 2 | 3 | 4;
  data: Float32Array;
  usage?: 'static' | 'dynamic';
}

export type Primitive = 'triangles' | 'triangle-strip' | 'points' | 'lines' | 'line-strip';

export interface VertexData {
  attributes: Record<string, Attribute>;
  indices?: Uint16Array | Uint32Array;
  primitive?: Primitive;
}

export function getDrawCount({ attributes, indices }: VertexData) {
  const attributeEntries = Object.entries(attributes);
  if (!attributeEntries.length) {
    throw new Error('Geometry requires an attribute');
  }

  const firstAttribute = attributeEntries[0][1];
  const vertexCount = firstAttribute.data.length / firstAttribute.size;

  for (const [name, { data, size }] of attributeEntries) {
    if (
      !vertexCount ||
      !Number.isInteger(vertexCount) ||
      size < 1 ||
      size > 4 ||
      !Number.isInteger(size) ||
      data.length !== vertexCount * size
    ) {
      throw new RangeError(`Invalid attribute length or size: ${name}`);
    }
  }

  if (indices) {
    validateIndices(indices, vertexCount);
  }

  return indices?.length ?? vertexCount;
}

function validateIndices(indices: Uint16Array | Uint32Array, vertexCount: number) {
  if (!indices.length) {
    throw new RangeError('Empty index buffer');
  }

  const restartIndex = indices instanceof Uint16Array ? 65535 : 4294967295;
  for (const index of indices) {
    if (index >= vertexCount || index === restartIndex) {
      throw new RangeError(`Invalid vertex index: ${index}`);
    }
  }
}
