import type { Settings } from '../types';
import { esc, safeUrl, uploadBase, imgUrl } from '../safe';
import { ICONS } from '../icon-data';
import { cutName } from '../images';
import { POLICIES } from './policies';

export const icon = (name: string) => { const i = ICONS[name]; return i ? `<svg viewBox="${i.vb}" fill="currentColor" aria-hidden="true"><path d="${i.d}"/></svg>` : ''; };

interface PicOpts { widths: number[]; sizes: string; alt?: string; load?: 'now' | 'soon' | 'lazy' | 'later'; cut?: string; pos?: string }
// Photo with a small AVIF copy (and WebP for older phones). "later" = only fetched by the script after the page has opened.
export function pic(src: string, o: PicOpts): string {
  const whole = uploadBase(src), base = o.cut || (whole && whole + '-w'), alt = esc(o.alt || '');
  const how = { now: ' fetchpriority="high"', soon: ' fetchpriority="low"', lazy: ' loading="lazy"', later: '' }[o.load || 'lazy'];
  if (!base) { const u = esc(safeUrl(src)); return u === '#' ? '' : `<img src="${u}" alt="${alt}" decoding="async" loading="${o.load === 'now' ? 'eager' : 'lazy'}">`; }
  const set = (ext: string) => o.widths.map((w) => `${imgUrl(w, base, ext)} ${w}w`).join(', ');
  const d = o.load === 'later' ? 'data-' : '';
  const fallback = imgUrl(o.widths[o.widths.length - 1], base, 'webp');
  return `<picture><source type="image/avif" ${d}srcset="${set('avif')}" sizes="${o.sizes}"><img ${d}src="${fallback}" ${d}srcset="${set('webp')}" sizes="${o.sizes}" alt="${alt}" decoding="async"${o.pos ? ` style="object-position:${o.pos}"` : ''}${how}></picture>`;
}

// Round logo: the letter A with a camera lens. A logo photo or another letter from the admin panel replaces it.
const MARK = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="var(--iv)"/><path d="M23 78L50 22L77 78" fill="none" stroke="var(--dark)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="65" r="12.5" fill="var(--teal)"/><circle cx="50" cy="65" r="6" fill="var(--lime)"/></svg>';
export function ring(s: Settings) {
  const b = s.brand;
  return `<span class="ring" aria-hidden="true">${b.logo ? pic(b.logo, { widths: [240], sizes: '42px', load: 'soon', cut: cutName(s, b.logo) }) : b.monogram === 'A' ? MARK : `<b>${esc(b.monogram || b.name.slice(0, 1))}</b>`}</span>`;
}
export const wordmark = (s: Settings) => `<span class="nm">${esc(s.brand.wordmark || s.brand.name)}${s.brand.tagline ? `<small>${esc(s.brand.tagline)}</small>` : ''}</span>`;

export function footer(s: Settings, current = '') {
  const f = s.footer;
  const contact = [f.legalName && esc(f.legalName), f.address && esc(f.address), f.email && `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>`, f.phone && `<a href="tel:${esc(f.phone.replace(/[^+\d]/g, ''))}">${esc(f.phone)}</a>`].filter(Boolean).join('<br>');
  return `<footer><div class="w">${wordmark(s)}<nav class="lk" aria-label="Policies">${POLICIES.map((p) => `<a href="/${p.path}"${p.path === current ? ' aria-current="page"' : ''}>${esc(p.title)}</a>`).join('')}</nav>${contact ? `<p class="ct">${contact}</p>` : ''}<p>© ${new Date().getFullYear()} ${esc(s.brand.name)}. All Rights Reserved.</p>${f.disclaimer ? `<p class="m">${esc(f.disclaimer)}</p>` : ''}</div></footer>`;
}

const SITE = (process.env.SITE_URL || 'https://alkaphotostudio.shop').replace(/\/$/, '');
export { SITE };
export function page(o: { s: Settings; title: string; desc: string; path: string; css: string; head?: string; body: string; cls?: string }) {
  const og = o.s.brand.logo || o.s.top.photos[0] || '', b = uploadBase(og);
  const ogUrl = b ? `${SITE}/img/720/${b}-w.webp` : safeUrl(og) !== '#' ? safeUrl(og) : '';
  return `<!DOCTYPE html><html lang="hi-Latn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}"><meta name="theme-color" content="${o.s.theme.dark}"><meta name="format-detection" content="telephone=no"><link rel="canonical" href="${SITE}${o.path}"><link rel="preload" href="/f/outfit-1.woff2" as="font" type="font/woff2" crossorigin>${o.head || ''}<style>${o.css}</style><link rel="icon" href="/icon-192.png" type="image/png"><link rel="apple-touch-icon" href="/icon-192.png"><link rel="manifest" href="/manifest.webmanifest"><meta property="og:type" content="website"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:url" content="${SITE}${o.path}">${ogUrl ? `<meta property="og:image" content="${esc(ogUrl)}">` : ''}</head><body${o.cls ? ` class="${o.cls}"` : ''}>${o.body}</body></html>`;
}
