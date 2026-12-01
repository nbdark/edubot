const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'data', 'users');
fs.mkdirSync(DIR, { recursive: true });
const cache = new Map();

for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.json')) continue;
  try { const u = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); cache.set(u.id, u); } catch {}
}

const fresh = (id) => ({
  id, name: null, bot: null, jid: null,
  days: {},            // { '2026-12-01': 7.5 }
  dailyGoal: 10,       // minimum hours per day
  goal: 0,             // total hours goal (0 = not set)
  examDate: null,
  todos: [], doneCount: 0, last: null, created: Date.now(),
});

const save = (u) => fs.writeFileSync(path.join(DIR, `${u.id}.json`), JSON.stringify(u, null, 1));
const user = (id) => { if (!cache.has(id)) { const u = fresh(id); cache.set(id, u); save(u); } return cache.get(id); };
const all = () => [...cache.values()];

module.exports = { user, save, all };
