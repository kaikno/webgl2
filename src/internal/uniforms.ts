import type { Camera } from '../cameras/camera.js';
import type { Dimensions } from '../core/texture.js';
import { Texture } from '../core/texture.js';
import type { Transform } from '../core/transform.js';
import { Matrix4 } from '../math/matrix-4.js';
import { Vector2, Vector3 } from '../math/vector.js';
import type { GL } from './resources.js';

export type Uniform =
  number | boolean | number[] | Float32Array | Vector2 | Vector3 | Matrix4 | Texture;
export type Uniforms = Record<string, Uniform>;

type Semantic = 'model' | 'view' | 'projection' | 'resolution';
export type Automatic = Partial<Record<Semantic, string | null>>;

export interface Frame {
  camera?: Camera;
  size: Dimensions;
  attachment?: Texture;
}

export interface Instance {
  transform: Transform;
  uniforms: Uniforms;
}

type Upload = (frame: Frame, instance: Instance) => void;

function resolve(automatic: Automatic) {
  const names = {
    model: 'model',
    view: 'view',
    projection: 'projection',
    resolution: 'resolution',
    ...automatic,
  };

  const semantics = new Map<string, Semantic>();

  for (const key of Object.keys(names) as Semantic[]) {
    const name = names[key];
    if (!name) {
      continue;
    }

    if (semantics.has(name)) {
      throw new Error(`Duplicate automatic uniform: ${name}`);
    }

    semantics.set(name, key);
  }

  return semantics;
}

export function reflect(gl: GL, program: WebGLProgram, automatic: Automatic) {
  const semantics = resolve(automatic);
  const uploads: Upload[] = [];
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  let unit = 0;

  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) {
      throw new Error('Cannot inspect shader uniform');
    }

    const location = gl.getUniformLocation(program, info.name);
    if (
      location === null ||
      info.size !== 1 ||
      info.name.includes('.') ||
      info.name.includes('[')
    ) {
      throw new Error(`Unsupported uniform: ${info.name}`);
    }

    const binding = new Binding(gl, location, info);
    const semantic = semantics.get(info.name);
    uploads.push(semantic ? binding.automatic(semantic) : binding.custom(unit));

    if (info.type === gl.SAMPLER_2D) {
      unit++;
    }
  }

  return uploads;
}

class Binding {
  constructor(
    private readonly gl: GL,
    private readonly uniformLocation: WebGLUniformLocation,
    private readonly info: WebGLActiveInfo,
  ) {}

  automatic(semantic: Semantic): Upload {
    const { gl, uniformLocation, info } = this;
    const type = semantic === 'resolution' ? gl.FLOAT_VEC2 : gl.FLOAT_MAT4;
    if (info.type !== type) {
      throw new Error(`Unexpected automatic uniform type: ${info.name}`);
    }

    if (semantic === 'resolution') {
      return ({ size }) => gl.uniform2f(uniformLocation, size.width, size.height);
    }

    const data = new Float32Array(16);
    if (semantic === 'model') {
      return (_, { transform }) =>
        gl.uniformMatrix4fv(uniformLocation, false, transform.write(data));
    }

    return ({ camera }) => {
      if (!camera) {
        throw new Error(`Camera required for ${info.name}`);
      }

      camera[semantic](data);
      gl.uniformMatrix4fv(uniformLocation, false, data);
    };
  }

  custom(unit: number): Upload {
    const {
      info: { type, name },
    } = this;
    const upload = this.writer(unit);

    return (frame, { uniforms }) => {
      if (!Object.hasOwn(uniforms, name)) {
        throw new Error(`Missing uniform: ${name}`);
      }

      const value = uniforms[name];
      if (type === this.gl.SAMPLER_2D && value === frame.attachment) {
        throw new Error('Cannot sample the active render target');
      }

      upload(value);
    };
  }

  private writer(unit: number): (value: Uniform) => void {
    const {
      gl,
      uniformLocation,
      info: { type, name },
    } = this;

    switch (type) {
      case gl.FLOAT:
        return (value) => gl.uniform1f(uniformLocation, this.scalar(value));
      case gl.INT:
        return (value) => gl.uniform1i(uniformLocation, this.integer(value));

      case gl.BOOL:
        return (value) => {
          if (typeof value !== 'boolean') {
            this.invalid();
          }

          gl.uniform1i(uniformLocation, Number(value));
        };

      case gl.SAMPLER_2D:
        return (value) => {
          if (!(value instanceof Texture)) {
            this.invalid();
          }

          value.bind(gl, unit);
          gl.uniform1i(uniformLocation, unit);
        };

      case gl.FLOAT_VEC2:
        return this.array(2, (data) => gl.uniform2fv(uniformLocation, data));
      case gl.FLOAT_VEC3:
        return this.array(3, (data) => gl.uniform3fv(uniformLocation, data));
      case gl.FLOAT_VEC4:
        return this.array(4, (data) => gl.uniform4fv(uniformLocation, data));

      case gl.FLOAT_MAT3:
        return this.array(9, (data) => gl.uniformMatrix3fv(uniformLocation, false, data));
      case gl.FLOAT_MAT4:
        return this.array(16, (data) => gl.uniformMatrix4fv(uniformLocation, false, data));

      default:
        throw new Error(`Unsupported uniform type: ${name}`);
    }
  }

  private scalar(value: Uniform) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      this.invalid();
    }

    return value;
  }

  private integer(value: Uniform) {
    const number = this.scalar(value);
    if (!Number.isInteger(number) || number < -2147483648 || number > 2147483647) {
      this.invalid();
    }

    return number;
  }

  private array(length: number, upload: (data: Float32Array) => void) {
    const data = new Float32Array(length);

    return (value: Uniform) => {
      if (Array.isArray(value) || value instanceof Float32Array) {
        if (value.length !== length) {
          this.invalid();
        }

        data.set(value);
        return upload(data);
      }

      if (
        (length === 2 && value instanceof Vector2) ||
        (length === 3 && value instanceof Vector3) ||
        (length === 16 && value instanceof Matrix4)
      ) {
        return upload(value.write(data));
      }

      this.invalid();
    };
  }

  private invalid(): never {
    throw new TypeError(`Invalid uniform value: ${this.info.name}`);
  }
}
