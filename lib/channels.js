// Channels are managed ONLY from the admin panel (global, owner '*').
// Bots do NOT follow channels - they just react to new posts.
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'data', 'channels.json');
const DEFAULT_EMOJIS = ['👍', '❤️', '🔥', '😍', '🎉'];
let items = [];
try { items = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch {}
items = items.filter((c) => c.owner === '*');           // old per-user channels are dropped
const persist = () => fs.writeFileSync(FILE, JSON.stringify(items, null, 1));
const seen = new Set();

const parseCode = (link) => (String(link).match(/channel\/([A-Za-z0-9_-]+)/) || [])[1] || null;
const list = () => items;

// resolve link -> jid (no follow)
async function add(sock, link, emojis) {
  const code = parseCode(link);
  if (!code) throw new Error('Channel link eka waradi. (https://whatsapp.com/channel/xxxx)');
  const meta = await sock.newsletterMetadata('invite', code);
  const ch = { jid: meta.id, code, name: meta.name || code, emojis: emojis.length ? emojis : DEFAULT_EMOJIS, owner: '*' };
  items = items.filter((c) => c.jid !== ch.jid);
  items.push(ch); persist();
  return ch;
}
const remove = (jid) => { const b = items.length; items = items.filter((c) => c.jid !== jid); persist(); return b !== items.length; };

async function react(session, ch, serverId) {
  const key = `${session.number}:${ch.jid}:${serverId}`;
  if (seen.has(key)) return;
  seen.add(key); if (seen.size > 5000) seen.clear();
  const emoji = ch.emojis[Math.floor(Math.random() * ch.emojis.length)];
  await new Promise((r) => setTimeout(r, 1000 + Math.random() * 2500));
  try { await session.sock.newsletterReactMessage(ch.jid, String(serverId), emoji); }
  catch (e) { console.error('[channel react]', e.message); }
}

// live event (if WhatsApp pushes it to this socket)
async function onPost(session, m) {
  const ch = items.find((c) => c.jid === m.key.remoteJid);
  const id = m.key.server_id || m.newsletter_server_id;
  if (ch && id) await react(session, ch, id);
}

// no-follow mode: ask for latest posts every 20s and react to new ones
const lastSeen = new Map(); // `${bot}:${jid}` -> highest server id
async function poll(manager) {
  for (const s of manager.online()) for (const ch of items) {
    try {
      const r = await s.sock.newsletterFetchMessages('jid', ch.jid, 5);
      const arr = (Array.isArray(r) ? r : r?.messages || []).map((x) => Number(x.server_id || x.serverId || x.key?.server_id || x.id)).filter((n) => n > 0);
      if (!arr.length) continue;
      const k = `${s.id}:${ch.jid}`, max = Math.max(...arr);
      if (!lastSeen.has(k)) { lastSeen.set(k, max); continue; }   // first run = baseline, old posts skipped
      for (const id of arr.sort((a, b) => a - b)) if (id > lastSeen.get(k)) react(s, ch, id);
      lastSeen.set(k, Math.max(max, lastSeen.get(k)));
    } catch (e) { /* channel not reachable right now */ }
  }
}
function startPolling(manager) { setInterval(() => poll(manager).catch(() => {}), 20000); }

// subscribe to live updates only (this is NOT following)
async function subscribeAll(session) {
  for (const c of items) { try { await session.sock.subscribeNewsletterUpdates?.(c.jid); } catch {} }
}

module.exports = { DEFAULT_EMOJIS, list, add, remove, onPost, startPolling, subscribeAll, parseCode };
