import { qrMatrix } from '../src/lib/qr';
import jsQR from 'jsqr';

// Render the raw module matrix (with quiet zone) to RGBA pixels and decode.
function matrixToImageData(m: boolean[][]) {
  const quiet = 4;
  const scale = 8;
  const size = m.length;
  const total = (size + quiet * 2) * scale;
  const data = new Uint8ClampedArray(total * total * 4);
  for (let y = 0; y < total; y++) {
    for (let x = 0; x < total; x++) {
      const mr = Math.floor(y / scale) - quiet;
      const mc = Math.floor(x / scale) - quiet;
      const dark = mr >= 0 && mr < size && mc >= 0 && mc < size && m[mr][mc];
      const v = dark ? 0 : 255;
      const i = (y * total + x) * 4;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  return { data, width: total, height: total };
}

const cases = [
  'https://example.com/#/b/test',
  'https://locallift.app/#/b/sri-lakshmi-tiffins-ab12x?utm=demo',
  'a',
  'https://example.com/' + 'x'.repeat(200),
];

let pass = 0;
for (const text of cases) {
  const m = await qrMatrix(text);
  const img = matrixToImageData(m);
  const res = jsQR(img.data, img.width, img.height);
  const ok = res?.data === text;
  console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(text.slice(0, 45)), '->', JSON.stringify(res?.data?.slice(0, 45) ?? null));
  if (ok) pass++;
}
console.log(`${pass}/${cases.length} passed`);
if (pass !== cases.length) process.exit(1);
