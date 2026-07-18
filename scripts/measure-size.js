import { gzipSync } from 'node:zlib';

import { build } from 'esbuild';

async function calculateBundleSize(exports, budget) {
  const result = await build({
    stdin: {
      contents: `export ${exports} from './src/index.ts'`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: 'esm',
    minify: true,
    write: false,
  });

  const bytes = gzipSync(result.outputFiles[0].contents).length;
  console.log(`${exports} — ${bytes} bytes gzipped (target ${budget})`);

  if (bytes > budget) {
    process.exitCode = 1;
  }
}

await calculateBundleSize('{Renderer, Mesh, Program, Geometry}', 8192);
await calculateBundleSize('*', 20480);
