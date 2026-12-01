const U = require('../lib/util');

module.exports = [
  {
    name: 'add', aliases: ['study', 'a'], category: 'Study', usage: '<hours>', desc: 'Ada padam karapu hours add karanna (e.g. .add 5)',
    run: async ({ reply, args, user }) => {
      const h = parseFloat(args[0]);
      if (!(h > 0) || h > 24) return reply('⚠️ Hours ekak denna. e.g. `.add 5` or `.add 2.5` (max 24)');
      const before = U.levelOf(U.xpOf(user));
      const d = U.today();
      user.days[d] = (user.days[d] || 0) + h;
      user.last = { date: d, h };
      const todayH = user.days[d], goal = user.dailyGoal || 10;
      const after = U.levelOf(U.xpOf(user));

      let t = `✅ *+${U.fmtH(h)}h* add una!\n\n📅 Ada: *${U.fmtH(todayH)}h* / ${goal}h\n${U.bar((todayH / goal) * 100)}\n`;
      if (todayH >= 15) t += `\n⭐ *15h+ STAR!* (Total stars: ${U.stars(user)})`;
      else if (todayH >= goal) t += `\n🎯 Daily goal complete! 15h wage giyoth ⭐ ekak.`;
      else t += `\n⏳ Goal ekata thawa ${U.fmtH(goal - todayH)}h`;
      if (user.goal > 0) t += `\n\n🎓 Total goal: ${U.fmtH(U.totalHours(user))}h / ${user.goal}h\n${U.bar((U.totalHours(user) / user.goal) * 100)}`;
      if (user.examDate) t += `\n\n${U.examText(user)}`;
      t += U.levelUp(before, after);
      await reply(t);
    },
  },
  {
    name: 'today', aliases: ['ada'], category: 'Study', desc: 'Ada padam karapu gana',
    run: async ({ reply, user }) => {
      const h = user.days[U.today()] || 0, goal = user.dailyGoal || 10;
      await reply(`📅 *Ada* (${U.today()})\n${U.fmtH(h)}h / ${goal}h\n${U.bar((h / goal) * 100)}${h >= 15 ? '\n⭐ 15h+ star!' : ''}`);
    },
  },
  {
    name: 'undo', category: 'Study', desc: 'Last add eka ayin karanna',
    run: async ({ reply, user }) => {
      if (!user.last) return reply('Undo karanna deyak nehe.');
      const { date, h } = user.last;
      user.days[date] = Math.max(0, (user.days[date] || 0) - h);
      user.last = null;
      await reply(`↩️ -${U.fmtH(h)}h ayin kala. ${date}: ${U.fmtH(user.days[date])}h`);
    },
  },
  {
    name: 'growth', aliases: ['progress'], category: 'Study', desc: 'Pase dawas 7 growth eka & hodaid kiyala',
    run: async ({ reply, user }) => {
      const goal = user.dailyGoal || 10;
      const dates = U.lastDates(7), prev = U.lastDates(14).slice(0, 7);
      const sum = (arr) => arr.reduce((a, d) => a + (user.days[d] || 0), 0);
      const week = sum(dates), before = sum(prev), avg = week / 7;
      const max = Math.max(goal * 1.5, ...dates.map((d) => user.days[d] || 0));

      let t = '📈 *Growth — last 7 days*\n\n';
      for (const d of dates) {
        const h = user.days[d] || 0;
        t += `${U.dayName(d)} ${d.slice(5)}  ${U.miniBar(h, max)} ${U.fmtH(h)}h${h >= 15 ? ' ⭐' : h >= goal ? ' ✅' : ''}\n`;
      }
      t += `\n📊 Week total: *${U.fmtH(week)}h*  (avg ${U.fmtH(avg)}h/day)`;
      if (before > 0) { const ch = ((week - before) / before) * 100; t += `\n${ch >= 0 ? '🔼' : '🔽'} Gaana wage: ${ch >= 0 ? '+' : ''}${Math.round(ch)}% (kalin sathiya ${U.fmtH(before)}h)`; }

      // streak of days meeting the daily goal
      let streak = 0, d = U.today();
      if ((user.days[d] || 0) < goal) d = U.addDays(d, -1);
      while ((user.days[d] || 0) >= goal) { streak++; d = U.addDays(d, -1); }
      t += `\n🔥 Streak: ${streak} day${streak === 1 ? '' : 's'}`;
      if (user.goal > 0) t += `\n\n🎓 Goal: ${U.fmtH(U.totalHours(user))}h / ${user.goal}h\n${U.bar((U.totalHours(user) / user.goal) * 100)}`;

      t += '\n\n';
      if (avg >= goal) t += '✅ *Hodai!* Daily goal eka hit karanawa. Mehemama yanna! 🔥';
      else if (avg >= goal * 0.7) t += '👍 *Hari*, but tikak wadi karanna oni. Goal eke ළඟයි!';
      else t += '⚠️ *Adui.* Dawasata ' + goal + 'h wath karanna try karanna.';
      await reply(t);
    },
  },
];
