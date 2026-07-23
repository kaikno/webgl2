import { expect, it } from 'vitest';

import { Renderer } from '../../src/index.js';
import { gallery } from '../gallery.js';
import { Stage } from '../stage.js';

const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl2');

if (!gl) {
  throw new Error('Gallery tests require WebGL2');
}

const renderer = new Renderer(gl).resize({ width: 160, height: 100 });
const stage = new Stage(renderer);

for (const example of gallery) {
  it(`draws ${example.id}`, () => {
    const drawExample = example.create(stage);

    for (const time of [0, 1.5]) {
      renderer.clear();
      drawExample({ time, pointer: [0.4, 0.6], width: 160, height: 100 });

      const pixels = new Uint8Array(160 * 100 * 4);
      gl.readPixels(0, 0, 160, 100, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      expect(gl.getError()).toBe(gl.NO_ERROR);

      const redChannel = pixels.filter((_, i) => i % 4 === 0);
      expect(Math.max(...redChannel) - Math.min(...redChannel)).toBeGreaterThan(20);
    }

    stage.dispose();
  });
}
