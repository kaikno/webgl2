import type { GL } from './resources.js';

export interface RenderState {
  depth?: 'write' | 'read' | 'none';
  cull?: 'front' | 'back' | 'none';
  blend?: 'alpha' | 'additive' | 'none';
}

export function applyRenderState(gl: GL, renderState: RenderState) {
  const { depth = 'write', cull = 'none', blend = 'none' } = renderState;

  gl.depthMask(depth === 'write');
  gl.depthFunc(gl.LESS);
  gl[depth === 'none' ? 'disable' : 'enable'](gl.DEPTH_TEST);

  applyFaceCulling(gl, cull);
  applyBlending(gl, blend);
}

function applyFaceCulling(gl: GL, cull: RenderState['cull']) {
  if (cull === 'none') {
    return gl.disable(gl.CULL_FACE);
  }

  gl.enable(gl.CULL_FACE);
  gl.frontFace(gl.CCW);
  gl.cullFace(cull === 'front' ? gl.FRONT : gl.BACK);
}

function applyBlending(gl: GL, blend: RenderState['blend']) {
  if (blend === 'none') {
    return gl.disable(gl.BLEND);
  }

  gl.enable(gl.BLEND);
  gl.blendEquation(gl.FUNC_ADD);

  const destinationFactor = blend === 'alpha' ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE;
  gl.blendFuncSeparate(gl.SRC_ALPHA, destinationFactor, gl.ONE, destinationFactor);
}
