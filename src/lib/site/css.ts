import type { Settings } from '../types';

// "Fb" is the phone's own font, sized like Outfit, so nothing moves when Outfit arrives.
// Small ₹ glyph (Outfit has none) from Figtree, SIL Open Font License
const RUPEE = 'd09GMgABAAAAAAOUABMAAAAAB/QAAAMyAAIAgwAAAAAAAAAAAAAAAAAAAAAAAAAAGyAcKj9IVkFSOgZgP1NUQVSBACciADQvVhEICmRyMGYBNgIkAwgLBgAEIAWGFgcgDAcbrgYRFaR1UPxIsJ1NPYRSRjfSpOd+hErOw/N5X537klLKSsNDeqWt4B2BX4NVSwmAw7U9kMoi4pFPuOfJTezFIahL9UvFF9gvKZSJS2mUcCv2FpDWMITPsQMM4Gli8YYRywRMA7Gz9dgzYiY5mUn2WDGGUgUKI8bENtvtso9GOVQVIFCYbqaEkrWdcuTppxmgFT5LD9YhuA4tAn1CsIUtSAh+hRTkaSCuVke6NB2AnbdkcZi1YhUGksKCPPBq+dx8kOzpqp7sCz8jIOanF1HKhNAooUc9pkpnHX/C6YETTz/ylOgTWoyYaR1b2EWGJMXVpBcREC0x36EtHcB+B/S6sjI/E1L0cy8BQv2rXgXtVUtZGrp9jZjz/ha2gIQMPTKBHrkSuVxQPldVa84vOwgQdUhCjzpFr9bVEGYlhCgIos3RQsyPW6ONF3fao6PlJDqjK/nXRrcQVaUdJJAjMIYZgBwQY63HRfNl30xpidZ7vy6KaN2neOS10eZ9iru//HKbdY49a7Bpm6vX3Wvje6ZsN+XaXTbe8LqdX0rbnX3+0FZbp223OGrTPQ5b7Z4teuuAQIAhCQyB6WeHwpZn24Lx+2u1b167885a7bZbn/+yVlu6vCOfP2/p8gULsqEZWyz16zlnt3xZVdUfH320ZMnvb7311jktX3753f9Llnz00dc///DZp+cLJOc9dcP0Kw5v32RBY5ZNwI9XrHsC1A64ZG71rqbmu2Q3oF4CwZ8181OJu3LTExPslim96Zh0mkMFkn3VO06DAACZQI+Fmcib8DAOYcjDJG1eJ7OGT/dzSJ2hUK8XYygraIl1KLR5nWZjsQUtWuIwWo3ESbTpiAtpV8aNdGiMp+k0EC/TpSu+ptvkmKBPSyrk9itSn2YdxU2qhMzRfDqfo48EtCNxnoIreqSRBpqTsyxyGaUZ6so8j7PFZCIU+96CjGnkJpAqwwx4D6yZ8LvHezUal9KXvEAUFqfz8bTFu8Lb/bYNx/7ohPIrFp9RkUe6blL5V2QpXVbpnVdgqnB8EXzyDU6tIst0KVoPV+R82zpPsS7XX3TMsVX0FTnsO1Ddbm7Tz0Z1waP5FQ==';

const vars = (t: Settings['theme']) => `:root{--lime:${t.lime};--teal:${t.teal};--dark:${t.dark};--bg:${t.light};--iv:#f5f1e6;--mut:#3c5f5d;--line:#0a3a3a2e}`;

const BASE = `
@font-face{font-family:Outfit;src:url(/f/outfit-1.woff2) format("woff2");font-weight:400 800;font-display:swap}
@font-face{font-family:Rs;src:url(data:font/woff2;base64,${RUPEE}) format("woff2");font-weight:400 800;unicode-range:U+20B9}
@font-face{font-family:Fb;src:local(Roboto),local(Arial),local(Helvetica);font-weight:400 500;size-adjust:96%}
@font-face{font-family:Fb;src:local("Roboto Bold"),local("Roboto-Bold"),local("Arial Bold"),local("Helvetica Bold"),local(Roboto),local(Arial);font-weight:600 800;size-adjust:88%}
*{box-sizing:border-box;min-width:0;margin:0}html{background:var(--dark);-webkit-text-size-adjust:100%;text-size-adjust:100%;scroll-behavior:smooth}
body{background:var(--bg);color:var(--dark);font:16px/1.5 Rs,Outfit,Fb,system-ui,sans-serif;overflow-x:hidden;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
a{color:inherit;text-decoration:none}img{display:block;width:100%;height:100%;object-fit:cover}picture{display:contents}button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}
:focus-visible{outline:3px solid var(--teal);outline-offset:3px}
.w{max-width:1120px;margin:0 auto;padding:0 18px}
h1,h2,h3{line-height:1.05;letter-spacing:-.03em;text-wrap:balance}h2{font-size:34px;font-weight:800}h3{font-size:21px;font-weight:700;line-height:1.2;letter-spacing:-.01em}
.br{display:inline-flex;align-items:center}.ring{width:42px;height:42px;border-radius:50%;overflow:hidden;flex:none;margin-right:10px}.ring svg{display:block;width:100%;height:100%}.ring b{display:grid;place-items:center;height:100%;background:var(--iv);color:var(--dark);font-size:22px;line-height:1}
.nm{display:block;font-size:23px;font-weight:800;line-height:1}.nm small{display:block;font-size:13px;font-weight:600;line-height:1.2;margin-top:2px}
footer{margin-top:48px;background:var(--dark);color:#dcebe6;padding:26px 0 calc(30px + env(safe-area-inset-bottom,0px));font-size:14px}footer :focus-visible,.hero :focus-visible{outline-color:var(--lime)}
.lk{display:grid;grid-template-columns:1fr 1fr;grid-gap:0 16px;margin:12px 0 18px}.lk a{display:flex;align-items:center;min-height:46px;font-size:15px;line-height:1.2;border-bottom:1px solid #dcebe640}.lk a[aria-current]{color:var(--lime);border-color:var(--lime)}
.m{margin-top:8px}.ct{margin-bottom:12px;font-size:15px;overflow-wrap:anywhere}
@media(min-width:820px){.lk{grid-template-columns:repeat(3,1fr)}h2{font-size:44px}}`;

// Shapes, order and sizes follow the chosen design ("Peacock Lens"). Only transform/opacity move, so old phones stay smooth.
const HOME = `
body.s footer{padding-bottom:calc(104px + env(safe-area-inset-bottom,0px))}
.hero{background:var(--dark);color:var(--iv);border-radius:0 0 44px 44px;overflow:hidden;padding-top:env(safe-area-inset-top,0px)}.hero>.w{display:flex;flex-direction:column;min-height:600px;min-height:min(100vh,800px);min-height:min(100svh,800px)}
.hg{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}.top{padding:12px 0 4px}
.stg{position:relative;height:316px;margin:0 -18px;touch-action:pan-y;-webkit-user-select:none;user-select:none}
.tk{position:absolute;left:50%;top:-10px;width:320px;height:320px;margin-left:-160px;opacity:.7;color:var(--lime);will-change:transform;animation:sp 60s linear infinite}@keyframes sp{to{transform:rotate(1turn)}}
.rg{position:absolute;left:50%;top:8px;width:284px;height:284px;margin-left:-142px;z-index:3;transform:rotate(-90deg)}.pg{stroke-dasharray:911;stroke-dashoffset:911}.pg.e{animation:pe 3s linear forwards}.pg.o{animation:po 3s linear forwards}@keyframes pe{to{stroke-dashoffset:0}}@keyframes po{to{stroke-dashoffset:0}}
.f{position:absolute;left:50%;top:20px;width:260px;height:260px;margin-left:-130px;border-radius:50%;overflow:hidden;background:var(--teal);opacity:0;transform:translate(0,40px) scale(.3);transition:transform .75s cubic-bezier(.3,.9,.25,1),opacity .4s;z-index:1}.f img{border-radius:50%;pointer-events:none}
.f.a{opacity:1;transform:none;z-index:4}.f.n,.f.p{opacity:1;z-index:5}.f.n{transform:translate(134px,102px) scale(.36);box-shadow:0 0 0 14px var(--lime)}.f.p{transform:translate(-134px,102px) scale(.36);box-shadow:0 0 0 14px var(--iv)}
.of{padding:2px 0 14px;text-align:center}.of h1{font-size:33px;font-size:clamp(28px,9.2vw,36px);font-weight:800;letter-spacing:-.035em}
.pr{display:flex;align-items:center;justify-content:center;margin-top:8px;text-align:left;font-size:16px;line-height:1.3}.pr b{color:var(--lime);font-size:46px;font-weight:800;line-height:1;margin-right:12px;letter-spacing:-.02em}.pr span{display:block}
.bt a{display:flex;align-items:center;min-height:60px;padding:8px 26px;border-radius:60px;transition:transform .12s}.bt a+a{margin-top:10px}.bt a:active{transform:scale(.97)}.bt svg{width:26px;height:26px;flex:none;margin-right:14px}.bt b{display:block;font-size:22px;font-weight:700;line-height:1.1}.bt small{display:block;font-size:14px;line-height:1.3}
.lime{background:var(--lime);color:var(--dark)}.teal{background:var(--teal);color:#fff}.light{background:var(--iv);color:var(--dark)}
.cue{display:flex;align-items:center;justify-content:center;min-height:58px;font-size:15px;font-weight:600;color:#dcebe6}.cue svg{width:22px;height:28px;margin-left:10px;color:var(--lime)}.cue path{animation:dn 1.6s ease-in-out infinite}.cue path+path{animation-delay:.2s}@keyframes dn{0%,100%{opacity:.35;transform:translateY(-3px)}50%{opacity:1;transform:translateY(3px)}}
.z .tk,.z .pg,.z .cue path{animation-play-state:paused}
section{padding:44px 0 0}
.rail{display:flex;overflow-x:auto;-webkit-overflow-scrolling:touch;scroll-snap-type:x mandatory;scroll-padding:0 18px;margin:20px -18px 0;padding:0 18px 4px;overscroll-behavior-x:contain}.rail::-webkit-scrollbar{display:none}.rail:after{content:"";flex:0 0 4px}
.c{position:relative;display:flex;flex-direction:column;flex:0 0 296px;max-width:82vw;scroll-snap-align:start;border-radius:32px;overflow:hidden;background:var(--dark);color:var(--iv);transform:translateZ(0)}.c+.c{margin-left:14px}.one .c{flex:1;max-width:none}.one .cp{height:420px}
.cp{position:relative;flex:none;height:368px;background:var(--teal);overflow:hidden}.i{position:absolute;display:block;top:0;left:0;width:100%;height:100%;opacity:0;transition:opacity .6s}.i.on{opacity:1}
.sg{position:absolute;top:12px;left:16px;right:16px;display:flex}.sg i{flex:1;height:5px;border-radius:5px;background:#0a3a3a8c;box-shadow:0 0 0 1px #ffffff66}.sg i+i{margin-left:6px}.sg .on{background:var(--lime)}
.bg{position:absolute;left:16px;top:28px;background:var(--lime);color:var(--dark);font-weight:700;font-size:14px;line-height:1;padding:8px 13px;border-radius:20px}
.tx{position:relative;flex:1;display:flex;flex-direction:column;margin-top:-32px;border-radius:32px 32px 0 0;background:var(--dark);padding:20px 18px 18px}.tx:first-child{margin-top:0}.tx h3{margin-bottom:16px;font-size:24px;font-weight:800;line-height:1.08;letter-spacing:-.02em}.tx p{margin:-9px 0 16px;font-size:15px;line-height:1.35;color:#dcebe6}
.cta{display:flex;align-items:center;justify-content:center;min-height:56px;margin-top:auto;padding:6px 14px;border-radius:60px;background:var(--lime);color:var(--dark);font-weight:700;font-size:20px;line-height:1.1;text-align:center;transition:transform .12s}.c:active .cta{transform:scale(.96)}.cta svg{width:22px;height:22px;flex:none;margin-left:10px}
.hint{margin-top:12px;text-align:center;font-weight:600;color:var(--teal)}
.pn{background:var(--lime);border-radius:30px;padding:28px 22px}.pn p{margin-top:12px;font-size:17px}
.sv{display:grid;grid-gap:10px;margin-top:20px}.sv>div{display:flex;align-items:center;background:#fff;border-radius:30px;padding:14px}.sv i{flex:none;display:grid;place-items:center;width:54px;height:54px;margin-right:14px;border-radius:50%;background:var(--dark);color:var(--lime)}.sv svg{width:24px;height:24px}.sv b{display:block;font-size:18px;font-weight:700;line-height:1.2}.sv p{color:var(--mut);font-size:15px;line-height:1.4}
.sp{list-style:none;padding:0;display:grid;grid-gap:12px;margin-top:20px}.sp li{display:flex}.sp i{flex:none;width:44px;height:44px;margin-right:14px;border-radius:50%;background:var(--lime);box-shadow:inset 0 0 0 4px var(--dark);display:grid;place-items:center;font-style:normal;font-weight:800;font-size:20px;line-height:1}.sp b{display:block;font-size:18px;font-weight:700;line-height:1.25}.sp p{color:var(--mut)}
.fq{margin-top:16px}.fq details{border-top:1px solid var(--line)}.fq details:last-child{border-bottom:1px solid var(--line)}.fq summary{cursor:pointer;padding:15px 0;font-size:17px;font-weight:600;line-height:1.3}.fq p{padding:0 0 16px;color:var(--mut)}
.end{background:var(--dark);color:var(--iv);border-radius:30px;overflow:hidden}.im{height:320px;overflow:hidden;border-radius:0 0 50% 50%/0 0 14% 14%;background:var(--teal)}.in{padding:24px 18px 20px}.in p{margin:8px 0 18px}
.sb{position:fixed;z-index:30;left:0;right:0;bottom:0;display:flex;align-items:center;background:#fff;border-top:1px solid var(--line);padding:10px 18px calc(10px + env(safe-area-inset-bottom,0px));transform:translateY(110%);visibility:hidden;transition:transform .3s,visibility .3s}.sb.on{transform:none;visibility:visible}.sb p{font-size:15px;line-height:1.1;margin-right:14px;max-width:96px}.sb p b{display:block;font-size:26px;font-weight:800;line-height:1}.sb a{flex:1;display:flex;align-items:center;justify-content:center;min-height:52px;max-width:420px;margin-left:auto;border-radius:60px;font-size:22px;font-weight:700}
@media(max-width:380px),(max-height:700px) and (max-width:819px){.stg{transform:scale(.9);transform-origin:50% 0;margin-bottom:-32px}}
@media(min-width:820px){.hero>.w{min-height:600px}.hg{display:grid;grid-template-columns:1fr 1fr;grid-gap:16px 56px;align-content:center}.stg{grid-column:2;grid-row:1/3;margin:0}.of{align-self:end;text-align:left}.of h1{font-size:50px}.pr{justify-content:flex-start}.bt{align-self:start}.sv{grid-template-columns:1fr 1fr}.sp{grid-template-columns:repeat(3,1fr)}.end{display:grid;grid-template-columns:1fr 1fr;align-items:center}.im{height:440px;border-radius:0}}
@media(max-height:700px) and (max-width:819px){.cp,.one .cp{height:300px}}
@media(hover:hover) and (min-width:820px){.hint{display:none}.rail{padding-bottom:14px}.rail::-webkit-scrollbar{display:block;height:8px}.rail::-webkit-scrollbar-thumb{background:var(--teal);border-radius:8px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.tk,.cue path{animation:none}.f{transition:opacity .4s}}`;

const LEGAL = `
.lh{background:var(--dark);color:var(--iv);padding:calc(12px + env(safe-area-inset-top,0px)) 0 12px}.lh .w,.lg{max-width:800px;margin:0 auto}
.lg{padding:26px 18px 0;line-height:1.6}.lg h1{font-size:36px;font-weight:800}.lg h2{font-size:21px;font-weight:700;letter-spacing:-.01em;margin:26px 0 6px}.lg p{margin:10px 0}.lg ul,.lg ol{padding-left:22px;margin:8px 0}.lg li{margin:7px 0;overflow-wrap:anywhere}.lg li::marker{color:var(--teal)}.lg a{color:var(--teal);text-decoration:underline;text-underline-offset:3px}
.sm{background:#fff;border-radius:24px;padding:16px 18px;margin:14px 0}.lg .up{font-size:14px;color:var(--mut)}.lg .bk{display:inline-flex;align-items:center;min-height:52px;margin-top:16px;padding:0 26px;border-radius:60px;background:var(--lime);color:var(--dark);font-weight:700;text-decoration:none}`;

const min = (s: string) => s.replace(/\n+/g, '').replace(/\s*([{};,])\s*/g, '$1').replace(/;}/g, '}');
const B = min(BASE), H = min(HOME), L = min(LEGAL);
export const homeCss = (s: Settings) => vars(s.theme) + B + H;
export const legalCss = (s: Settings) => vars(s.theme) + B + L;
