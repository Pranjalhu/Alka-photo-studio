// Validation helpers shared by the page, redirects and the admin API.
const SAFE_URL = /^(https?:\/\/|tel:|mailto:|sms:|whatsapp:|tg:|\/(?!\/))/i;
export const safeUrl = (u: unknown): string => {
  const s = String(u ?? '').trim();
  return SAFE_URL.test(s) && !/[\u0000-\u001f]/.test(s) ? s : '#';
};
export const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const UP = /^\/uploads\/([a-z0-9]+)\.(?:webp|jpg|png)$/;
/** "/uploads/abc.webp" -> "abc" (empty for outside links) */
export const uploadBase = (u: string) => (safeUrl(u).match(UP) || [])[1] || '';
/** Address of a small copy. Copies above 720 px have an "x" at the end, under 720, so the server rules in nginx.conf already cover them */
export const imgUrl = (w: number, base: string, ext: string) => (w > 720 ? `/img/720/${base}x.${ext}` : `/img/${w}/${base}.${ext}`);
export const IMG_WIDTHS = [240, 360, 480, 720] as const;
