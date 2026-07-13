import type { Camera } from '../cameras/camera.js'
import { type GL, Resources } from '../internal/resources.js'
import { Geometry } from './geometry.js'
import type { Mesh } from './mesh.js'
import { Program, type ProgramOptions } from './program.js'
import { RenderTarget, type TargetOptions } from './render-target.js'
import {
  type Dimensions,
  type Source,
  Texture,
  type TextureOptions,
  validate,
} from './texture.js'
import type { VertexData } from './vertex-data.js'

export interface RendererOptions {
  background?: readonly [number, number, number, number]
  alpha?: 'opaque' | 'transparent'
  antialias?: 'none' | 'multisample'
}

export interface CanvasSize extends Dimensions {
  'pixel-ratio'?: number
}

export interface Pass {
  camera?: Camera
  target?: RenderTarget
}

export class Renderer {
  private readonly gl: GL
  private readonly resources: Resources
  private readonly background: readonly [number, number, number, number]

  constructor(source: HTMLCanvasElement | GL, options: RendererOptions = {}) {
    const gl =
      'getContext' in source
        ? source.getContext('webgl2', {
            alpha: options.alpha !== 'opaque',
            antialias: options.antialias === 'multisample',
          })
        : source

    if (!gl) {
      throw new Error('WebGL2 is unavailable')
    }

    this.gl = gl
    this.resources = new Resources(gl)
    this.background = options.background ?? [0, 0, 0, 0]
  }

  program(options: ProgramOptions) {
    this.resources.check(this.gl)
    return new Program(this.gl, options)
  }

  geometry(data: VertexData) {
    this.resources.check(this.gl)
    return new Geometry(this.gl, data)
  }

  texture(source: Source, options?: TextureOptions) {
    this.resources.check(this.gl)
    return new Texture(this.gl, source, options)
  }

  target(options: TargetOptions) {
    this.resources.check(this.gl)
    return new RenderTarget(this.gl, options)
  }

  resize(size: CanvasSize) {
    const gl = this.gl
    this.resources.check(gl)

    const ratio = size['pixel-ratio'] ?? 1
    if (!(size.width > 0 && size.height > 0 && ratio > 0)) {
      throw new RangeError('Expected positive canvas size and pixel ratio')
    }

    const width = Math.round(size.width * ratio),
      height = Math.round(size.height * ratio)
    validate({ width, height })

    if (gl.canvas.width !== width) {
      gl.canvas.width = width
    }

    if (gl.canvas.height !== height) {
      gl.canvas.height = height
    }

    this.bind()
    return this
  }

  private bind(target?: RenderTarget) {
    const gl = this.gl
    this.resources.check(gl)

    if (target) {
      return target.bind(gl)
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    const width = gl.drawingBufferWidth,
      height = gl.drawingBufferHeight
    gl.viewport(0, 0, width, height)

    return { width, height }
  }

  clear(target?: RenderTarget) {
    const gl = this.gl
    this.bind(target)

    gl.clearColor(...this.background)
    gl.clearDepth(1)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    return this
  }

  render(objects: Mesh | readonly Mesh[], { camera, target }: Pass = {}) {
    const frame = { camera, size: this.bind(target), attachment: target?.color }

    try {
      if ('draw' in objects) {
        objects.draw(this.gl, frame)
        return this
      }

      for (const mesh of objects) {
        mesh.draw(this.gl, frame)
      }
    } finally {
      this.gl.useProgram(null)
    }

    return this
  }

  dispose() {
    this.resources.dispose()
  }
}
