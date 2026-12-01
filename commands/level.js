const U = require('../lib/util');

module.exports = [
  {
    name: 'level', aliases: ['me', 'profile'], category: 'Level', desc: 'Oyage level eka & stats',
    run: async ({ reply, user }) => {
      const lv = U.levelOf(U.xpOf(user));
      let t = `🏅 *${user.name || user.id}*\n\nLevel ${lv.idx + 1} • *${lv.name}*\n⚡ XP: ${lv.xp}${lv.next ? ' / ' + lv.next : ' (MAX)'}\n${U.bar(lv.pct)}\n`;
      t += `\n📚 Total: ${U.fmtH(U.totalHours(user))}h\n⭐ Stars (15h+): ${U.stars(user)}\n✅ Tasks done: ${user.doneCount || 0}`;
      await reply(t);
    },
  },
  {
    name: 'levels', category: 'Level', desc: 'Level okkoma balanna',
    run: async ({ reply, user }) => {
      const cur = U.levelOf(U.xpOf(user)).idx;
      const t = U.LEVELS.map(([n, x], i) => `${i === cur ? '👉' : i < cur ? '✅' : '🔒'} Lv ${i + 1} • ${n} — ${x} XP`).join('\n');
      await reply(`🪜 *Levels*\n_(1h = 10 XP, task done = 5 XP)_\n\n${t}`);
    },
  },
  {
    name: 'rank', aliases: ['top', 'leaderboard'], category: 'Level', desc: 'Rank list eka (top 10)',
    run: async ({ reply, user, db }) => {
      const all = db.all().map((u) => ({ u, xp: U.xpOf(u) })).filter((x) => x.xp > 0).sort((a, b) => b.xp - a.xp);
      if (!all.length) return reply('Thawama kawruth padam add karala nehe. `.add 3` kara balanna!');
      const medal = ['🥇', '🥈', '🥉'];
      let t = '🏆 *Rank List*\n\n';
      all.slice(0, 10).forEach((x, i) => {
        const lv = U.levelOf(x.xp);
        t += `${medal[i] || `${i + 1}.`} ${x.u.name || x.u.id.slice(-4).padStart(x.u.id.length, '•')} — Lv ${lv.idx + 1} • ${x.xp} XP • ${U.fmtH(U.totalHours(x.u))}h\n`;
      });
      const me = all.findIndex((x) => x.u.id === user.id);
      if (me >= 10) t += `\n…\nOyage rank: *#${me + 1}*`;
      await reply(t);
    },
  },
];
