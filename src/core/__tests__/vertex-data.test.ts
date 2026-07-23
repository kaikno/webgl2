import { expect, it } from 'vitest';

import type { Attribute } from '../vertex-data.js';
import { getDrawCount } from '../vertex-data.js';

const position: Attribute = { size: 3, data: new Float32Array(9) };

it('rejects mismatched attributes and invalid indices', () => {
  expect(() => getDrawCount({ attributes: {} })).toThrow('attribute');

  expect(() =>
    getDrawCount({ attributes: { position, uv: { size: 2, data: new Float32Array(4) } } }),
  ).toThrow('uv');

  expect(() => getDrawCount({ attributes: { position }, indices: new Uint16Array([3]) })).toThrow(
    'index',
  );
});
