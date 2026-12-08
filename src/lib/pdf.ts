// Minimal, dependency-free PDF writer: produces a real multi-page PDF
// (Helvetica core fonts) with text, filled rectangles and images.
// Images: JPEG bytes (DCTDecode) or raw RGB buffers.

const PAGE_W = 595.28; // A4 points
const PAGE_H = 841.89;

function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

// WinAnsi-safe: replace chars outside Latin-1 to keep the PDF valid.
function latin(s: string): string {
  let out = '';
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 63;
    out += code <= 0xff ? ch : '?';
  }
  return out;
}

export interface PdfJpegImage {
  kind: 'jpeg';
  data: Uint8Array; // JPEG bytes (DCTDecode)
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PdfRgbImage {
  kind: 'rgb';
  rgb: Uint8Array;
  pixelWidth: number;
  pixelHeight: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type PdfImage = PdfJpegImage | PdfRgbImage;

export interface PdfLine {
  text: string;
  x: number;
  y: number;
  size: number;
  bold?: boolean;
  color?: [number, number, number];
}

export interface PdfRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: [number, number, number];
}

export interface PdfPage {
  rects: PdfRect[];
  images: PdfImage[];
  lines: PdfLine[];
}

// Parse JPEG dimensions from SOF0/SOF1/SOF2 markers.
export function jpegDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = bytes[i + 1];
    const len = (bytes[i + 2] << 8) | bytes[i + 3];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = (bytes[i + 5] << 8) | bytes[i + 6];
      const width = (bytes[i + 7] << 8) | bytes[i + 8];
      return { width, height };
    }
    i += 2 + len;
  }
  return null;
}

export class PdfBuilder {
  pages: PdfPage[] = [];

  addPage(): PdfPage {
    const p: PdfPage = { rects: [], images: [], lines: [] };
    this.pages.push(p);
    return p;
  }

  wrapText(text: string, size: number, maxWidth: number, bold = false): string[] {
    const charW = (bold ? 0.56 : 0.52) * size;
    const maxChars = Math.max(8, Math.floor(maxWidth / charW));
    const words = text.split(/\s+/);
    const out: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length <= maxChars) {
        cur = cur ? `${cur} ${w}` : w;
      } else {
        if (cur) out.push(cur);
        cur = w;
      }
    }
    if (cur) out.push(cur);
    return out;
  }

  build(): Uint8Array {
    interface ImageRecord {
      objNum: number;
      dict: string;
      binary: Uint8Array | null;
    }
    const objects: (string | null)[] = [];
    const images: ImageRecord[] = [];
    const setPage = (num: number, body: string) => {
      objects[num] = body;
    };

    let nextObj = 3;
    const fontRegular = nextObj++;
    const fontBold = nextObj++;

    const pageObjNums: number[] = [];
    for (const page of this.pages) {
      const ops: string[] = [];
      for (const r of page.rects) {
        ops.push(
          `${r.fill[0]} ${r.fill[1]} ${r.fill[2]} rg`,
          `${r.x.toFixed(2)} ${r.y.toFixed(2)} ${r.w.toFixed(2)} ${r.h.toFixed(2)} re f`
        );
      }
      const pageImageRefs: { name: string; obj: number }[] = [];
      for (const img of page.images) {
        const objNum = nextObj++;
        if (img.kind === 'jpeg') {
          const dims = jpegDimensions(img.data);
          const w = dims?.width ?? 1;
          const h = dims?.height ?? 1;
          images.push({
            objNum,
            dict: `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.data.length} >>\nstream\n`,
            binary: img.data,
          });
        } else {
          const len = img.pixelWidth * img.pixelHeight * 3;
          images.push({
            objNum,
            dict: `<< /Type /XObject /Subtype /Image /Width ${img.pixelWidth} /Height ${img.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Length ${len} >>\nstream\n`,
            binary: img.rgb,
          });
        }
        pageImageRefs.push({ name: `/Im${pageImageRefs.length}`, obj: objNum });
      }
      page.images.forEach((img, i) => {
        ops.push(
          `q ${img.w.toFixed(2)} 0 0 ${img.h.toFixed(2)} ${img.x.toFixed(2)} ${img.y.toFixed(2)} cm /Im${i} Do Q`
        );
      });
      for (const l of page.lines) {
        const [r, g, b] = l.color ?? [0.11, 0.16, 0.25];
        ops.push(
          'BT',
          `/${l.bold ? 'F2' : 'F1'} ${l.size} Tf`,
          `${r} ${g} ${b} rg`,
          `${l.x.toFixed(2)} ${l.y.toFixed(2)} Td`,
          `(${esc(latin(l.text))}) Tj`,
          'ET'
        );
      }
      const stream = ops.join('\n');
      const contentObj = nextObj++;
      const pageObj = nextObj++;
      pageObjNums.push(pageObj);

      const xobjs = pageImageRefs.map((r) => `${r.name} ${r.obj} 0 R`).join(' ');
      setPage(
        pageObj,
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >>${xobjs ? ` /XObject << ${xobjs} >>` : ''} >> /Contents ${contentObj} 0 R >>`
      );
      objects[contentObj] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    }

    objects[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
    objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;
    objects[fontRegular] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`;
    objects[fontBold] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`;

    for (const img of images) objects[img.objNum] = img.dict;

    // Serialize
    const encoder = new TextEncoder();
    const chunks: Uint8Array[] = [];
    let pos = 0;
    const push = (s: string) => {
      const b = encoder.encode(s);
      chunks.push(b);
      pos += b.length;
    };
    const pushBinary = (b: Uint8Array) => {
      chunks.push(b);
      pos += b.length;
    };

    push('%PDF-1.4\n%\u00FF\u00FF\u00FF\u00FF\n');
    const offsets: number[] = [];
    const maxNum = objects.length;
    for (let num = 1; num < maxNum; num++) {
      const body = objects[num];
      if (body === undefined || body === null) continue;
      offsets[num] = pos;
      push(`${num} 0 obj\n`);
      const img = images.find((x) => x.objNum === num);
      if (img) {
        push(body);
        if (img.binary) pushBinary(img.binary);
        push('\nendstream\nendobj\n');
      } else {
        push(body);
        push('\nendobj\n');
      }
    }

    const xrefPos = pos;
    let xref = `xref\n0 ${maxNum}\n0000000000 65535 f \n`;
    for (let num = 1; num < maxNum; num++) {
      xref += `${String(offsets[num] ?? 0).padStart(10, '0')} 00000 n \n`;
    }
    push(xref);
    push(`trailer\n<< /Size ${maxNum} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

    const totalLen = pos;
    const out = new Uint8Array(totalLen);
    let cursor = 0;
    for (const c of chunks) {
      out.set(c, cursor);
      cursor += c.length;
    }
    return out;
  }
}

export function downloadBytes(bytes: Uint8Array, filename: string, mime = 'application/pdf'): void {
  // Copy into a plain ArrayBuffer-backed view to satisfy older Blob typings.
  const buf = new ArrayBuffer(bytes.length);
  new Uint8Array(buf).set(bytes);
  const blob = new Blob([buf], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
