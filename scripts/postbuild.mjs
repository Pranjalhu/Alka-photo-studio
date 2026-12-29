// Next "standalone" output needs the static files copied next to its server.js
import fs from 'node:fs';
const D = '.next-build';
const cp = (a, b) => fs.existsSync(a) && fs.cpSync(a, b, { recursive: true });
fs.rmSync(`${D}/standalone/${D}/static`, { recursive: true, force: true });
cp(`${D}/static`, `${D}/standalone/${D}/static`);
cp('public', `${D}/standalone/public`);
console.log('postbuild: static files copied');
// The server only needs server.js, node_modules, public and its own build: never keep copies of data or old builds inside it
const KEEP = new Set(['server.js', 'package.json', 'node_modules', 'public', D]);
for (const f of fs.readdirSync(`${D}/standalone`)) if (!KEEP.has(f)) fs.rmSync(`${D}/standalone/${f}`, { recursive: true, force: true });
