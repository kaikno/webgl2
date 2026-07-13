import type { GL } from './resources.js'

export interface RenderState {
  depth?: 'write' | 'read' | 'none'
  cull?: 'front' | 'back' | 'none'
  blend?: 'alpha' | 'additive' | 'none'
}

export function apply(gl: GL, { depth = 'write', cull = 'none', blend = 'none' }: RenderState) {
  gl.depthMask(depth === 'write')
  gl.depthFunc(gl.LESS)
  gl[depth === 'none' ? 'disable' : 'enable'](gl.DEPTH_TEST)

  faces(gl, cull)
  blending(gl, blend)
}

function faces(gl: GL, cull: RenderState['cull']) {
  if (cull === 'none') {
    return gl.disable(gl.CULL_FACE)
  }

  gl.enable(gl.CULL_FACE)
  gl.frontFace(gl.CCW)
  gl.cullFace(cull === 'front' ? gl.FRONT : gl.BACK)
}

function blending(gl: GL, blend: RenderState['blend']) {
  if (blend === 'none') {
    return gl.disable(gl.BLEND)
  }

  gl.enable(gl.BLEND)
  gl.blendEquation(gl.FUNC_ADD)

  const destination = blend === 'alpha' ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE
  gl.blendFuncSeparate(gl.SRC_ALPHA, destination, gl.ONE, destination)
}
