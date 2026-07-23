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

type UniformUploader = (frame: Frame, instance: Instance) => void;

function resolveUniformNames(overrides: Automatic) {
  const uniformNames = {
    model: 'model',
    view: 'view',
    projection: 'projection',
    resolution: 'resolution',
    ...overrides,
  };

  const semanticByName = new Map<string, Semantic>();

  for (const semantic of Object.keys(uniformNames) as Semantic[]) {
    const name = uniformNames[semantic];
    if (!name) {
      continue;
    }

    if (semanticByName.has(name)) {
      throw new Error(`Duplicate automatic uniform: ${name}`);
    }

    semanticByName.set(name, semantic);
  }

  return semanticByName;
}

export function createUniformUploaders(gl: GL, program: WebGLProgram, automatic: Automatic) {
  const semanticByName = resolveUniformNames(automatic);
  const uploaders: UniformUploader[] = [];
  const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  let textureUnit = 0;

  for (let index = 0; index < uniformCount; index++) {
    const uniformInfo = gl.getActiveUniform(program, index);
    if (!uniformInfo) {
      throw new Error('Cannot inspect shader uniform');
    }

    const uniformLocation = gl.getUniformLocation(program, uniformInfo.name);
    if (
      uniformLocation === null ||
      uniformInfo.size !== 1 ||
      uniformInfo.name.includes('.') ||
      uniformInfo.name.includes('[')
    ) {
      throw new Error(`Unsupported uniform: ${uniformInfo.name}`);
    }

    const binding = new UniformBinding(gl, uniformLocation, uniformInfo);
    const semantic = semanticByName.get(uniformInfo.name);
    uploaders.push(
      semantic
        ? binding.createAutomaticUploader(semantic)
        : binding.createCustomUploader(textureUnit),
    );

    if (uniformInfo.type === gl.SAMPLER_2D) {
      textureUnit++;
    }
  }

  return uploaders;
}

class UniformBinding {
  constructor(
    private readonly gl: GL,
    private readonly uniformLocation: WebGLUniformLocation,
    private readonly info: WebGLActiveInfo,
  ) {}

  createAutomaticUploader(semantic: Semantic): UniformUploader {
    const { gl, uniformLocation, info } = this;
    const expectedType = semantic === 'resolution' ? gl.FLOAT_VEC2 : gl.FLOAT_MAT4;
    if (info.type !== expectedType) {
      throw new Error(`Unexpected automatic uniform type: ${info.name}`);
    }

    if (semantic === 'resolution') {
      return ({ size }) => gl.uniform2f(uniformLocation, size.width, size.height);
    }

    const matrix = new Float32Array(16);
    if (semantic === 'model') {
      return (_, { transform }) =>
        gl.uniformMatrix4fv(uniformLocation, false, transform.writeModelMatrix(matrix));
    }

    const writeMatrix = semantic === 'view' ? 'writeViewMatrix' : 'writeProjectionMatrix';

    return ({ camera }) => {
      if (!camera) {
        throw new Error(`Camera required for ${info.name}`);
      }

      camera[writeMatrix](matrix);
      gl.uniformMatrix4fv(uniformLocation, false, matrix);
    };
  }

  createCustomUploader(textureUnit: number): UniformUploader {
    const {
      info: { type, name },
    } = this;
    const upload = this.createValueUploader(textureUnit);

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

  private createValueUploader(textureUnit: number): (value: Uniform) => void {
    const {
      gl,
      uniformLocation,
      info: { type, name },
    } = this;

    switch (type) {
      case gl.FLOAT:
        return (value) => gl.uniform1f(uniformLocation, this.requireFloat(value));
      case gl.INT:
        return (value) => gl.uniform1i(uniformLocation, this.requireInt32(value));

      case gl.BOOL:
        return (value) => {
          if (typeof value !== 'boolean') {
            this.throwInvalidValue();
          }

          gl.uniform1i(uniformLocation, Number(value));
        };

      case gl.SAMPLER_2D:
        return (value) => {
          if (!(value instanceof Texture)) {
            this.throwInvalidValue();
          }

          value.bindToUnit(gl, textureUnit);
          gl.uniform1i(uniformLocation, textureUnit);
        };

      case gl.FLOAT_VEC2:
        return this.createArrayUploader(2, (data) => gl.uniform2fv(uniformLocation, data));
      case gl.FLOAT_VEC3:
        return this.createArrayUploader(3, (data) => gl.uniform3fv(uniformLocation, data));
      case gl.FLOAT_VEC4:
        return this.createArrayUploader(4, (data) => gl.uniform4fv(uniformLocation, data));

      case gl.FLOAT_MAT3:
        return this.createArrayUploader(9, (data) =>
          gl.uniformMatrix3fv(uniformLocation, false, data),
        );
      case gl.FLOAT_MAT4:
        return this.createArrayUploader(16, (data) =>
          gl.uniformMatrix4fv(uniformLocation, false, data),
        );

      default:
        throw new Error(`Unsupported uniform type: ${name}`);
    }
  }

  private requireFloat(value: Uniform) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      this.throwInvalidValue();
    }

    return value;
  }

  private requireInt32(value: Uniform) {
    const number = this.requireFloat(value);
    if (!Number.isInteger(number) || number < -2147483648 || number > 2147483647) {
      this.throwInvalidValue();
    }

    return number;
  }

  private createArrayUploader(componentCount: number, upload: (data: Float32Array) => void) {
    const data = new Float32Array(componentCount);

    return (value: Uniform) => {
      if (Array.isArray(value) || value instanceof Float32Array) {
        if (value.length !== componentCount) {
          this.throwInvalidValue();
        }

        data.set(value);
        return upload(data);
      }

      if (
        (componentCount === 2 && value instanceof Vector2) ||
        (componentCount === 3 && value instanceof Vector3) ||
        (componentCount === 16 && value instanceof Matrix4)
      ) {
        return upload(value.toFloat32Array(data));
      }

      this.throwInvalidValue();
    };
  }

  private throwInvalidValue(): never {
    throw new TypeError(`Invalid uniform value: ${this.info.name}`);
  }
}
