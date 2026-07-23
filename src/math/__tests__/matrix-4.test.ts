import { expect, it } from 'vitest';

import { Matrix4 } from '../matrix-4.js';

it('inverts non-uniform transforms and transposes twice', () => {
  const pose = new Matrix4().translate([2, 4, 8]).rotate([1, 0.5, -2]).scale([1, 2, 3]);
  const inverse = new Matrix4().multiply(pose).invert();

  const values = pose.transpose().transpose().multiply(inverse).toFloat32Array();

  for (const [i, value] of new Matrix4().toFloat32Array().entries()) {
    expect(values[i]).toBeCloseTo(value, 5);
  }
});

it('rejects singular matrices', () => {
  expect(() => new Matrix4().scale([1, 0, 1]).invert()).toThrow('Singular');
});
