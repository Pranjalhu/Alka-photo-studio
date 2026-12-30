export type ButtonStyle = 'lime' | 'teal' | 'light';
export interface Btn { id: string; enabled: boolean; label: string; sub: string; url: string; icon: string; style: ButtonStyle }
export interface Album { id: string; title: string; badge: string; text: string; url: string; images: string[] }
/** One more sliding line of albums, besides the first one (collages) */
export type Place = 'top' | 'mid' | 'end';
export interface Slider { id: string; enabled: boolean; title: string; place: Place; items: Album[] }
export interface Item { icon: string; title: string; text: string }
export interface Step { title: string; text: string }
export interface Faq { q: string; a: string }
/** Face position in a photo, see focus.ts */
export interface Focus { x: number; y: number; z: number; r: number }
export interface Settings {
  theme: { lime: string; teal: string; dark: string; light: string };
  brand: { name: string; wordmark: string; tagline: string; monogram: string; logo: string; pageTitle: string; metaDescription: string };
  offer: { enabled: boolean; price: string; suffix: string; line: string };
  top: { photos: string[]; label: string; cue: string };
  focus: Record<string, Focus>;
  buttons: Btn[];
  sticky: boolean;
  collages: { enabled: boolean; title: string; linkLabel: string; items: Album[] };
  sliders: Slider[];
  hero: { enabled: boolean; title: string; text: string };
  services: { enabled: boolean; title: string; items: Item[] };
  steps: { enabled: boolean; title: string; items: Step[] };
  faq: { enabled: boolean; title: string; items: Faq[] };
  bottomCta: { enabled: boolean; title: string; text: string; photo: string };
  pricing: { min: string; max: string };
  footer: { legalName: string; address: string; phone: string; email: string; supportUrl: string; grievanceName: string; grievanceContact: string; supportHours: string; disclaimer: string };
  tracking: { pixelId: string; ref: boolean };
}
export interface DayStats { views: number; unique: number; clicks: Record<string, number> }
export interface Bucket { t: number; v: number; c: Record<string, number>; p: number }
export interface LiveSnapshot { now: number; live: number; active5: number; buckets: Bucket[]; recent: { id: string; t: number }[] }
