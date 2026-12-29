import path from 'node:path';
import zlib from 'node:zlib';
import { WWW_DIR, atomicWrite } from '../paths';
import { getSettings, settingsVersion } from '../settings';
import { single } from '../single';
import { renderHome } from './home';
import { renderPolicy } from './legal';
import { POLICIES } from './policies';
import { warmImages } from '../images';

const st = single('pages', () => ({ v: 0, html: new Map<string, string>() }));

function build() {
  const s = getSettings(), html = new Map<string, string>([['index', renderHome(s)]]);
  for (const p of POLICIES) html.set(p.path, renderPolicy(s, p));
  st.html = html; st.v = settingsVersion();
}
/** Ready HTML of a public page ("index" or a policy path) */
export function getPage(name: string): string | undefined {
  if (st.v !== settingsVersion()) build();
  return st.html.get(name);
}
// Writes every public page (and a ready-compressed copy) to data/www. nginx serves these files itself,
// so the page opens at full speed under any traffic, and even while this app is restarting.
export function publish() {
  build();
  for (const [name, html] of st.html) {
    try {
      atomicWrite(path.join(WWW_DIR, name + '.html.gz'), zlib.gzipSync(html, { level: 9 }), undefined, false);
      atomicWrite(path.join(WWW_DIR, name + '.html'), html, undefined, false);
    } catch (e) { console.error('publish failed', name, (e as Error).message); }
  }
  void warmImages(getSettings());
}
