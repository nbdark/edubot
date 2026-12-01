// Loads every .js file in /commands (except files starting with "_") and hot-reloads on change.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'commands');
let map = new Map(), list = [];

function load() {
  const m = new Map(), l = [];
  for (const f of fs.readdirSync(DIR)) {
    if (!f.endsWith('.js') || f.startsWith('_')) continue;
    const p = path.join(DIR, f);
    try {
      delete require.cache[require.resolve(p)];
      let mod = require(p);
      if (!Array.isArray(mod)) mod = [mod];
      for (const c of mod) {
        if (!c || !c.name || typeof c.run !== 'function') continue;
        l.push(c); m.set(c.name, c);
        (c.aliases || []).forEach((a) => m.set(a, c));
      }
    } catch (e) { console.error(`[commands] ${f} load wenne nehe:`, e.message); }
  }
  map = m; list = l;
  console.log(`[commands] ${l.length} commands loaded`);
}
load();
let t;
try { fs.watch(DIR, () => { clearTimeout(t); t = setTimeout(load, 300); }); } catch {}

module.exports = { get: (n) => map.get(n), list: () => list, reload: load };
