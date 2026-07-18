import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';
import type { Dimensions } from './texture.js';
import { Texture, validateDimensions } from './texture.js';

export interface TargetOptions extends Dimensions {
  depth?: 'none' | 'buffer';
}

export class RenderTarget {
  private readonly resources: Resources;
  private readonly frame: WebGLFramebuffer;
  private readonly depth?: WebGLRenderbuffer;
  private size: Dimensions;

  readonly color: Texture;

  constructor(
    private readonly gl: GL,
    options: TargetOptions,
  ) {
    validateDimensions(options);

    this.resources = new Resources(gl);
    this.size = { width: options.width, height: options.height };

    this.frame = this.resources.own(gl.createFramebuffer(), (value) => gl.deleteFramebuffer(value));

    this.color = this.resources.initialize(() =>
      this.resources.own(new Texture(gl, { ...this.size, data: null }), (value) => value.dispose()),
    );

    this.depth = this.resources.initialize(() => {
      if (options.depth === 'buffer') {
        return this.resources.own(gl.createRenderbuffer(), (value) => gl.deleteRenderbuffer(value));
      }
    });

    this.resources.initialize(() => this.configure());
  }

  private configure() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);

    try {
      this.color.attach(gl);
      if (this.depth) {
        this.attach(this.depth);
      }

      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        throw new Error(`Incomplete framebuffer: ${status}`);
      }
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }

  private attach(depth: WebGLRenderbuffer) {
    const gl = this.gl;

    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(
      gl.RENDERBUFFER,
      gl.DEPTH_COMPONENT16,
      this.size.width,
      this.size.height,
    );

    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  }

  resize(size: Dimensions) {
    this.resources.check(this.gl);
    validateDimensions(size);

    this.resources.initialize(() => {
      this.size = { width: size.width, height: size.height };
      this.color.update({ ...this.size, data: null });
      this.configure();
    });

    return this;
  }

  bind(gl: GL) {
    this.resources.check(gl);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.viewport(0, 0, this.size.width, this.size.height);

    return this.size;
  }

  dispose() {
    this.resources.dispose();
  }
}
