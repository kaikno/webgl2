import { expect, it } from 'vitest';

import { Transform } from '../transform.js';

it('scales before rotating about X, Y, Z and translates last', () => {
  const transform = new Transform()
    .move([1, 2, 3])
    .scale([2, 3, 4])
    .rotate([Math.PI / 2, Math.PI / 2, 0]);

  const expected = [0, 0, -2, 0, 3, 0, 0, 0, 0, -4, 0, 0, 1, 2, 3, 1];
  for (const [i, value] of transform.write().entries()) {
    expect(value).toBeCloseTo(expected[i]);
  }

  expect(transform.reset().write()).toEqual(new Transform().write());
});
