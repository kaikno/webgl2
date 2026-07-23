import { expect, it } from 'vitest';

import { OrthographicCamera, PerspectiveCamera } from '../camera.js';

const projectionSettings = { fov: Math.PI / 2, aspect: 2, near: 1, far: 10 };

it('maps the perspective near and far planes to clip limits', () => {
  const camera = new PerspectiveCamera(projectionSettings);
  const matrix = new Float32Array(16);

  camera.writeProjectionMatrix(matrix);

  expect(matrix[0]).toBeCloseTo(0.5);
  expect(matrix[11]).toBe(-1);
  expect(-matrix[10] + matrix[14]).toBeCloseTo(-1);
  expect((-10 * matrix[10] + matrix[14]) / 10).toBeCloseTo(1);

  expect(() => camera.configureProjection({ ...projectionSettings, near: 0 })).toThrow('frustum');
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
  const matrix = new Float32Array(16);

  camera.lookAt({ eye: [3, 0, 0] }).writeViewMatrix(matrix);
  expect(matrix[14]).toBe(-3);
  expect(matrix[2]).toBe(1);

  camera.writeProjectionMatrix(matrix);
  expect(matrix[0]).toBe(0.5);
  expect(matrix[12]).toBe(-1);

  expect(() => camera.lookAt({ eye: [0, 0, 0] })).toThrow();
});
