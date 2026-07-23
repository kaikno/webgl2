import type { GL } from './resources.js';

export interface Sources {
  vertex: string;
  fragment: string;
}

function compileShader(gl: GL, stage: 'vertex' | 'fragment', source: string) {
  const shader = gl.createShader(stage === 'vertex' ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER);
  if (!shader) {
    throw new Error(`Cannot create ${stage} shader`);
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    return shader;
  }

  const compilerLog = gl.getShaderInfoLog(shader);
  gl.deleteShader(shader);

  const numberedLines = source.split('\n').map((line, lineIndex) => `${lineIndex + 1} | ${line}`);
  throw new Error(
    `${stage} shader compilation failed: ${compilerLog}\n${numberedLines.join('\n')}`,
  );
}

export function linkProgram(gl: GL, program: WebGLProgram, sources: Sources) {
  for (const stage of ['vertex', 'fragment'] as const) {
    const shader = compileShader(gl, stage, sources[stage]);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Shader link failed: ${gl.getProgramInfoLog(program)}`);
  }
}
