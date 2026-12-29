import type { Settings } from '../types';
import { esc } from '../safe';
import { supportUrl } from '../links';
import { tgTarget } from '../tg';
import { legalCss } from './css';
import { POLICIES, UPDATED, type Policy } from './policies';
import { footer, page, ring, wordmark, SITE } from './parts';

const li = (k: string, v: string) => `<li><b>${k}:</b> ${v}</li>`;
function support(s: Settings) {
  const u = supportUrl(s);
  if (!u) return '';
  const bot = tgTarget(u).split('|')[0];
  return `<a href="${esc(u)}" rel="nofollow noopener">${bot ? '@' + esc(bot) : esc(u)}</a>`;
}
const mail = (s: Settings) => (s.footer.email ? `<a href="mailto:${esc(s.footer.email)}">${esc(s.footer.email)}</a>` : '');

// Only what the admin has filled in is shown, never a placeholder
function contact(s: Settings) {
  const f = s.footer;
  return '<ul>' + li('Business name', esc(s.brand.name)) + (f.legalName ? li('Legal name', esc(f.legalName)) : '') + (f.address ? li('Address', esc(f.address)) : '')
    + (f.email ? li('Email', mail(s)) : '') + (f.phone ? li('Phone', `<a href="tel:${esc(f.phone.replace(/[^+\d]/g, ''))}">${esc(f.phone)}</a>`) : '')
    + (support(s) ? li('Telegram support', support(s)) : '') + li('Website', `<a href="/">${esc(SITE.replace(/^https?:\/\//, ''))}</a>`) + '</ul>';
}
function grievance(s: Settings) {
  const f = s.footer;
  return '<ul>' + (f.grievanceName ? li('Name', esc(f.grievanceName)) : '') + li('Designation', `Grievance Officer, ${esc(s.brand.name)}`)
    + (f.grievanceContact ? li('Contact', esc(f.grievanceContact)) : f.email ? li('Email', mail(s)) : support(s) ? li('Telegram', support(s)) : '') + '</ul>';
}

export function renderPolicy(s: Settings, p: Policy) {
  const map: Record<string, string> = {
    NAME: esc(s.brand.name), CONTACT: contact(s), GRIEVANCE: grievance(s), MIN: esc(s.pricing.min), MAX: esc(s.pricing.max),
    HOURS: esc(s.footer.supportHours), DISCLAIMER: esc(s.footer.disclaimer),
  };
  const fill = (t: string) => t.replace(/\{\{(\w+)\}\}/g, (_, k: string) => map[k] ?? '');
  const body = `<header class="lh"><div class="w"><a class="br" href="/" aria-label="Home">${ring(s)}${wordmark(s)}</a></div></header><main class="lg"><h1>${esc(p.title)}</h1><p class="up">Last updated: ${UPDATED}</p><div class="sm"><b>Saaf shabdon mein:</b> ${fill(p.summary)}</div>${fill(p.html)}<a class="bk" href="/">Home par wapas jaayein</a></main>${footer(s, p.path)}`;
  return page({ s, title: `${p.title} | ${s.brand.name}`, desc: p.desc.replace('{{NAME}}', s.brand.name), path: '/' + p.path, css: legalCss(s), body });
}
export const findPolicy = (path: string) => POLICIES.find((p) => p.path === path);
