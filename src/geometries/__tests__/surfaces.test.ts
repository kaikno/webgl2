import { expect, it } from 'vitest';

import { getDrawCount } from '../../core/vertex-data.js';
import { createBox } from '../box.js';
import { createPlane } from '../plane.js';
import { createSphere } from '../sphere.js';
import { createFullscreenTriangle, createTriangle } from '../triangle.js';

it('generates consistent vertex and index counts', () => {
  expect(getDrawCount(createTriangle())).toBe(3);
  expect(getDrawCount(createFullscreenTriangle())).toBe(3);
  expect(getDrawCount(createPlane({ columns: 4, rows: 2 }))).toBe(48);
  expect(getDrawCount(createSphere({ columns: 8, rows: 4 }))).toBe(192);
  expect(getDrawCount(createBox())).toBe(36);

  expect(createPlane({ columns: 255, rows: 255 }).indices).toBeInstanceOf(Uint32Array);
});

it('uses separate face normals and scales box axes independently', () => {
  const { position, normal } = createBox({ width: 2, height: 4, depth: 6 }).attributes;

  expect(normal.data.length).toBe(72);
  for (const [i, value] of position.data.entries()) {
    expect(Math.abs(value)).toBe((i % 3) + 1);
  }
});

it('rejects invalid subdivisions and dimensions', () => {
  expect(() => createPlane({ columns: 0.5 })).toThrow();
  expect(() => createSphere({ rows: 1 })).toThrow();
  expect(() => createBox({ height: -1 })).toThrow();
});
