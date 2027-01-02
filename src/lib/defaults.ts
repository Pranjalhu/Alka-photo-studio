import type { Settings } from './types';

const P = (n: string) => `/uploads/aps${n}.webp`;

// Starting content. Everything here can be changed from the admin panel.
export const DEFAULTS: Settings = {
  theme: { lime: '#e8f06a', teal: '#1f6f68', dark: '#0a3a3a', light: '#f3f6ec' },
  brand: {
    name: 'Alka Photo Studio', wordmark: 'Alka', tagline: 'Photo Studio', monogram: 'A', logo: '',
    pageTitle: 'Alka Photo Studio | Photo & Video Albums',
    metaDescription: 'Photos aur short clips ke albums, apni reels edit karne ke liye. Telegram par kharidein, lifetime access.',
  },
  offer: { enabled: true, price: '₹11', suffix: 'se plans shuru', line: 'Ek baar payment, lifetime access' },
  top: { photos: [P('green1'), P('black1'), P('mustard1'), P('hills1')], label: 'Photo & Video Albums', cue: 'Albums neeche hain' },
  // Face positions of the starting photos. New uploads get theirs automatically (face.ts).
  focus: {
    apsblack1: { x: 0.492, y: 0.233, z: 0.159, r: 0.743 }, apsblack2: { x: 0.487, y: 0.367, z: 0.267, r: 0.893 }, apsgreen1: { x: 0.471, y: 0.266, z: 0.24, r: 0.736 }, apsgreen2: { x: 0.463, y: 0.388, z: 0.384, r: 0.917 },
    apshills1: { x: 0.394, y: 0.45, z: 0.5, r: 0.94 }, apsmustard1: { x: 0.44, y: 0.265, z: 0.283, r: 1.138 }, apsportrait1: { x: 0.559, y: 0.54, z: 0.5, r: 1.037 },
  },
  buttons: [
    { id: 'buy', enabled: true, label: 'Join Now', sub: 'Telegram par kharidein', url: '', icon: 'fas fa-paper-plane', style: 'lime' },
    { id: 'demo', enabled: true, label: 'Free Demo', sub: 'Pehle dekh lo, phir kharido', url: '', icon: 'fas fa-gift', style: 'teal' },
  ],
  sticky: true,
  collages: {
    enabled: true, title: 'Our Albums', linkLabel: 'Free Demo dekhein',
    items: [
      { id: 'trending', title: 'Trending Album Collection', badge: '', text: 'Trending style ke photos aur videos, apni reels ke liye. Lifetime access.', url: '', images: [P('green1'), P('black2'), P('mustard1')] },
      { id: 'latest', title: 'Latest Photo & Video Pack', badge: '', text: 'Naye shoot ke photos aur videos. Lifetime access.', url: '', images: [P('black1'), P('portrait1'), P('hills1')] },
      { id: 'reels', title: 'Reels Edit Albums', badge: '', text: 'Photos aur video clips, reels edit karne ke liye. Lifetime access.', url: '', images: [P('green2'), P('mustard1'), P('black2')] },
    ],
  },
  sliders: [],
  hero: { enabled: true, title: 'Ek baar kharido, lifetime access', text: 'Hamare shoot kiye hue photos aur short clips ke albums. Inhe apni reels edit karne mein use karein. *Plans ₹11 se ₹199 tak,* saare plans aur prices Telegram bot mein.' },
  services: {
    enabled: true, title: 'Album mein kya milta hai',
    items: [
      { icon: 'fas fa-camera', title: 'Photos', text: 'Hamare shoot ki HD photos.' },
      { icon: 'fas fa-video', title: 'Short Clips', text: 'Chhote clips, reels edit karne ke liye ready.' },
      { icon: 'fas fa-paper-plane', title: 'Telegram par delivery', text: 'Payment ke baad bot album bhej deta hai.' },
      { icon: 'fas fa-star', title: 'Lifetime access', text: 'Ek baar kharido, hamesha ke liye aapka.' },
    ],
  },
  steps: {
    enabled: true, title: 'Kaise kharidein',
    items: [
      { title: 'Join Now ya Free Demo dabaiye', text: 'Telegram bot khul jaayega.' },
      { title: 'Apna plan chuniye', text: 'Saare plans aur prices bot mein milenge.' },
      { title: 'Payment karke album paaiye', text: 'Bot album wahi Telegram par bhej deta hai.' },
    ],
  },
  faq: {
    enabled: true, title: 'Aapke sawaal',
    items: [
      { q: 'Album kitni der mein milta hai?', a: 'Payment ke baad bot album usi Telegram chat mein bhejta hai, aam taur par kuch hi minute mein.' },
      { q: 'Kya har mahine payment karni hogi?', a: 'Nahi. Har album ki ek hi baar payment hai, koi subscription nahi.' },
      { q: 'Album nahi mila to?', a: 'Hum album dobara bhejenge. Nahi bhej paaye to poora refund milega.' },
      { q: 'Photos kahan use kar sakte hain?', a: 'Apni reels, short videos aur social media posts mein. Album ko dobara bechna allowed nahi hai.' },
    ],
  },
  bottomCta: { enabled: true, title: 'Albums Telegram par paayein', text: 'Bot mein saare plans aur prices hain. Payment ke baad album wahi bhej deta hai.', photo: P('black1') },
  pricing: { min: '₹11', max: '₹199' },
  footer: {
    legalName: '', address: '', phone: '', email: '', supportUrl: '', grievanceName: '', grievanceContact: '',
    supportHours: 'Every day, 10:00 AM to 9:00 PM (India time)',
    disclaimer: 'This site is not a part of the Meta™ website or Meta Platforms, Inc. Additionally, this site is NOT endorsed by Meta™ in any way.',
  },
  tracking: { pixelId: '', ref: false },
};
