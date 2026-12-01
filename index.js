try { require('fs').readFileSync('.env', 'utf8').split('\n').forEach((l) => { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2]; }); } catch {}

const express = require('express');
const path = require('path');
const crypto = require('crypto');
const manager = require('./lib/manager');
const channels = require('./lib/channels');
const db = require('./lib/db');
require('./lib/scheduler');

const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- public: connect a bot ----------
app.post('/api/connect', async (req, res) => {
  try {
    const { mode, number } = req.body || {};
    if (mode === 'pair') {
      const n = String(number || '').replace(/\D/g, '');
      if (n.length < 8 || n.length > 15) return res.status(400).json({ error: 'Number eka country code ekka denna. e.g. 94771234567' });
      const ex = manager.get(n);
      if (ex && ex.status === 'online') return res.json({ id: n });
      if (ex) await manager.remove(n);
      await manager.start(n, { number: n, mode: 'pair' });
      return res.json({ id: n });
    }
    const id = 'qr' + crypto.randomBytes(5).toString('hex');
    await manager.start(id, { mode: 'qr' });
    res.json({ id });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/status/:id', (req, res) => {
  const s = manager.get(req.params.id);
  if (!s) return res.json({ status: 'expired' });
  res.json({ status: s.status, pairCode: s.pairCode, qr: s.qr, number: s.number, error: s.error });
});

// ---------- admin ----------
const auth = (req, res, next) => {
  const raw = Buffer.from((req.headers.authorization || '').split(' ')[1] || '', 'base64').toString();
  const i = raw.indexOf(':');
  if (i > -1 && raw.slice(0, i) === ADMIN_USER && raw.slice(i + 1) === ADMIN_PASS) return next();
  res.set('WWW-Authenticate', 'Basic realm="Study Bot Admin"').status(401).send('Login oni.');
};
app.use('/admin', auth);
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin', 'admin.html')));

app.get('/admin/api/status', (req, res) => {
  const users = db.all();
  res.json({
    uptime: process.uptime(),
    users: users.length,
    channels: channels.list(),
    bots: manager.all().map((s) => ({
      id: s.id, number: s.number, status: s.status, connectedAt: s.connectedAt || null,
      users: users.filter((u) => u.bot === s.id).length,
    })),
  });
});
app.post('/admin/api/channels', async (req, res) => {
  try {
    const on = manager.online()[0];
    if (!on) return res.status(400).json({ error: 'Online bot kenek nehe. Palaweni bot ekak connect karanna.' });
    const emojis = String(req.body.emojis || '').split(/\s+/).filter(Boolean);
    const ch = await channels.add(on.sock, req.body.link, emojis);
    for (const s of manager.online()) channels.subscribeAll(s).catch(() => {});
    res.json(ch);
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.post('/admin/api/channels/remove', (req, res) => res.json({ ok: channels.remove(req.body.jid) }));
app.post('/admin/api/bots/:id/remove', async (req, res) => { await manager.remove(req.params.id); res.json({ ok: true }); });

app.listen(PORT, () => {
  console.log(`🌐 http://localhost:${PORT}   (admin: /admin)`);
  manager.boot().catch(console.error);
  channels.startPolling(manager);
});
