// Every day 6:00 AM (Sri Lanka time) -> send "exam ekata dawas" to every user who set an exam date.
const fs = require('fs'), path = require('path');
const db = require('./db'), manager = require('./manager');
const { today, addDays, examText, fmtH, TZ } = require('./util');
const FILE = path.join(__dirname, '..', 'data', 'scheduler.json');
let state = {}; try { state = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}

const hourNow = () => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }).format(new Date());

async function tick() {
  const date = today();
  if (hourNow() !== '06' || state.last === date) return;
  state.last = date; fs.writeFileSync(FILE, JSON.stringify(state));
  const y = addDays(date, -1);
  for (const u of db.all()) {
    if (!u.examDate || !u.jid) continue;
    const s = manager.get(u.bot);
    if (!s || s.status !== 'online') continue;
    const text = `🌅 *Good morning ${u.name || ''}!*\n\n${examText(u)}\n\n📚 Iye: ${fmtH(u.days[y] || 0)}h  |  Ada target: ${u.dailyGoal}h\nLet's go! 💪`;
    try { await s.sock.sendMessage(u.jid, { text }); } catch (e) { console.error('[6am]', e.message); }
    await new Promise((r) => setTimeout(r, 1500));
  }
}
setInterval(() => tick().catch(console.error), 30 * 1000);
module.exports = { tick };
