abstract class Vector<N extends 2 | 3> {
  protected constructor(
    private readonly size: N,
    protected readonly components: Float32Array,
  ) {}

  write(destination: Float32Array = new Float32Array(this.size)) {
    destination.set(this.components);
    return destination;
  }

  add(other: this) {
    return this.combine(other, 1);
  }

  subtract(other: this) {
    return this.combine(other, -1);
  }

  private combine(other: this, weight: number) {
    for (let i = 0; i < this.components.length; i++) {
      this.components[i] += other.components[i] * weight;
    }

    return this;
  }

  scale(factor: number) {
    for (let i = 0; i < this.components.length; i++) {
      this.components[i] *= factor;
    }

    return this;
  }

  dot(other: this) {
    let product = 0;

    for (let i = 0; i < this.components.length; i++) {
      product += this.components[i] * other.components[i];
    }

    return product;
  }

  length() {
    return Math.sqrt(this.dot(this));
  }

  normalize() {
    const magnitude = this.length();

    if (!magnitude) {
      throw new RangeError('Cannot normalize a zero vector');
    }

    return this.scale(1 / magnitude);
  }

  distance(other: this) {
    let sum = 0;

    for (let i = 0; i < this.components.length; i++) {
      sum += (this.components[i] - other.components[i]) ** 2;
    }

    return Math.sqrt(sum);
  }

  interpolate(other: this, amount: number) {
    for (let i = 0; i < this.components.length; i++) {
      this.components[i] += (other.components[i] - this.components[i]) * amount;
    }

    return this;
  }
}

export class Vector2 extends Vector<2> {
  constructor(x = 0, y = 0) {
    super(2, new Float32Array([x, y]));
  }
}

export class Vector3 extends Vector<3> {
  constructor(x = 0, y = 0, z = 0) {
    super(3, new Float32Array([x, y, z]));
  }

  cross(other: Vector3) {
    const [x, y, z] = this.components;
    const [a, b, c] = other.components;

    this.components[0] = y * c - z * b;
    this.components[1] = z * a - x * c;
    this.components[2] = x * b - y * a;

    return this;
  }
}
