import type { Settings } from '../types';

// All JavaScript the public page needs (about 2 KB compressed, no framework).
// Written in old-style JS on purpose: it also runs in outdated Facebook/Instagram in-app browsers.
const CORE = `
var W=window,D=document,q=function(s){return D.querySelector(s)};
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}return null}
function rnd(n){var r='';while(r.length<n)r+='abcdefghijklmnopqrstuvwxyz0123456789'.charAt(Math.floor(Math.random()*36));return r}
function after(f,ms){if(D.readyState==='complete')setTimeout(f,ms);else W.addEventListener('load',function(){setTimeout(f,ms)})}
function send(u,b){try{if(navigator.sendBeacon&&navigator.sendBeacon(u,b?new Blob([b],{type:'text/plain'}):undefined))return}catch(e){}try{fetch(u,{method:'POST',body:b,keepalive:true})}catch(e){}}
var hero=q('#hero'),st=q('#stg'),fr=st?st.querySelectorAll('.f'):[],N=fr.length,i=0,tm=0,seen=true;
function show(e){var x=e.querySelectorAll('[data-srcset],[data-src]');for(var j=0;j<x.length;j++){var a=x[j],s=a.getAttribute('data-srcset'),u=a.getAttribute('data-src');if(s){a.setAttribute('srcset',s);a.removeAttribute('data-srcset')}if(u){a.setAttribute('src',u);a.removeAttribute('data-src')}}}
var hb=st?st.querySelectorAll('.sg i'):[];
function ready(k){var m=fr[k].querySelector('img');return m&&m.complete&&m.naturalWidth}
function go(d){var t=(i+d+N)%N,back=N===2?i===1:d<0;if(!ready(t)){show(fr[t]);arm();return}i=t;st.className='stg '+(back?'bk':'fw');
for(var k=0;k<N;k++){var o=(k-i+N)%N;fr[k].className='f'+(o===0?' a':N===2?(i===1?' p':' n'):o===1?' n':o===N-1?' p':'');if(hb[k])hb[k].className=k<=i?'on':''}arm()}
function arm(){clearTimeout(tm);if(N>1&&seen&&D.visibilityState!=='hidden')tm=setTimeout(function(){go(1)},3000)}
if(N>1){
after(function(){for(var k=0;k<N;k++)show(fr[k])},150);
var x0=null,mv=0;st.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;mv=0},{passive:true});
st.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>30){mv=Date.now();go(d<0?1:-1)}},{passive:true});
st.addEventListener('click',function(){if(Date.now()-mv>500)go(1)});
arm()}
var sb=q('#sb'),en=q('#end'),v={};
if('IntersectionObserver' in W){
var io=new IntersectionObserver(function(r){for(var k=0;k<r.length;k++)v[r[k].target.id||'bt']=r[k].isIntersecting;
var s=v.hero!==false;if(s!==seen){seen=s;hero.classList.toggle('z',!seen);arm()}if(sb)sb.classList.toggle('on',v.bt===false&&!v.end)},{threshold:.1});
var bt=q('.hero .bt');io.observe(hero);if(bt)io.observe(bt);if(en)io.observe(en)}
var cs=D.querySelectorAll('.c'),on=[];
function has(c){for(var k=0;k<on.length;k++)if(on[k]===c)return k;return -1}
function turn(c){var p=c.querySelectorAll('.i'),g=c.querySelectorAll('.sg i'),k=0;if(p.length<2)return;while(k<p.length&&!/ on/.test(p[k].className))k++;
var n=(k+1)%p.length,m=p[n].querySelector('img');if(!m||!m.complete||!m.naturalWidth)return;
for(var j=0;j<p.length;j++){p[j].className=j===n?'i on':'i';if(g[j])g[j].className=j<=n?'on':''}}
if(cs.length&&'IntersectionObserver' in W){
var co=new IntersectionObserver(function(r){for(var k=0;k<r.length;k++){var c=r[k].target,h=has(c);if(r[k].isIntersecting){show(c);if(h<0)on.push(c)}else if(h>=0)on.splice(h,1)}},{threshold:.35});
var ce=new IntersectionObserver(function(r){for(var k=0;k<r.length;k++)if(r[k].isIntersecting){var x=r[k].target.querySelector('.i');if(x)show(x);ce.unobserve(r[k].target)}},{rootMargin:'900px 400px'});
after(function(){for(var k=0;k<cs.length;k++){ce.observe(cs[k]);co.observe(cs[k])}},200);
setInterval(function(){if(D.visibilityState!=='hidden')for(var k=0;k<on.length;k++)turn(on[k])},2600)}
else for(var cj=0;cj<cs.length;cj++)show(cs[cj]);
var sid=ss('as_sid');if(!sid||!/^[a-z0-9]{10}$/.test(sid)){sid=rnd(10);ss('as_sid',sid)}
after(function(){send('/api/hit?s='+sid)},50);
var pn=0,pt=setInterval(function(){if(D.visibilityState==='visible'){send('/api/ping?s='+sid);if(++pn>40)clearInterval(pt)}},25000);
D.addEventListener('visibilitychange',function(){arm();if(D.visibilityState==='visible'&&pn<=40)send('/api/ping?s='+sid)});
`;

// Meta Pixel: its script is heavy (~200 KB), so it is fetched only after the page has opened, or at the first touch.
// Events before that wait in the queue and are sent as soon as it loads.
const pixel = (id: string) => `
var fq=function(){},ld=false;
(function(){if(W.fbq){fq=W.fbq;ld=true;return}
var n=W.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!W._fbq)W._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];fq=n})();
function px(){if(ld)return;ld=true;var t=D.createElement('script');t.async=!0;t.src='https://connect.facebook.net/en_US/fbevents.js';D.head.appendChild(t)}
fq('init','${id}');fq('track','PageView');
W.addEventListener('touchstart',px,{passive:true,once:true});W.addEventListener('scroll',px,{passive:true,once:true});
after(function(){W.requestIdleCallback?requestIdleCallback(px,{timeout:2000}):setTimeout(px,900)},500);
function lead(k){if(ss('as_lead')!=='1'){ss('as_lead','1');fq('track','Lead',{content_name:k})}px();return W.fbq&&W.fbq.callMethod?150:500}
`;
const NO_PIXEL = 'function lead(){return 0}';

// Purchase tracking code, only when switched on in the admin panel (the bot must support it)
const REF = `
var ref=ss('as_ref');if(!ref||!/^[a-z0-9]{8}$/.test(ref)){ref=rnd(8);ss('as_ref',ref)}
var fb='';try{fb=new URLSearchParams(location.search).get('fbclid')||'';if(fb)localStorage.setItem('as_fbc','fb.1.'+Date.now()+'.'+fb)}catch(e){}
function ck(n){var m=D.cookie.match('(?:^|; )'+n+'=([^;]*)');return m?decodeURIComponent(m[1]):''}
function saveRef(){if(ss('as_rs')===ref)return;ss('as_rs',ref);var c=ck('_fbc');if(!c){try{var l=localStorage.getItem('as_fbc')||'';if(l&&Date.now()-(+l.split('.')[2]||0)<6048e5)c=l}catch(e){}}send('/api/ref?c='+ref,JSON.stringify({fbc:c,fbp:ck('_fbp'),url:location.href.split('#')[0]}))}
function addRef(s){var n=s?s+'-r'+ref:'r'+ref;return n.length>64?s:n}
`;
const NO_REF = "var ref='';function saveRef(){}function addRef(s){return s}";

// Bot buttons open the Telegram APP directly (Instagram/Facebook browsers would otherwise show the slow t.me page first):
//   Android -> intent:// link with automatic fallback to t.me ; iPhone -> tg:// and t.me if the app did not open.
// The click is still counted on our server in the background.
const TAPS = `
var ua=navigator.userAgent||'',isA=/Android/i.test(ua),isI=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),busy=0;
function openTg(tg,href){
var p=tg.split('|'),s=addRef(p[1]||''),qs='domain='+p[0]+(s?'&start='+encodeURIComponent(s):''),web='https://t.me/'+p[0]+(s?'?start='+encodeURIComponent(s):'');
try{fetch(href,{redirect:'manual',keepalive:true,credentials:'same-origin',cache:'no-store'}).catch(function(){})}catch(e){}
var gone=false;function g(){if(D.visibilityState==='hidden')gone=true}
D.addEventListener('visibilitychange',g);W.addEventListener('pagehide',function(){gone=true});W.addEventListener('blur',function(){gone=true});
setTimeout(function(){busy=0;if(!gone&&D.visibilityState==='visible')location.href=web},1700);
location.href=isA?'intent://resolve?'+qs+'#Intent;scheme=tg;S.browser_fallback_url='+encodeURIComponent(web)+';end':'tg://resolve?'+qs}
D.addEventListener('click',function(e){
var a=e.target&&e.target.closest?e.target.closest('a[href^="/go/"],a[href^="/album/"]'):null;
if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
e.preventDefault();if(busy&&Date.now()-busy<1500)return;busy=Date.now();
var h=a.getAttribute('href'),k=h.indexOf('/album/')===0?'album':decodeURIComponent(h.split('/')[2]||''),w=lead(k),tg=a.getAttribute('data-tg');
saveRef();if(ref)h+='?r='+ref;
var f=function(){if(tg&&(isA||isI))openTg(tg,h);else location.href=h};
if(w)setTimeout(f,w);else f()},true);
W.addEventListener('pageshow',function(){busy=0});
`;

const min = (s: string) => s.replace(/\n+/g, '\n').trim();
export function clientScript(s: Settings) {
  const t = s.tracking;
  return `(function(){${min(CORE)}\n${t.pixelId ? min(pixel(t.pixelId)) : NO_PIXEL}\n${t.ref ? min(REF) : NO_REF}\n${min(TAPS)}})()`;
}
