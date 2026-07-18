import { expect, it } from 'vitest';

import { Vector2, Vector3 } from '../vector.js';

it('performs arithmetic in place and copies on write', () => {
  const point = new Vector2(3, 4);
  const snapshot = point.write();

  expect(point.length()).toBe(5);
  expect(point.distance(new Vector2())).toBe(5);

  expect(point.subtract(new Vector2(1, 2)).add(new Vector2(2, 2)).scale(2)).toBe(point);
  expect([...point.interpolate(new Vector2(), 0.25).write()]).toEqual([6, 6]);

  expect([...snapshot]).toEqual([3, 4]);
});

it('computes a right handed basis', () => {
  const right = new Vector3(1, 0, 0);
  const up = new Vector3(0, 2, 0).normalize();

  expect(right.dot(up)).toBe(0);
  expect([...right.cross(up).write()]).toEqual([0, 0, 1]);

  expect(() => new Vector3().normalize()).toThrow('zero vector');
});
