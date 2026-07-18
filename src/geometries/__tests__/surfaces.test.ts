import { expect, it } from 'vitest';

import { count } from '../../core/vertex-data.js';
import { box } from '../box.js';
import { plane } from '../plane.js';
import { sphere } from '../sphere.js';
import { fullscreen, triangle } from '../triangle.js';

it('generates consistent vertex and index counts', () => {
  expect(count(triangle())).toBe(3);
  expect(count(fullscreen())).toBe(3);
  expect(count(plane({ columns: 4, rows: 2 }))).toBe(48);
  expect(count(sphere({ columns: 8, rows: 4 }))).toBe(192);
  expect(count(box())).toBe(36);

  expect(plane({ columns: 255, rows: 255 }).indices).toBeInstanceOf(Uint32Array);
});

it('uses separate face normals and scales box axes independently', () => {
  const { position, normal } = box({ width: 2, height: 4, depth: 6 }).attributes;

  expect(normal.data.length).toBe(72);
  for (const [i, value] of position.data.entries()) {
    expect(Math.abs(value)).toBe((i % 3) + 1);
  }
});

it('rejects invalid subdivisions and dimensions', () => {
  expect(() => plane({ columns: 0.5 })).toThrow();
  expect(() => sphere({ rows: 1 })).toThrow();
  expect(() => box({ height: -1 })).toThrow();
});
