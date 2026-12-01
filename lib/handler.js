const commands = require('./loader');
const db = require('./db');
const channels = require('./channels');
const util = require('./util');
const PREFIX = process.env.PREFIX || '.';

const getText = (m) => {
  const x = m.message?.ephemeralMessage?.message || m.message;
  if (!x) return '';
  return x.conversation || x.extendedTextMessage?.text || x.imageMessage?.caption || x.videoMessage?.caption || '';
};

async function handleMessages(session, msgs) {
  for (const m of msgs) {
    try {
      const jid = m.key?.remoteJid;
      if (!jid || jid === 'status@broadcast') continue;
      if (jid.endsWith('@newsletter')) { await channels.onPost(session, m); continue; }

      const text = getText(m).trim();
      if (!text.startsWith(PREFIX)) continue;
      const [name, ...args] = text.slice(PREFIX.length).trim().split(/\s+/);
      const cmd = commands.get((name || '').toLowerCase());
      if (!cmd) continue;

      const fromMe = !!m.key.fromMe;
      const senderJid = fromMe ? `${session.number}@s.whatsapp.net` : (m.key.participant || jid);
      const sender = senderJid.split('@')[0];
      const user = db.user(sender);
      user.bot = session.id; user.jid = senderJid;
      if (!user.name && m.pushName) user.name = m.pushName;

      const reply = (t) => session.sock.sendMessage(jid, { text: t }, { quoted: m });
      const ctx = {
        sock: session.sock, session, msg: m, jid, sender, senderJid, args, text: args.join(' '),
        prefix: PREFIX, user, db, util, reply, commands: commands.list(),
        isOwner: fromMe || sender === session.number,
      };
      try { await cmd.run(ctx); db.save(user); }
      catch (e) { console.error(`[cmd ${cmd.name}]`, e); await reply('❌ Error: ' + e.message); }
    } catch (e) { console.error('[handler]', e); }
  }
}
module.exports = { handleMessages };
