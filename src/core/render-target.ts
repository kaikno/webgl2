import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';
import type { Dimensions } from './texture.js';
import { Texture, validateDimensions } from './texture.js';

export interface TargetOptions extends Dimensions {
  depth?: 'none' | 'buffer';
}

export class RenderTarget {
  private readonly resources: Resources;
  private readonly framebuffer: WebGLFramebuffer;
  private readonly depthBuffer?: WebGLRenderbuffer;
  private size: Dimensions;

  readonly color: Texture;

  constructor(
    private readonly gl: GL,
    options: TargetOptions,
  ) {
    validateDimensions(options);

    this.resources = new Resources(gl);
    this.size = { width: options.width, height: options.height };

    this.framebuffer = this.resources.track(gl.createFramebuffer(), (value) =>
      gl.deleteFramebuffer(value),
    );

    this.color = this.resources.initialize(() =>
      this.resources.track(new Texture(gl, { ...this.size, data: null }), (value) =>
        value.dispose(),
      ),
    );

    this.depthBuffer = this.resources.initialize(() => {
      if (options.depth === 'buffer') {
        return this.resources.track(gl.createRenderbuffer(), (value) =>
          gl.deleteRenderbuffer(value),
        );
      }
    });

    this.resources.initialize(() => this.configureFramebuffer());
  }

  private configureFramebuffer() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);

    try {
      this.color.attachToFramebuffer(gl);
      if (this.depthBuffer) {
        this.attachDepthBuffer(this.depthBuffer);
      }

      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        throw new Error(`Incomplete framebuffer: ${status}`);
      }
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }

  private attachDepthBuffer(depthBuffer: WebGLRenderbuffer) {
    const gl = this.gl;

    gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuffer);
    gl.renderbufferStorage(
      gl.RENDERBUFFER,
      gl.DEPTH_COMPONENT16,
      this.size.width,
      this.size.height,
    );

    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  }

  resize(size: Dimensions) {
    this.resources.assertUsable(this.gl);
    validateDimensions(size);

    this.resources.initialize(() => {
      this.size = { width: size.width, height: size.height };
      this.color.upload({ ...this.size, data: null });
      this.configureFramebuffer();
    });

    return this;
  }

  bindFramebuffer(gl: GL) {
    this.resources.assertUsable(gl);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.viewport(0, 0, this.size.width, this.size.height);

    return this.size;
  }

  dispose() {
    this.resources.dispose();
  }
}
