// Multi-user session manager: every connected WhatsApp number = one Baileys socket.
const fs = require('fs'), path = require('path');
const pino = require('pino');
const QRCode = require('qrcode');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } = require('@whiskeysockets/baileys');
const { handleMessages } = require('./handler');
const channels = require('./channels');

const DIR = path.join(__dirname, '..', 'sessions');
fs.mkdirSync(DIR, { recursive: true });
const sessions = new Map();

async function start(id, { number, mode } = {}) {
  const dir = path.join(DIR, id);
  fs.mkdirSync(dir, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(dir);
  const { version } = await fetchLatestBaileysVersion();

  let s = sessions.get(id);
  if (!s) {
    s = { id, status: 'starting', qr: null, pairCode: null, number: null, sock: null, stopped: false, startedAt: Date.now() };
    sessions.set(id, s);
    if (!state.creds.registered) setTimeout(() => { if (sessions.get(id)?.status !== 'online') remove(id); }, 4 * 60 * 1000);
  }
  const sock = makeWASocket({
    version, auth: state, logger: pino({ level: 'silent' }),
    browser: Browsers.ubuntu('Chrome'), printQRInTerminal: false,
    markOnlineOnConnect: false, syncFullHistory: false,
  });
  s.sock = sock;
  sock.ev.on('creds.update', saveCreds);

  if (!state.creds.registered && mode === 'pair' && number) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(number);
        s.pairCode = code.match(/.{1,4}/g).join('-'); s.status = 'waiting_pair';
      } catch (e) { s.status = 'error'; s.error = e.message; }
    }, 2500);
  }

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && mode !== 'pair') { s.qr = await QRCode.toDataURL(qr, { margin: 1, width: 300 }); s.status = 'waiting_qr'; }
    if (connection === 'open') {
      s.status = 'online'; s.qr = null; s.pairCode = null; s.connectedAt = Date.now();
      s.number = sock.user.id.split(':')[0].split('@')[0];
      console.log(`[bot] online: ${s.number} (${id})`);
      channels.subscribeAll(s).catch(() => {});
    }
    if (connection === 'close') {
      s.status = 'offline';
      if (s.stopped) return;
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) return remove(id);
      setTimeout(() => start(id, { number, mode }).catch(console.error), 3000);
    }
  });
  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify' || !s.number) return;
    handleMessages(s, messages).catch(console.error);
  });
  return s;
}

async function remove(id) {
  const s = sessions.get(id);
  if (s) {
    s.stopped = true;
    try { await s.sock?.logout(); } catch {}
    try { s.sock?.end(); } catch {}
    sessions.delete(id);
  }
  fs.rmSync(path.join(DIR, id), { recursive: true, force: true });
}

// restart every saved (already paired) session on boot
async function boot() {
  for (const id of fs.readdirSync(DIR)) {
    try {
      const creds = JSON.parse(fs.readFileSync(path.join(DIR, id, 'creds.json'), 'utf8'));
      if (creds.registered) await start(id);
      else fs.rmSync(path.join(DIR, id), { recursive: true, force: true });
    } catch { fs.rmSync(path.join(DIR, id), { recursive: true, force: true }); }
  }
}

const get = (id) => sessions.get(id);
const all = () => [...sessions.values()];
const online = () => all().filter((s) => s.status === 'online');

module.exports = { start, remove, boot, get, all, online };
