import { expect, it } from 'vitest';

import { OrthographicCamera, PerspectiveCamera } from '../camera.js';

const lens = { fov: Math.PI / 2, aspect: 2, near: 1, far: 10 };

it('maps the perspective near and far planes to clip limits', () => {
  const camera = new PerspectiveCamera(lens);
  const m = new Float32Array(16);

  camera.projection(m);

  expect(m[0]).toBeCloseTo(0.5);
  expect(m[11]).toBe(-1);
  expect(-m[10] + m[14]).toBeCloseTo(-1);
  expect((-10 * m[10] + m[14]) / 10).toBeCloseTo(1);

  expect(() => camera.configure({ ...lens, near: 0 })).toThrow('frustum');
});

it('centers a view and respects asymmetric bounds', () => {
  const camera = new OrthographicCamera({
    left: 0,
    right: 4,
    bottom: -1,
    top: 1,
    near: 0,
    far: 10,
  });
  const m = new Float32Array(16);

  camera.look({ eye: [3, 0, 0] }).view(m);
  expect(m[14]).toBe(-3);
  expect(m[2]).toBe(1);

  camera.projection(m);
  expect(m[0]).toBe(0.5);
  expect(m[12]).toBe(-1);

  expect(() => camera.look({ eye: [0, 0, 0] })).toThrow();
});
