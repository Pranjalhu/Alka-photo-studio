// Load test:  node loadtest/run.mjs [address] [users] [seconds]
// The word "autocannon" in the user-agent keeps this traffic out of the real stats.
import autocannon from 'autocannon';
const url = process.argv[2] || 'http://127.0.0.1:3041';
const connections = Number(process.argv[3]) || 200, duration = Number(process.argv[4]) || 15;
const headers = { 'user-agent': (process.env.UA || 'Mozilla/5.0 (Linux; Android 13; wv) Chrome/120 Mobile Safari/537.36 Instagram autocannon-loadtest'), 'accept-encoding': 'gzip', accept: 'image/avif,image/webp,*/*' };
const run = (title, requests) => new Promise((ok, no) => autocannon({ url, connections, duration, timeout: 20, headers, requests }, (e, r) => {
  if (e) return no(e);
  const bad = r.errors + r.timeouts + r['4xx'] + r['5xx'];
  console.log(`${title.padEnd(16)} ${String(Math.round(r.requests.average)).padStart(6)}/sec | avg ${r.latency.average}ms, p99 ${r.latency.p99}ms | total ${r.requests.total}, failed ${bad}`);
  ok(bad);
}));
console.log(`${url} : ${connections} users together, ${duration}s each`);
let bad = 0;
const post = (path) => ({ method: 'POST', path });
bad += await run('Page', [{ path: '/?fbclid=test' }]);
bad += await run('Main photo', [{ path: '/img/480/apsgreen1-f471266240.avif' }]);
bad += await run('Visit counter', [post('/api/hit?s=loadtest01')]);
bad += await run('Join Now', [{ path: '/go/buy' }]);
bad += await run('Real visit mix', [{ path: '/' }, { path: '/img/480/apsgreen1-f471266240.avif' }, { path: '/img/480/apsblack1-f492233159.avif' }, post('/api/hit?s=loadtest01'), post('/api/ping?s=loadtest01'), { path: '/privacy-policy' }, { path: '/album/trending' }, { path: '/go/buy' }]);
console.log(bad ? `FAILED: ${bad} requests` : 'OK: 0 failed');
process.exit(bad ? 1 : 0);
