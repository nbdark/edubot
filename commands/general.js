const { levelOf, xpOf } = require('../lib/util');
const started = Date.now();

module.exports = [
  {
    name: 'menu', aliases: ['help', 'm'], category: 'General', desc: 'Me menu eka',
    run: async ({ reply, commands, prefix, user }) => {
      const lv = levelOf(xpOf(user));
      const order = ['Study', 'Exam', 'Tasks', 'Level', 'Channel', 'General'];
      const cats = {};
      for (const c of commands) if (!c.hidden) (cats[c.category || 'Other'] ||= []).push(c);
      const names = Object.keys(cats).sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99);

      let t = `╭━━━〔 📚 *STUDY BOT* 〕━━━╮\n┃ 👤 ${user.name || user.id}\n┃ 🏅 Lv ${lv.idx + 1} • ${lv.name}\n┃ ⚡ XP ${lv.xp}\n╰━━━━━━━━━━━━━━━━━━━━╯\n`;
      for (const n of names) {
        t += `\n╭─「 *${n}* 」\n`;
        for (const c of cats[n]) t += `│ ▸ *${prefix}${c.name}*${c.usage ? ' ' + c.usage : ''}\n│    _${c.desc}_\n`;
        t += '╰──────────────\n';
      }
      t += `\n💡 Aluth command ekak hadanna: commands/ folder ekata file ekak danna.`;
      await reply(t);
    },
  },
  {
    name: 'ping', category: 'General', desc: 'Bot online da balanna',
    run: async ({ reply }) => {
      const s = Math.floor((Date.now() - started) / 1000);
      await reply(`🏓 Pong! Uptime: ${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`);
    },
  },
];
