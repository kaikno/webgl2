import type { Layout } from '../internal/layout.js';
import type { GL } from '../internal/resources.js';
import { Resources } from '../internal/resources.js';
import type { Attribute, VertexData } from './vertex-data.js';
import { getDrawCount } from './vertex-data.js';

interface AttributeBuffer {
  buffer: WebGLBuffer;
  componentsPerVertex: number;
  componentCount: number;
}

export class Geometry {
  private readonly resources: Resources;
  private readonly attributeBuffers = new Map<string, AttributeBuffer>();
  private readonly vertexArrays = new Map<string, WebGLVertexArrayObject>();
  private readonly indexBuffer?: WebGLBuffer;

  private readonly primitiveMode: number;
  private readonly drawCount: number;
  private readonly indexType: number;

  constructor(
    private readonly gl: GL,
    vertexData: VertexData,
  ) {
    this.resources = new Resources(gl);
    this.drawCount = getDrawCount(vertexData);
    this.primitiveMode = gl[modes[vertexData.primitive ?? 'triangles']];
    this.indexType =
      vertexData.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;

    this.indexBuffer = this.resources.initialize(() => this.uploadVertexData(vertexData));
  }

  private uploadVertexData({ attributes, indices }: VertexData) {
    for (const [name, attribute] of Object.entries(attributes)) {
      this.attributeBuffers.set(name, this.createAttributeBuffer(attribute));
    }

    if (indices) {
      return this.createBuffer(indices, this.gl.STATIC_DRAW);
    }
  }

  private createAttributeBuffer({ size, data, usage }: Attribute): AttributeBuffer {
    const usageHint = usage === 'dynamic' ? this.gl.DYNAMIC_DRAW : this.gl.STATIC_DRAW;
    return {
      componentsPerVertex: size,
      buffer: this.createBuffer(data, usageHint),
      componentCount: data.length,
    };
  }

  private createBuffer(data: ArrayBufferView, usage: number) {
    const gl = this.gl;
    const buffer = this.resources.track(gl.createBuffer(), (value) => gl.deleteBuffer(value));

    // WebGL classifies an index buffer by its first binding.
    const target = data instanceof Float32Array ? gl.ARRAY_BUFFER : gl.ELEMENT_ARRAY_BUFFER;
    const previousBinding = gl.getParameter(
      target === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING,
    );

    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, usage);
    gl.bindBuffer(target, previousBinding);

    return buffer;
  }

  private requireAttribute(attributeName: string) {
    const attributeBuffer = this.attributeBuffers.get(attributeName);

    if (!attributeBuffer) {
      throw new Error(`Missing vertex attribute: ${attributeName}`);
    }

    return attributeBuffer;
  }

  updateAttribute(attributeName: string, components: Float32Array) {
    const gl = this.gl;
    this.resources.assertUsable(gl);

    const attributeBuffer = this.requireAttribute(attributeName);
    if (components.length !== attributeBuffer.componentCount) {
      throw new RangeError(`Attribute update must preserve length: ${attributeName}`);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, attributeBuffer.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, components);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    return this;
  }

  private createVertexArray(layout: Layout) {
    const gl = this.gl;

    for (const { name } of layout.bindings) {
      this.requireAttribute(name);
    }

    const vertexArray = this.resources.track(gl.createVertexArray(), (value) =>
      gl.deleteVertexArray(value),
    );
    gl.bindVertexArray(vertexArray);

    for (const { name, location } of layout.bindings) {
      const { buffer, componentsPerVertex } = this.requireAttribute(name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, componentsPerVertex, gl.FLOAT, false, 0, 0);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    if (this.indexBuffer) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    }

    this.vertexArrays.set(layout.key, vertexArray);
    return vertexArray;
  }

  draw(gl: GL, layout: Layout) {
    this.resources.assertUsable(gl);

    gl.bindVertexArray(this.vertexArrays.get(layout.key) ?? this.createVertexArray(layout));
    this.drawPrimitives(gl);
    gl.bindVertexArray(null);
  }

  private drawPrimitives(gl: GL) {
    if (this.indexBuffer) {
      return gl.drawElements(this.primitiveMode, this.drawCount, this.indexType, 0);
    }

    gl.drawArrays(this.primitiveMode, 0, this.drawCount);
  }

  dispose() {
    this.resources.dispose();
    this.attributeBuffers.clear();
    this.vertexArrays.clear();
  }
}

const modes = {
  triangles: 'TRIANGLES',
  'triangle-strip': 'TRIANGLE_STRIP',
  points: 'POINTS',
  lines: 'LINES',
  'line-strip': 'LINE_STRIP',
} as const;
