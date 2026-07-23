import { expect, it } from 'vitest';

import { Vector2, Vector3 } from '../vector.js';

it('performs arithmetic in place and returns an independent array by default', () => {
  const point = new Vector2(3, 4);
  const snapshot = point.toFloat32Array();

  expect(point.length()).toBe(5);
  expect(point.distanceTo(new Vector2())).toBe(5);

  expect(point.subtract(new Vector2(1, 2)).add(new Vector2(2, 2)).scale(2)).toBe(point);
  expect([...point.interpolate(new Vector2(), 0.25).toFloat32Array()]).toEqual([6, 6]);

  expect([...snapshot]).toEqual([3, 4]);
});

it('computes a right handed basis', () => {
  const right = new Vector3(1, 0, 0);
  const up = new Vector3(0, 2, 0).normalize();

  expect(right.dot(up)).toBe(0);
  expect([...right.cross(up).toFloat32Array()]).toEqual([0, 0, 1]);

  expect(() => new Vector3().normalize()).toThrow('zero vector');
});
