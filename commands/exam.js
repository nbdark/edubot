const U = require('../lib/util');

module.exports = [
  {
    name: 'exam', category: 'Exam', usage: '[YYYY-MM-DD]', desc: 'Exam date set karanna / dawas kiyd balanna',
    run: async ({ reply, args, user }) => {
      if (args[0]) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(args[0]) || isNaN(Date.parse(args[0]))) return reply('⚠️ Date format: `.exam 2027-03-15`');
        user.examDate = args[0];
        return reply(`✅ Exam date set: *${args[0]}*\nHamadama udeta 6:00 ta (🇱🇰) dawas kiyala message ekak enawa.\n\n${U.examText(user)}`);
      }
      await reply(U.examText(user));
    },
  },
  {
    name: 'daily', category: 'Exam', usage: '<hours>', desc: 'Dawasata minimum hours set karanna (default 10)',
    run: async ({ reply, args, user }) => {
      const h = parseFloat(args[0]);
      if (!(h > 0) || h > 24) return reply('⚠️ e.g. `.daily 10`');
      user.dailyGoal = h; await reply(`✅ Daily target: *${h}h*`);
    },
  },
  {
    name: 'goal', category: 'Exam', usage: '<total hours>', desc: 'Total hours goal eka set karanna',
    run: async ({ reply, args, user }) => {
      const h = parseFloat(args[0]);
      if (!(h > 0)) return reply('⚠️ e.g. `.goal 2500`');
      user.goal = h; await reply(`🎓 Total goal: *${h}h*\n${U.bar((U.totalHours(user) / h) * 100)}`);
    },
  },
];
