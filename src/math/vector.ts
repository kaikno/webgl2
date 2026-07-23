abstract class Vector<N extends 2 | 3> {
  protected constructor(
    private readonly size: N,
    protected readonly components: Float32Array,
  ) {}

  toFloat32Array(destination: Float32Array = new Float32Array(this.size)) {
    destination.set(this.components);
    return destination;
  }

  add(other: this) {
    return this.addScaledVector(other, 1);
  }

  subtract(other: this) {
    return this.addScaledVector(other, -1);
  }

  private addScaledVector(other: this, weight: number) {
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

  distanceTo(point: this) {
    let squaredDistance = 0;

    for (let i = 0; i < this.components.length; i++) {
      squaredDistance += (this.components[i] - point.components[i]) ** 2;
    }

    return Math.sqrt(squaredDistance);
  }

  interpolate(target: this, fraction: number) {
    for (let i = 0; i < this.components.length; i++) {
      this.components[i] += (target.components[i] - this.components[i]) * fraction;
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
    const [ax, ay, az] = this.components;
    const [bx, by, bz] = other.components;

    this.components[0] = ay * bz - az * by;
    this.components[1] = az * bx - ax * bz;
    this.components[2] = ax * by - ay * bx;

    return this;
  }
}
