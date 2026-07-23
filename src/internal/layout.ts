import type { GL } from './resources.js';

interface AttributeBinding {
  name: string;
  location: number;
}

export interface Layout {
  key: string;
  bindings: AttributeBinding[];
}

export function readAttributeLayout(
  gl: GL,
  program: WebGLProgram,
  attributes: Record<string, string>,
): Layout {
  const attributeByShaderName = new Map(
    Object.entries(attributes).map(([attributeName, shaderName]) => [shaderName, attributeName]),
  );
  if (attributeByShaderName.size !== Object.keys(attributes).length) {
    throw new Error('Duplicate shader attribute alias');
  }

  const bindings: AttributeBinding[] = [];
  const attributeCount = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);

  for (let index = 0; index < attributeCount; index++) {
    const attribute = gl.getActiveAttrib(program, index);
    if (!attribute || attribute.name.startsWith('gl_')) {
      continue;
    }

    const supportedTypes: number[] = [gl.FLOAT, gl.FLOAT_VEC2, gl.FLOAT_VEC3, gl.FLOAT_VEC4];
    if (attribute.size !== 1 || !supportedTypes.includes(attribute.type)) {
      throw new Error(`Unsupported attribute: ${attribute.name}`);
    }

    bindings.push({
      name: attributeByShaderName.get(attribute.name) ?? attribute.name,
      location: gl.getAttribLocation(program, attribute.name),
    });
  }

  return { key: JSON.stringify(bindings), bindings };
}
