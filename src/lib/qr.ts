import QRCode from 'qrcode';

export interface QrDataUrlResult {
  dataUrl: string;
  width: number;
  height: number;
}

export async function qrToDataUrl(text: string, opts?: { width?: number; margin?: number }): Promise<QrDataUrlResult> {
  const width = opts?.width ?? 512;
  const margin = opts?.margin ?? 3;
  const dataUrl = await QRCode.toDataURL(text, {
    width,
    margin,
    color: { dark: '#111a2a', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  });
  return { dataUrl, width, height: width };
}

export async function qrToCanvas(text: string, opts?: { width?: number; margin?: number }): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  const width = opts?.width ?? 512;
  await QRCode.toCanvas(canvas, text, {
    width,
    margin: opts?.margin ?? 3,
    color: { dark: '#111a2a', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  });
  return canvas;
}

// Renders into an existing <canvas> element (for React refs).
export async function drawQrToCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  opts?: { width?: number; margin?: number }
): Promise<void> {
  await QRCode.toCanvas(canvas, text, {
    width: opts?.width ?? 220,
    margin: opts?.margin ?? 2,
    color: { dark: '#111a2a', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  });
}

// Raw module matrix — used to embed the QR as pixels inside generated PDFs.
export async function qrMatrix(text: string): Promise<boolean[][]> {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const out: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      row.push(qr.modules.get(r, c) === 1);
    }
    out.push(row);
  }
  return out;
}

export async function qrRawRgb(text: string, quiet: number, pixelScale: number): Promise<{ rgb: Uint8Array; width: number; height: number }> {
  const modules = await qrMatrix(text);
  const size = modules.length;
  const total = (size + quiet * 2) * pixelScale;
  const rgb = new Uint8Array(total * total * 3);
  rgb.fill(255);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!modules[r][c]) continue;
      for (let py = 0; py < pixelScale; py++) {
        const y = (r + quiet) * pixelScale + py;
        for (let px = 0; px < pixelScale; px++) {
          const x = (c + quiet) * pixelScale + px;
          const i = (y * total + x) * 3;
          rgb[i] = 0x11;
          rgb[i + 1] = 0x1a;
          rgb[i + 2] = 0x2a;
        }
      }
    }
  }
  return { rgb, width: total, height: total };
}
