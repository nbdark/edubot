// ✨ Aluth command ekak hadanna:
//   1. me file eka copy karala `commands/` ekata danna (file name eka "_" walin patan nogannna)
//   2. name / desc / run wenas karanna
//   3. save karanna — bot restart karanna oni nehe, auto set wenawa & menu ekatath enawa.
//
// ctx: { reply, args, text, user, sender, jid, sock, msg, isOwner, prefix, util, db, commands, session }
module.exports = {
  name: 'hello',            // .hello
  aliases: ['hi'],          // .hi
  category: 'General',      // menu eke kotasa
  desc: 'Hello kiyanawa',
  usage: '<name>',          // optional
  run: async ({ reply, text, user }) => {
    await reply(`Hello ${text || user.name || 'friend'}! 👋`);
  },
};
