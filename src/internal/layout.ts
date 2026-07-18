import type { GL } from './resources.js';

interface Binding {
  name: string;
  location: number;
}

export interface Layout {
  key: string;
  bindings: Binding[];
}

export function inspect(gl: GL, program: WebGLProgram, attributes: Record<string, string>): Layout {
  const aliases = new Map(Object.entries(attributes).map(([field, name]) => [name, field]));
  if (aliases.size !== Object.keys(attributes).length) {
    throw new Error('Duplicate shader attribute alias');
  }

  const bindings: Binding[] = [];
  const count = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);

  for (let i = 0; i < count; i++) {
    const info = gl.getActiveAttrib(program, i);
    if (!info || info.name.startsWith('gl_')) {
      continue;
    }

    const types: number[] = [gl.FLOAT, gl.FLOAT_VEC2, gl.FLOAT_VEC3, gl.FLOAT_VEC4];
    if (info.size !== 1 || !types.includes(info.type)) {
      throw new Error(`Unsupported attribute: ${info.name}`);
    }

    bindings.push({
      name: aliases.get(info.name) ?? info.name,
      location: gl.getAttribLocation(program, info.name),
    });
  }

  return { key: JSON.stringify(bindings), bindings };
}
