import { safeUrl } from './safe';
import type { Album, Settings } from './types';

// Only the button links have to be set in the admin panel. Albums and support use them until they get a link of their own.
const ok = (u: string | undefined) => (u && safeUrl(u) !== '#' ? safeUrl(u) : '');
const button = (s: Settings, id: string) => ok(s.buttons.find((b) => b.enabled && b.id === id)?.url);
const first = (s: Settings) => s.buttons.filter((b) => b.enabled).map((b) => ok(b.url)).find(Boolean) || '';

/** Albums of every sliding line */
export const allAlbums = (s: Settings): Album[] => [...s.collages.items, ...s.sliders.flatMap((x) => x.items)];

/** Address an album opens ('' while no link is set anywhere) */
export const albumUrl = (s: Settings, a: Album) => ok(a.url) || button(s, 'demo') || first(s);
export const supportUrl = (s: Settings) => ok(s.footer.supportUrl) || button(s, 'buy') || first(s);
