// Gzip budget gate (spec 12.1): initial JS <= 150 KB, CSS <= 15 KB. Run after `npm run build`.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const dir = 'dist/assets';
const kb = (n) => n / 1024;
let js = 0;
let css = 0;
for (const f of readdirSync(dir)) {
  const gz = gzipSync(readFileSync(join(dir, f))).length;
  if (f.endsWith('.js')) {
    if (f.startsWith('index-')) js += gz;
    console.log(`${f}: ${kb(gz).toFixed(1)} KB gzip`);
  }
  if (f.endsWith('.css')) css += gz;
}
console.log(
  `initial JS ${kb(js).toFixed(1)} KB (budget 150), CSS ${kb(css).toFixed(1)} KB (budget 15)`,
);
if (kb(js) > 150 || kb(css) > 15) {
  console.error('Over budget');
  process.exit(1);
}
