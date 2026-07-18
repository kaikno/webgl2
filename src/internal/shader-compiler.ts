import type { GL } from './resources.js';

export interface Sources {
  vertex: string;
  fragment: string;
}

function compile(gl: GL, stage: 'vertex' | 'fragment', source: string) {
  const shader = gl.createShader(stage === 'vertex' ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER);
  if (!shader) {
    throw new Error(`Cannot create ${stage} shader`);
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    return shader;
  }

  const log = gl.getShaderInfoLog(shader);
  gl.deleteShader(shader);

  const lines = source.split('\n').map((line, i) => `${i + 1} | ${line}`);
  throw new Error(`${stage} shader compilation failed: ${log}\n${lines.join('\n')}`);
}

export function link(gl: GL, program: WebGLProgram, sources: Sources) {
  for (const stage of ['vertex', 'fragment'] as const) {
    const shader = compile(gl, stage, sources[stage]);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Shader link failed: ${gl.getProgramInfoLog(program)}`);
  }
}
