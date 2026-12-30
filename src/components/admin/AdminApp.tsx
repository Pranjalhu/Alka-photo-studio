'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { Album, Focus, Place, Settings, Btn as Button } from '@/lib/types';
import {
  api, Btn, Card, Color, Hint, IconPick, ImageField, LoginError, MoveDel, Select, Text, Toggle, UrlField, GOOD_LINK, move,
} from './ui';
import { allAlbums } from '@/lib/links';
import { LiveTab, StatsTab } from './Dashboards';
import { SalesTab } from './SalesTab';

type Tab = 'live' | 'sales' | 'stats' | 'buttons' | 'top' | 'albums' | 'text' | 'services' | 'footer' | 'tracking' | 'theme' | 'password';
const TABS: [Tab, string][] = [
  ['live', '● Live'], ['sales', '💰 Sales'], ['stats', '📊 Stats'], ['buttons', '👆 Buttons'], ['top', '🖼 Logo & Photos'], ['albums', '📁 Albums'],
  ['text', '✏️ Text'], ['services', '📦 Milega & Steps'], ['footer', '📄 Contact & Policy'], ['tracking', '📈 Meta Pixel'], ['theme', '🎨 Rang'], ['password', '🔒 Password'],
];
const NO_SAVE: Tab[] = ['live', 'sales', 'stats', 'password'];
const rid = () => Math.random().toString(36).slice(2, 8);
const newAlbum = (): Album => ({ id: rid(), title: 'New Album', badge: '', text: '', url: '', images: ['', '', ''] });
type ImgProps = Pick<Parameters<typeof ImageField>[0], 'onError' | 'onInfo' | 'all' | 'onFocus'>;

/** Albums of one sliding line */
function Albums({ items, edit, img }: { items: Album[]; edit: (fn: (list: Album[]) => void) => void; img: ImgProps }) {
  return (
    <>
      {items.map((c, i) => (
        <Card key={c.id} title={`Album ${i + 1}: ${c.title}`} right={<MoveDel onUp={() => edit((l) => move(l, i, -1))} onDown={() => edit((l) => move(l, i, 1))} onDel={() => edit((l) => { l.splice(i, 1); })} confirmText="Ye album hatayein?" />}>
          <Text label="Naam" value={c.title} onChange={(v) => edit((l) => { l[i].title = v; })} />
          <Text label="Badge (optional, jaise: New / Trending)" value={c.badge} onChange={(v) => edit((l) => { l[i].badge = v; })} />
          <Text label="Description (optional)" area value={c.text} onChange={(v) => edit((l) => { l[i].text = v; })} />
          <UrlField label="Link (khali chhodein to Free Demo wala link khulega)" value={c.url} test onChange={(v) => edit((l) => { l[i].url = v; })} />
          {[0, 1, 2].map((k) => (
            <ImageField key={k} label={`Photo ${k + 1}${k === 0 ? ' (sabse pehle)' : ''}`} value={c.images[k] || ''} max={1200}
              onChange={(v) => edit((l) => { const im = l[i].images; while (im.length <= k) im.push(''); im[k] = v; })} {...img} />
          ))}
        </Card>
      ))}
      {items.length < 30 && <Btn onClick={() => edit((l) => { l.push(newAlbum()); })}>＋ Album jodo</Btn>}
    </>
  );
}

export default function AdminApp() {
  const [phase, setPhase] = useState<'loading' | 'login' | 'app'>('loading');
  const [s, setS] = useState<Settings | null>(null);
  const [tab, setTab] = useState<Tab>('live');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [liveAt, setLiveAt] = useState('');
  const [msg, setMsg] = useState<{ t: string; err?: boolean } | null>(null);
  const msgTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const toast = useCallback((t: string, err?: boolean) => {
    setMsg({ t, err }); clearTimeout(msgTimer.current); msgTimer.current = setTimeout(() => setMsg(null), 2600);
  }, []);
  const toLogin = useCallback(() => setPhase('login'), []);
  const fail = useCallback((e: unknown) => { if (e instanceof LoginError) setPhase('login'); else toast((e as Error).message, true); }, [toast]);

  const loadSettings = useCallback(async () => { setS(await api<Settings>('/settings')); setDirty(false); setPhase('app'); }, []);
  useEffect(() => {
    api<{ loggedIn: boolean }>('/me').then((r) => (r.loggedIn ? loadSettings() : setPhase('login'))).catch(() => setPhase('login'));
  }, [loadSettings]);
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  // Immutable update helper: up(d => { d.brand.name = 'x' })
  const up = useCallback((fn: (d: Settings) => void) => {
    setS((prev) => { if (!prev) return prev; const n = structuredClone(prev); fn(n); return n; });
    setDirty(true);
  }, []);

  async function save() {
    if (!s) return;
    setSaving(true);
    try {
      const saved = await api<Settings>('/settings', { method: 'PUT', body: JSON.stringify(s) });
      setS(saved); setDirty(false); setLiveAt(new Date().toLocaleTimeString()); toast('Save ho gaya ✓ Site par live');
    } catch (e) { fail(e); } finally { setSaving(false); }
  }

  if (phase === 'loading') return <div className="p-10 text-center text-[#999]">Loading…</div>;
  if (phase === 'login') return <Login onDone={loadSettings} toast={toast} msg={msg} />;
  if (!s) return null;

  const img = { onError: (m: string) => toast(m, true), onInfo: (m: string) => toast(m), all: s.focus, onFocus: (base: string, f: Focus) => up((d) => { d.focus[base] = f; }) };
  const noBot = !s.buttons.some((b) => b.enabled && GOOD_LINK.test(b.url.trim()));
  const setBot = (v: string) => up((d) => {
    const m = v.trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:t|telegram)\.me\/([A-Za-z]\w{3,31})/) || v.trim().match(/^@?([A-Za-z]\w{3,31})$/);
    for (const b of d.buttons) if (m && b.id === 'buy') b.url = `https://t.me/${m[1]}`; else if (m && b.id === 'demo') b.url = `https://t.me/${m[1]}?start=demo`;
  });

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-20 bg-black border-b border-[#2a2a2a] px-3.5 py-3 flex items-center justify-between">
        <b className="text-gold text-base">📷 Admin Panel</b>
        <div className="flex items-center gap-4 text-[13px] text-[#999]">
          <a href="/" target="_blank" rel="noopener">👁 Site dekhein</a>
          <button onClick={async () => { await api('/logout', { method: 'POST' }).catch(() => {}); setPhase('login'); }}>Logout</button>
        </div>
      </header>
      <nav className="sticky top-[49px] z-10 bg-[#0b0b0b] border-b border-[#2a2a2a] flex gap-1.5 overflow-x-auto px-3 py-2.5 [scrollbar-width:none]">
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => { setTab(k); window.scrollTo(0, 0); }}
            className={`flex-none rounded-full px-3.5 py-1.5 text-[13px] border ${k === tab ? 'bg-gold text-black border-gold font-semibold' : 'bg-[#151515] border-[#2a2a2a]'}`}>
            {k === 'live' ? <><span className="adm-live-dot mr-1" /> Live</> : l}
          </button>
        ))}
      </nav>

      <main className="max-w-[760px] mx-auto p-3.5">
        {noBot && <button onClick={() => setTab('buttons')} className="w-full text-left mb-4 rounded-xl border border-[#7a5a14] bg-[#2b2008] text-[#ffd98a] p-3.5 text-sm">⚠ Abhi bot ka link nahi dala hai, isliye Join Now aur Free Demo kahin nahi khulenge. Yahan dabakar link daalein.</button>}
        {tab === 'live' && <LiveTab s={s} onLogin={toLogin} />}
        {tab === 'sales' && <SalesTab onLogin={toLogin} />}
        {tab === 'stats' && <StatsTab s={s} onLogin={toLogin} toast={toast} />}

        {tab === 'buttons' && (
          <>
            <Hint>Link badal kar <b>Save</b> dabayein, turant live. Pehla button neeche wali patti par bhi lagta hai.</Hint>
            <div className="h-3" />
            <Card title="🤖 Bot ka link (ek baar mein sab jagah)"><BotLink onSet={setBot} toast={toast} /></Card>
            <Card title="⚡ Jaldi link badlo">
              {s.buttons.map((b, i) => (
                <div key={b.id} className="flex gap-2 items-start mt-2">
                  <b className="w-24 flex-none text-[13px] pt-3 truncate">{b.label}</b>
                  <div className="flex-1 min-w-0"><UrlField value={b.url} onChange={(v) => up((d) => { d.buttons[i].url = v; })} /></div>
                </div>
              ))}
            </Card>
            {s.buttons.map((b, i) => (
              <Card key={b.id} title={`Button ${i + 1}: ${b.label}`} right={<MoveDel onUp={() => up((d) => move(d.buttons, i, -1))} onDown={() => up((d) => move(d.buttons, i, 1))} onDel={() => up((d) => { d.buttons.splice(i, 1); })} confirmText="Ye button hatayein?" />}>
                <Toggle label="Page par dikhao" value={b.enabled} onChange={(v) => up((d) => { d.buttons[i].enabled = v; })} />
                <Text label="Button ka naam" value={b.label} onChange={(v) => up((d) => { d.buttons[i].label = v; })} />
                <Text label="Naam ke neeche chhoti line" value={b.sub} onChange={(v) => up((d) => { d.buttons[i].sub = v; })} />
                <UrlField label="Link (kahan khulega)" value={b.url} test onChange={(v) => up((d) => { d.buttons[i].url = v; })} />
                <Hint>WhatsApp: https://wa.me/91NUMBER • Telegram: https://t.me/username • Instagram: https://instagram.com/username</Hint>
                <IconPick label="Icon" value={b.icon} allowNone onChange={(v) => up((d) => { d.buttons[i].icon = v; })} />
                <Select<Button['style']> label="Button ka look" value={b.style} onChange={(v) => up((d) => { d.buttons[i].style = v; })}
                  options={[['lime', 'Lime (sabse zyada dhyan khinchta hai)'], ['teal', 'Gehra teal'], ['light', 'Halka safed']]} />
              </Card>
            ))}
            <Btn onClick={() => up((d) => { d.buttons.push({ id: 'btn' + rid(), enabled: true, label: 'New button', sub: '', url: 'https://', icon: 'fas fa-link', style: 'light' }); })}>＋ Naya button jodo</Btn>
            <div className="h-4" />
            <Card title="Neeche chipki patti (₹9 se shuru + Join Now)">
              <Toggle label="Dikhao" value={s.sticky} onChange={(v) => up((d) => { d.sticky = v; })} />
            </Card>
          </>
        )}

        {tab === 'top' && (
          <>
            <Card title="Logo aur naam (sabse upar)">
              <Text label="Studio ka poora naam (footer, Google, share mein)" value={s.brand.name} onChange={(v) => up((d) => { d.brand.name = v; })} />
              <Text label="Bada naam (jaise Alka)" value={s.brand.wordmark} onChange={(v) => up((d) => { d.brand.wordmark = v; })} />
              <Text label="Bade naam ke neeche ki line (jaise Photo Studio)" value={s.brand.tagline} onChange={(v) => up((d) => { d.brand.tagline = v; })} />
              <Text label="Gol logo ka akshar (jab logo photo na ho, jaise A)" value={s.brand.monogram} onChange={(v) => up((d) => { d.brand.monogram = v; })} />
              <ImageField label="Logo photo (optional, gol dikhegi — khali chhodo to camera lens wala A logo)" value={s.brand.logo} max={600} onChange={(v) => up((d) => { d.brand.logo = v; })} {...img} />
            </Card>
            <Card title="Upar ka photo slider">
              <Text label="Badi heading (pehli screen par)" value={s.top.label} onChange={(v) => up((d) => { d.top.label = v; })} />
              <Text label="Neeche scroll karne ka ishara (khali = band)" value={s.top.cue} onChange={(v) => up((d) => { d.top.cue = v; })} />
              <Hint>Pehli photo page khulte hi bade lens mein dikhti hai, baaki har 3 second mein apne aap aati hain. 4 se 6 photos best hain (max 9). Saaf aur badi photo lagayein. Jo photo ad mein hai wahi pehle rakhein. Chehra apne aap beech mein set hota hai.</Hint>
              {s.top.photos.map((p, i) => (
                <div key={i}>
                  <ImageField label={`Photo ${i + 1}${i === 0 ? ' (sabse pehle)' : ''}`} value={p} max={1200} onChange={(v) => up((d) => { d.top.photos[i] = v; })} {...img} />
                  <div className="flex gap-1.5 mt-1.5"><MoveDel onUp={() => up((d) => move(d.top.photos, i, -1))} onDown={() => up((d) => move(d.top.photos, i, 1))} onDel={() => up((d) => { d.top.photos.splice(i, 1); })} /></div>
                </div>
              ))}
              {s.top.photos.length < 9 && <div className="mt-3"><Btn small kind="sec" onClick={() => up((d) => { d.top.photos.push(''); })}>＋ Photo jodo</Btn></div>}
            </Card>
            <Card title="Google / WhatsApp share preview">
              <Text label="Page title" value={s.brand.pageTitle} onChange={(v) => up((d) => { d.brand.pageTitle = v; })} />
              <Text label="Description" area value={s.brand.metaDescription} onChange={(v) => up((d) => { d.brand.metaDescription = v; })} />
            </Card>
          </>
        )}

        {tab === 'albums' && (
          <>
            <Card title="Album section">
              <Toggle label="Dikhao" value={s.collages.enabled} onChange={(v) => up((d) => { d.collages.enabled = v; })} />
              <Text label="Heading" value={s.collages.title} onChange={(v) => up((d) => { d.collages.title = v; })} />
              <Text label="Button ka text (jaise Free Demo)" value={s.collages.linkLabel} onChange={(v) => up((d) => { d.collages.linkLabel = v; })} />
            </Card>
            <Albums items={s.collages.items} edit={(fn) => up((d) => fn(d.collages.items))} img={img} />
            <h2 className="mt-8 mb-2 text-lg font-bold text-gold">Aur sliding lines</h2>
            <Hint>Yahan se site par aur sliding albums jodein, jitne chahein (12 tak). Har line ka apna naam aur apne albums honge.</Hint>
            {s.sliders.map((x, n) => (
              <div key={x.id} className="mt-4 rounded-2xl border border-[#3a3f16] p-2.5">
                <Card title={`Line ${n + 2}: ${x.title || 'bina naam'}`} right={<MoveDel onUp={() => up((d) => move(d.sliders, n, -1))} onDown={() => up((d) => move(d.sliders, n, 1))} onDel={() => up((d) => { d.sliders.splice(n, 1); })} confirmText="Ye poori line aur iske albums hatayein?" />}>
                  <Toggle label="Dikhao" value={x.enabled} onChange={(v) => up((d) => { d.sliders[n].enabled = v; })} />
                  <Text label="Heading" value={x.title} onChange={(v) => up((d) => { d.sliders[n].title = v; })} />
                  <Select label="Page par kahan dikhe" value={x.place} onChange={(v) => up((d) => { d.sliders[n].place = v as Place; })}
                    options={[['top', 'Pehli album line ke theek neeche'], ['mid', '"Album mein kya milta hai" ke baad'], ['end', 'Sawaal (FAQ) ke baad']]} />
                </Card>
                <Albums items={x.items} edit={(fn) => up((d) => fn(d.sliders[n].items))} img={img} />
              </div>
            ))}
            {s.sliders.length < 12 && <div className="mt-4"><Btn onClick={() => up((d) => { d.sliders.push({ id: rid(), enabled: true, title: 'Naye Albums', place: 'top', items: [newAlbum()] }); })}>＋ Nayi sliding line jodo</Btn></div>}
          </>
        )}

        {tab === 'text' && (
          <>
            <Card title="₹ Price (pehli screen par bada price)">
              <Toggle label="Dikhao" value={s.offer.enabled} onChange={(v) => up((d) => { d.offer.enabled = v; })} />
              <Text label="Bada price (jaise ₹9)" value={s.offer.price} onChange={(v) => up((d) => { d.offer.price = v; })} />
              <Text label="Price ke baad (jaise se plans shuru)" value={s.offer.suffix} onChange={(v) => up((d) => { d.offer.suffix = v; })} />
              <Text label="Uske neeche ki line" value={s.offer.line} onChange={(v) => up((d) => { d.offer.line = v; })} />
              <Hint>Yahan wahi price likhein jo bot mein sach mein ho, warna Meta ad rok sakta hai.</Hint>
            </Card>
            <Card title="Intro text (albums ke neeche)">
              <Toggle label="Dikhao" value={s.hero.enabled} onChange={(v) => up((d) => { d.hero.enabled = v; })} />
              <Text label="Heading" value={s.hero.title} onChange={(v) => up((d) => { d.hero.title = v; })} />
              <Text label="Paragraph (*star* ke beech likha mota dikhega)" area value={s.hero.text} onChange={(v) => up((d) => { d.hero.text = v; })} />
            </Card>
            <Card title="Neeche wala box (buttons ke saath)">
              <Toggle label="Dikhao" value={s.bottomCta.enabled} onChange={(v) => up((d) => { d.bottomCta.enabled = v; })} />
              <Text label="Heading" value={s.bottomCta.title} onChange={(v) => up((d) => { d.bottomCta.title = v; })} />
              <Text label="Text" area value={s.bottomCta.text} onChange={(v) => up((d) => { d.bottomCta.text = v; })} />
              <ImageField label="Photo" value={s.bottomCta.photo} max={1200} onChange={(v) => up((d) => { d.bottomCta.photo = v; })} {...img} />
            </Card>
          </>
        )}

        {tab === 'services' && (
          <>
            <Card title="Album mein kya milta hai">
              <Toggle label="Dikhao" value={s.services.enabled} onChange={(v) => up((d) => { d.services.enabled = v; })} />
              <Text label="Heading" value={s.services.title} onChange={(v) => up((d) => { d.services.title = v; })} />
            </Card>
            {s.services.items.map((x, i) => (
              <Card key={i} title={`Item ${i + 1}: ${x.title}`} right={<MoveDel onUp={() => up((d) => move(d.services.items, i, -1))} onDown={() => up((d) => move(d.services.items, i, 1))} onDel={() => up((d) => { d.services.items.splice(i, 1); })} />}>
                <IconPick label="Icon" value={x.icon} onChange={(v) => up((d) => { d.services.items[i].icon = v; })} />
                <Text label="Naam" value={x.title} onChange={(v) => up((d) => { d.services.items[i].title = v; })} />
                <Text label="Description" area value={x.text} onChange={(v) => up((d) => { d.services.items[i].text = v; })} />
              </Card>
            ))}
            <Btn onClick={() => up((d) => { d.services.items.push({ icon: 'fas fa-star', title: 'Naya item', text: '' }); })}>＋ Item jodo</Btn>
            <div className="h-4" />
            <Card title="Kaise kharidein (steps)">
              <Toggle label="Dikhao" value={s.steps.enabled} onChange={(v) => up((d) => { d.steps.enabled = v; })} />
              <Text label="Heading" value={s.steps.title} onChange={(v) => up((d) => { d.steps.title = v; })} />
              {s.steps.items.map((x, i) => (
                <div key={i} className="mt-3 border-t border-[#2a2a2a] pt-1">
                  <Text label={`Step ${i + 1}`} value={x.title} onChange={(v) => up((d) => { d.steps.items[i].title = v; })} />
                  <Text label="Detail" value={x.text} onChange={(v) => up((d) => { d.steps.items[i].text = v; })} />
                  <div className="flex gap-1.5 mt-1.5"><MoveDel onUp={() => up((d) => move(d.steps.items, i, -1))} onDown={() => up((d) => move(d.steps.items, i, 1))} onDel={() => up((d) => { d.steps.items.splice(i, 1); })} /></div>
                </div>
              ))}
              {s.steps.items.length < 6 && <div className="mt-3"><Btn small kind="sec" onClick={() => up((d) => { d.steps.items.push({ title: 'Naya step', text: '' }); })}>＋ Step jodo</Btn></div>}
            </Card>
          </>
        )}

        {tab === 'text' && (
          <Card title="Aapke sawaal (FAQ)">
            <Toggle label="Dikhao" value={s.faq.enabled} onChange={(v) => up((d) => { d.faq.enabled = v; })} />
            <Text label="Heading" value={s.faq.title} onChange={(v) => up((d) => { d.faq.title = v; })} />
            {s.faq.items.map((x, i) => (
              <div key={i} className="mt-3 border-t border-[#2a2a2a] pt-1">
                <Text label={`Sawaal ${i + 1}`} value={x.q} onChange={(v) => up((d) => { d.faq.items[i].q = v; })} />
                <Text label="Jawab" area value={x.a} onChange={(v) => up((d) => { d.faq.items[i].a = v; })} />
                <div className="flex gap-1.5 mt-1.5"><MoveDel onUp={() => up((d) => move(d.faq.items, i, -1))} onDown={() => up((d) => move(d.faq.items, i, 1))} onDel={() => up((d) => { d.faq.items.splice(i, 1); })} /></div>
              </div>
            ))}
            {s.faq.items.length < 12 && <div className="mt-3"><Btn small kind="sec" onClick={() => up((d) => { d.faq.items.push({ q: '', a: '' }); })}>＋ Sawaal jodo</Btn></div>}
          </Card>
        )}

        {tab === 'footer' && (
          <>
            <Card title="Business ki jaankari">
              <Hint>Ye footer aur policy pages par dikhti hai. Khali field page par nahi dikhti. Meta ads aur payment gateway ke liye legal naam, address aur email zaroor bharein, wahi jo certificate mein hai.</Hint>
              <Text label="Legal naam (Udyam certificate wala)" value={s.footer.legalName} onChange={(v) => up((d) => { d.footer.legalName = v; })} />
              <Text label="Poora address" area value={s.footer.address} onChange={(v) => up((d) => { d.footer.address = v; })} />
              <Text label="Email" value={s.footer.email} onChange={(v) => up((d) => { d.footer.email = v; })} />
              <Text label="Phone (optional)" value={s.footer.phone} onChange={(v) => up((d) => { d.footer.phone = v; })} />
              <UrlField label="Support link (khali chhodein to bot ka link lagega)" value={s.footer.supportUrl} onChange={(v) => up((d) => { d.footer.supportUrl = v; })} />
              <Text label="Support ka time" value={s.footer.supportHours} onChange={(v) => up((d) => { d.footer.supportHours = v; })} />
            </Card>
            <Card title="Grievance Officer (shikayat ke liye)">
              <Text label="Naam" value={s.footer.grievanceName} onChange={(v) => up((d) => { d.footer.grievanceName = v; })} />
              <Text label="Email ya phone" value={s.footer.grievanceContact} onChange={(v) => up((d) => { d.footer.grievanceContact = v; })} />
            </Card>
            <Card title="Pricing page">
              <Text label="Sabse kam price" value={s.pricing.min} onChange={(v) => up((d) => { d.pricing.min = v; })} />
              <Text label="Sabse zyada price" value={s.pricing.max} onChange={(v) => up((d) => { d.pricing.max = v; })} />
            </Card>
            <Card title="Disclaimer">
              <Text label="Meta ads ke liye line (footer mein)" area value={s.footer.disclaimer} onChange={(v) => up((d) => { d.footer.disclaimer = v; })} />
            </Card>
          </>
        )}

        {tab === 'tracking' && (
          <Card title="Meta Pixel">
            <Text label="Pixel ID (sirf number)" value={s.tracking.pixelId} onChange={(v) => up((d) => { d.tracking.pixelId = v.replace(/\D/g, ''); })} />
            <Hint>Events Manager se Alka ke Pixel ka number daalein. Khali rahega to koi tracking nahi hogi aur page sabse halka chalega. PageView aur Lead (button click) apne aap jaate hain.</Hint>
            <div className="h-3" />
            <Toggle label="Bot link mein sale tracking code jodo" value={s.tracking.ref} onChange={(v) => up((d) => { d.tracking.ref = v; })} />
            <Hint>Ye tabhi on karein jab bot ko Alka ki sale tracking se joda ja chuka ho. Warna band rakhein.</Hint>
          </Card>
        )}

        {tab === 'theme' && (
          <>
            <Card title="Website ke rang">
              <div className="flex flex-wrap gap-4">
                {([['lime', 'Lime (button)'], ['teal', 'Teal'], ['dark', 'Gehra hara (upar wala hissa)'], ['light', 'Halka background']] as const).map(([k, l]) => (
                  <Color key={k} label={l} value={s.theme[k]} onChange={(v) => up((d) => { d.theme[k] = v; })} />
                ))}
              </div>
            </Card>
            <Card title="Factory reset">
              <Hint>Saari settings shuru wali ho jayengi (stats nahi hatenge).</Hint>
              <div className="mt-2.5"><Btn small kind="red" onClick={async () => {
                if (!confirm('Pakka? Saare links/text/photos default ho jayenge.')) return;
                try { setS(await api<Settings>('/reset-settings', { method: 'POST' })); setDirty(false); toast('Reset ho gaya'); } catch (e) { fail(e); }
              }}>Reset all settings</Btn></div>
            </Card>
          </>
        )}

        {tab === 'password' && <Password toast={toast} fail={fail} />}
      </main>

      {!NO_SAVE.includes(tab) && (
        <div className="fixed inset-x-0 bottom-0 z-30 bg-black border-t border-[#2a2a2a] p-3 flex items-center justify-center gap-3">
          <span className="text-xs">{dirty ? <span className="text-gold">● Unsaved changes</span> : liveAt && <span className="text-[#7ddc7d]">✓ Live {liveAt}</span>}</span>
          <Btn onClick={save} disabled={saving}>💾 {saving ? 'Save ho raha…' : 'Save karein'}</Btn>
        </div>
      )}
      {msg && <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-lg text-sm shadow-lg ${msg.err ? 'bg-[#3a1d1d] text-[#f99]' : 'bg-[#1d3a1d] text-[#9f9]'}`}>{msg.t}</div>}
      {dirty && <BadLinkWarn s={s} />}
    </div>
  );
}

function BotLink({ onSet, toast }: { onSet: (v: string) => void; toast: (m: string, e?: boolean) => void }) {
  const [v, setV] = useState('');
  const ok = /^((https?:\/\/)?(www\.)?(t|telegram)\.me\/)?@?[A-Za-z]\w{3,31}(\?\S*)?$/.test(v.trim());
  return (
    <>
      <Text value={v} onChange={setV} placeholder="https://t.me/aapkabot" hint="Bot ka link ya username daalein. Join Now, Free Demo, albums aur support sab par lag jaayega." />
      <div className="mt-2.5"><Btn small onClick={() => { if (!ok) return toast('Bot ka link sahi nahi hai', true); onSet(v); setV(''); toast('Lag gaya, ab Save dabayein'); }}>Sab jagah lagao</Btn></div>
    </>
  );
}

function BadLinkWarn({ s }: { s: Settings }) {
  const bad = s.buttons.filter((b) => b.enabled && b.url.trim() && !GOOD_LINK.test(b.url.trim())).length + allAlbums(s).filter((c) => c.url && !GOOD_LINK.test(c.url.trim())).length;
  if (!bad) return null;
  return <div className="fixed bottom-[68px] inset-x-0 text-center text-xs text-[#ff8a8a] z-30">⚠ {bad} link sahi nahi hai — wo button/album sahi jagah nahi khulega</div>;
}

function Login({ onDone, toast, msg }: { onDone: () => Promise<void>; toast: (m: string, e?: boolean) => void; msg: { t: string; err?: boolean } | null }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await api('/login', { method: 'POST', body: JSON.stringify({ password: pw }) }); setPw(''); await onDone(); }
    catch (err) { toast((err as Error).message, true); } finally { setBusy(false); }
  }
  return (
    <div className="max-w-[360px] mx-auto pt-[15vh] px-5">
      <form onSubmit={submit} className="bg-[#151515] border border-[#2a2a2a] rounded-2xl p-5">
        <h1 className="text-gold font-semibold text-lg mb-3">📷 Admin Login</h1>
        <input type="password" autoComplete="current-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password"
          className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-base outline-none focus:border-gold" />
        <button disabled={busy} className="w-full mt-3.5 bg-gold text-black font-semibold rounded-lg py-2.5 disabled:opacity-50">{busy ? 'Ruko…' : 'Login'}</button>
      </form>
      {msg && <p className={`text-center text-sm mt-3 ${msg.err ? 'text-[#f99]' : 'text-[#9f9]'}`}>{msg.t}</p>}
    </div>
  );
}

function Password({ toast, fail }: { toast: (m: string, e?: boolean) => void; fail: (e: unknown) => void }) {
  const [o, setO] = useState({ current: '', next: '', again: '' });
  const f = (k: keyof typeof o, label: string) => (
    <div><label className="block text-xs text-[#999] mt-3 mb-1">{label}</label>
      <input type="password" autoComplete={k === 'current' ? 'current-password' : 'new-password'} value={o[k]} onChange={(e) => setO({ ...o, [k]: e.target.value })}
        className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-base outline-none focus:border-gold" /></div>
  );
  return (
    <Card title="Admin password badlo">
      {f('current', 'Purana password')}{f('next', 'Naya password (kam se kam 8)')}{f('again', 'Naya password dobara')}
      <Hint>Badalte hi baaki sab phone/laptop se logout ho jayega.</Hint>
      <div className="mt-3"><Btn onClick={async () => {
        if (o.next !== o.again) return toast('Dono naye password same nahi hain', true);
        if (o.next.length < 8) return toast('Kam se kam 8 characters', true);
        try { await api('/password', { method: 'POST', body: JSON.stringify({ current: o.current, next: o.next }) }); setO({ current: '', next: '', again: '' }); toast('Password badal gaya ✓'); }
        catch (e) { fail(e); }
      }}>🔑 Password badlo</Btn></div>
    </Card>
  );
}
