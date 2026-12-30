import type { Album, Btn, Place, Settings } from '../types';
import { esc, uploadBase } from '../safe';
import { tgTarget } from '../tg';
import { albumUrl } from '../links';
import { ALBUM_W, cutName } from '../images';
import { facePosition, focusOf } from '../focus';
import { homeCss } from './css';
import { icon, pic, ring, wordmark, footer, page } from './parts';
import { clientScript } from './client';

const HERO_W = [360, 480], HERO_SIZE = '260px';
const link = (kind: 'go' | 'album', id: string, url: string) => { const t = tgTarget(url); return `href="/${kind}/${encodeURIComponent(id)}"${t ? ` data-tg="${esc(t)}"` : ''} rel="nofollow noopener"`; };
const rich = (t: string) => esc(t).replace(/\*([^*]+)\*/g, '<strong>$1</strong>');
const buttons = (list: Btn[]) => `<nav class="bt" aria-label="Kharidein">${list.map((b) => `<a class="${b.style}" ${link('go', b.id, b.url)}>${icon(b.icon)}<span><b>${esc(b.label)}</b>${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</span></a>`).join('')}</nav>`;

export function renderHome(s: Settings) {
  const btns = s.buttons.filter((b) => b.enabled), main = btns[0], o = s.offer;
  const slides = s.top.photos, n = slides.length;
  const face = (p: string, c: number, t?: number) => facePosition(focusOf(s.focus, p), c, t);

  // First photo big in the lens, next and previous as small lenses beside it. Only the big one is fetched at once; the script gets the rest right after the page has opened.
  const slot = (k: number) => (k === 0 ? ' a' : k === 1 ? ' n' : k === n - 1 ? ' p' : '');
  const stage = n ? `<div class="stg" id="stg" role="group" aria-label="Photos"><svg class="tk" viewBox="0 0 340 340" aria-hidden="true"><circle cx="170" cy="170" r="164" fill="none" stroke="currentColor" stroke-width="7" stroke-dasharray="2.5 14.67"/></svg><svg class="rg" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="145" fill="none" stroke="var(--teal)" stroke-width="7"/>${n > 1 ? '<circle class="pg e" cx="150" cy="150" r="145" fill="none" stroke="var(--lime)" stroke-width="7" stroke-linecap="round"/>' : ''}</svg>${slides.map((p, k) => `<button class="f${slot(k)}" aria-label="Photo ${k + 1} dekhein">${pic(p, { widths: HERO_W, sizes: HERO_SIZE, alt: `${s.brand.name} photo ${k + 1}`, load: k === 0 ? 'now' : 'later', cut: cutName(s, p) })}</button>`).join('')}</div>` : '';
  const price = o.enabled && o.price ? `<div class="pr"><b>${esc(o.price)}</b><div><span>${esc(o.suffix)}</span><span>${esc(o.line)}</span></div></div>` : '';
  const cue = s.top.cue ? `<a class="cue" href="#albums"><span>${esc(s.top.cue)}</span><svg viewBox="0 0 24 30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l7 7 7-7"/><path d="M5 16l7 7 7-7"/></svg></a>` : '';
  const hero = `<header class="hero" id="hero"><div class="w"><div class="top br">${ring(s)}${wordmark(s)}</div><div class="hg">${stage}<div class="of"><h1>${esc(s.top.label)}</h1>${price}</div>${buttons(btns)}</div>${cue}</div></header>`;

  // Sliding line of tall album cards. The photos of a card change by themselves while it is on screen (client.ts).
  const card = (a: Album) => {
    const im = a.images.filter(Boolean);
    return `<a class="c" ${link('album', a.id, albumUrl(s, a))}>${im.length ? `<div class="cp">${im.map((p, k) => `<div class="i${k ? '' : ' on'}">${pic(p, { widths: ALBUM_W, sizes: '296px', alt: k ? '' : a.title, load: k ? 'later' : 'lazy', cut: cutName(s, p, 'p') })}</div>`).join('')}</div>${im.length > 1 ? `<div class="sg" aria-hidden="true">${im.map((_, k) => `<i${k ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}` : ''}${a.badge ? `<span class="bg">${esc(a.badge)}</span>` : ''}<div class="tx"><h3>${esc(a.title)}</h3>${a.text ? `<p>${esc(a.text)}</p>` : ''}<div class="cta">${esc(s.collages.linkLabel)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></div></div></a>`;
  };
  const line = (title: string, all: Album[], anchor = '') => {
    const items = all.filter((a) => a.title || a.images.some(Boolean));
    return items.length ? `<section${anchor}><div class="w">${title ? `<h2>${esc(title)}</h2>` : ''}<div class="rail${items.length === 1 ? ' one' : ''}">${items.map(card).join('')}</div>${items.length > 1 ? '<p class="hint">Side mein slide karein <span aria-hidden="true">→</span></p>' : ''}</div></section>` : '';
  };
  const cards = (s.collages.enabled && line(s.collages.title, s.collages.items, ' id="albums"')) || '<span id="albums"></span>';
  const more = (place: Place) => s.sliders.filter((x) => x.enabled && x.place === place).map((x) => line(x.title, x.items)).join('');
  const about = s.hero.enabled ? `<section><div class="w"><div class="pn"><h2>${esc(s.hero.title)}</h2><p>${rich(s.hero.text)}</p></div></div></section>` : '';
  const serv = s.services.enabled && s.services.items.length ? `<section><div class="w"><h2>${esc(s.services.title)}</h2><div class="sv">${s.services.items.map((x) => `<div><i>${icon(x.icon)}</i><div><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div></div>`).join('')}</div></div></section>` : '';
  const steps = s.steps.enabled && s.steps.items.length ? `<section><div class="w"><h2>${esc(s.steps.title)}</h2><ol class="sp">${s.steps.items.map((x, i) => `<li><i aria-hidden="true">${i + 1}</i><div><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div></li>`).join('')}</ol></div></section>` : '';
  const faqs = s.faq.items.filter((x) => x.q && x.a);
  const faq = s.faq.enabled && faqs.length ? `<section><div class="w"><h2>${esc(s.faq.title)}</h2><div class="fq">${faqs.map((x, i) => `<details${i ? '' : ' open'}><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('')}</div></div></section>` : '';
  const c = s.bottomCta;
  const end = c.enabled ? `<section><div class="w"><div class="end" id="end">${c.photo ? `<div class="im">${pic(c.photo, { widths: [480, 720], sizes: '(max-width:819px) 92vw,540px', pos: face(c.photo, 1.12, 0.42) })}</div>` : ''}<div class="in"><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p>${buttons(btns)}</div></div></div></section>` : '';
  const bar = s.sticky && main ? `<div class="sb" id="sb">${o.enabled && o.price ? `<p><b>${esc(o.price)}</b>se shuru</p>` : ''}<a class="${main.style}" ${link('go', main.id, main.url)}>${esc(main.label)}</a></div>` : '';

  const first = slides[0] && uploadBase(slides[0]) ? cutName(s, slides[0]) : '';
  const head = first ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${HERO_W.map((w) => `/img/${w}/${first}.avif ${w}w`).join(', ')}" imagesizes="${HERO_SIZE}" fetchpriority="high">` : '';
  return page({ s, title: s.brand.pageTitle, desc: s.brand.metaDescription, path: '/', css: homeCss(s), head, cls: bar ? 's' : '', body: `${hero}<main>${cards}${more('top')}${about}${serv}${more('mid')}${steps}${faq}${more('end')}${end}</main>${footer(s)}${bar}<script>${clientScript(s)}</script>` });
}
