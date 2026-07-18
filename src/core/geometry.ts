import type { Layout } from '../internal/layout.js';
import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';
import type { Attribute, VertexData } from './vertex-data.js';
import { count } from './vertex-data.js';

interface Stream {
  buffer: WebGLBuffer;
  size: number;
  length: number;
}

export class Geometry {
  private readonly resources: Resources;
  private readonly streams = new Map<string, Stream>();
  private readonly arrays = new Map<string, WebGLVertexArrayObject>();
  private readonly indices?: WebGLBuffer;

  private readonly mode: number;
  private readonly length: number;
  private readonly type: number;

  constructor(
    private readonly gl: GL,
    data: VertexData,
  ) {
    this.resources = new Resources(gl);
    this.length = count(data);
    this.mode = gl[modes[data.primitive ?? 'triangles']];
    this.type = data.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;

    this.indices = this.resources.initialize(() => this.upload(data));
  }

  private upload({ attributes, indices }: VertexData) {
    for (const [name, attribute] of Object.entries(attributes)) {
      this.streams.set(name, this.stream(attribute));
    }

    if (indices) {
      return this.buffer(indices, this.gl.STATIC_DRAW);
    }
  }

  private stream({ size, data, usage }: Attribute): Stream {
    const hint = usage === 'dynamic' ? this.gl.DYNAMIC_DRAW : this.gl.STATIC_DRAW;
    return { size, buffer: this.buffer(data, hint), length: data.length };
  }

  private buffer(data: ArrayBufferView, usage: number) {
    const gl = this.gl;
    const buffer = this.resources.own(gl.createBuffer(), (value) => gl.deleteBuffer(value));

    // WebGL classifies an index buffer by its first binding.
    const target = data instanceof Float32Array ? gl.ARRAY_BUFFER : gl.ELEMENT_ARRAY_BUFFER;
    const previous = gl.getParameter(
      target === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING,
    );

    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, usage);
    gl.bindBuffer(target, previous);

    return buffer;
  }

  private find(name: string) {
    const stream = this.streams.get(name);

    if (!stream) {
      throw new Error(`Missing vertex attribute: ${name}`);
    }

    return stream;
  }

  update(name: string, data: Float32Array) {
    const gl = this.gl;
    this.resources.check(gl);

    const stream = this.find(name);
    if (data.length !== stream.length) {
      throw new RangeError(`Attribute update must preserve length: ${name}`);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, stream.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    return this;
  }

  private prepare(layout: Layout) {
    const gl = this.gl;

    for (const { name } of layout.bindings) {
      this.find(name);
    }

    const array = this.resources.own(gl.createVertexArray(), (value) =>
      gl.deleteVertexArray(value),
    );
    gl.bindVertexArray(array);

    for (const { name, location } of layout.bindings) {
      const { buffer, size } = this.find(name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    if (this.indices) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indices);
    }

    this.arrays.set(layout.key, array);
    return array;
  }

  draw(gl: GL, layout: Layout) {
    this.resources.check(gl);

    gl.bindVertexArray(this.arrays.get(layout.key) ?? this.prepare(layout));
    this.issue(gl);
    gl.bindVertexArray(null);
  }

  private issue(gl: GL) {
    if (this.indices) {
      return gl.drawElements(this.mode, this.length, this.type, 0);
    }

    gl.drawArrays(this.mode, 0, this.length);
  }

  dispose() {
    this.resources.dispose();
    this.streams.clear();
    this.arrays.clear();
  }
}

const modes = {
  triangles: 'TRIANGLES',
  'triangle-strip': 'TRIANGLE_STRIP',
  points: 'POINTS',
  lines: 'LINES',
  'line-strip': 'LINE_STRIP',
} as const;
