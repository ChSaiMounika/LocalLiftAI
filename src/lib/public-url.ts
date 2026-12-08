/** Base URL encoded into QR codes and shared profile links. */

export function publicOrigin(): string {
  const configured = String(import.meta.env.VITE_PUBLIC_APP_URL ?? '')
    .trim()
    .replace(/\/$/, '');
  if (configured) return configured;
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

export function isLoopbackUrl(url: string): boolean {
  return /:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(url);
}

export function profileUrl(id: string): string {
  const idPart = encodeURIComponent(id);
  return `${publicOrigin()}/?b=${idPart}#/b/${idPart}`;
}

/** Query + hash so a phone scan still opens the profile if a scanner drops the hash. */
export function qrProfileUrl(id: string): string {
  const idPart = encodeURIComponent(id);
  return `${publicOrigin()}/?qr=${idPart}#/qr/${idPart}`;
}
