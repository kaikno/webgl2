import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';

export interface Dimensions {
  width: number;
  height: number;
}

export interface Pixels extends Dimensions {
  data: Uint8Array | null;
}

export type Source = TexImageSource | Pixels;

export interface TextureOptions {
  filter?: 'nearest' | 'linear' | 'mipmap';
  wrap?: 'clamp' | 'repeat' | 'mirror';
  orientation?: 'source' | 'flip-y';
}

export function validateDimensions({ width, height }: Dimensions) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new RangeError('Dimensions must be positive integers');
  }
}

export class Texture {
  private readonly resources: Resources;
  private readonly handle: WebGLTexture;
  private readonly options: TextureOptions;

  constructor(
    private readonly gl: GL,
    source: Source,
    options: TextureOptions = {},
  ) {
    this.resources = new Resources(gl);
    this.handle = this.resources.own(gl.createTexture(), (value) => gl.deleteTexture(value));
    this.options = { ...options };

    this.resources.initialize(() => {
      this.configure();
      this.update(source);
    });
  }

  private configure() {
    const gl = this.gl;
    const { wrap = 'clamp', filter = 'linear' } = this.options;
    const mode = { clamp: gl.CLAMP_TO_EDGE, repeat: gl.REPEAT, mirror: gl.MIRRORED_REPEAT }[wrap];
    const magnification = filter === 'nearest' ? gl.NEAREST : gl.LINEAR;

    gl.bindTexture(gl.TEXTURE_2D, this.handle);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mode);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mode);

    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magnification);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      filter === 'mipmap' ? gl.LINEAR_MIPMAP_LINEAR : magnification,
    );

    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  update(source: Source) {
    const gl = this.gl;
    this.resources.check(gl);

    gl.bindTexture(gl.TEXTURE_2D, this.handle);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, this.options.orientation === 'flip-y');

    try {
      this.upload(source);
      if (this.options.filter === 'mipmap') {
        gl.generateMipmap(gl.TEXTURE_2D);
      }
    } finally {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }

    return this;
  }

  private upload(source: Source) {
    const gl = this.gl;

    if (!('data' in source) || source instanceof ImageData) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
      return;
    }

    validateDimensions(source);
    const { width, height, data } = source;
    if (data && data.length !== width * height * 4) {
      throw new RangeError('Expected RGBA8 pixel data');
    }

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  }

  bind(gl: GL, unit: number) {
    this.resources.check(gl);

    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindSampler(unit, null);
    gl.bindTexture(gl.TEXTURE_2D, this.handle);
  }

  attach(gl: GL) {
    this.resources.check(gl);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.handle, 0);
  }

  dispose() {
    this.resources.dispose();
  }
}
