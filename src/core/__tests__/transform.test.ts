import { expect, it } from 'vitest';

import { Transform } from '../transform.js';

it('scales before rotating about X, Y, Z and translates last', () => {
  const transform = new Transform()
    .moveTo([1, 2, 3])
    .scaleTo([2, 3, 4])
    .rotateTo([Math.PI / 2, Math.PI / 2, 0]);

  const expected = [0, 0, -2, 0, 3, 0, 0, 0, 0, -4, 0, 0, 1, 2, 3, 1];
  for (const [i, value] of transform.writeModelMatrix().entries()) {
    expect(value).toBeCloseTo(expected[i]);
  }

  expect(transform.reset().writeModelMatrix()).toEqual(new Transform().writeModelMatrix());
});

it('replaces absolute transform values on repeated calls and reuses the destination', () => {
  const transform = new Transform().moveTo([9, 8, 7]).rotateTo([0, 0, Math.PI]).scaleTo([2, 2, 2]);

  transform.moveTo([1, 2, 3]).rotateTo([0, 0, 0]).scaleTo([3, 4, 5]);

  const destination = new Float32Array(16);
  expect(transform.writeModelMatrix(destination)).toBe(destination);

  const expected = [3, 0, 0, 0, 0, 4, 0, 0, 0, 0, 5, 0, 1, 2, 3, 1];
  for (const [index, value] of destination.entries()) {
    expect(value).toBeCloseTo(expected[index]);
  }
});
