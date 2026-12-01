const U = require('../lib/util');

const render = (user) => {
  const list = user.todos;
  if (!list.length) return '📝 To-do list eka හිස්. `.todo add <task>` kiyala danna.';
  const done = list.filter((t) => t.done).length;
  let t = '📝 *To-Do List*\n\n' + list.map((x, i) => `${i + 1}. ${x.done ? '✅ ~' + x.text + '~' : '⬜ ' + x.text}`).join('\n');
  t += `\n\n${U.bar((done / list.length) * 100)}  (${done}/${list.length})`;
  if (done === list.length) t += '\n\n🎉 *To-do list eka finish!* Clear karanna `.cleartodo`';
  return t;
};

module.exports = [
  {
    name: 'todo', aliases: ['todos', 'tasks'], category: 'Tasks', usage: '[add <task>]', desc: 'To-do list eka balanna / task add karanna',
    run: async ({ reply, args, text, user }) => {
      if (!args.length) return reply(render(user));
      const task = (args[0].toLowerCase() === 'add' ? args.slice(1) : args).join(' ').trim();
      if (!task) return reply('⚠️ `.todo add Maths past paper`');
      user.todos.push({ text: task, done: false });
      await reply(`➕ Add una: *${task}*\n\n${render(user)}`);
    },
  },
  {
    name: 'done', aliases: ['d'], category: 'Tasks', usage: '<no> [no...]', desc: 'Task eka done kiyala mark karanna',
    run: async ({ reply, args, user }) => {
      const nums = args.map(Number).filter((n) => n >= 1 && n <= user.todos.length);
      if (!nums.length) return reply('⚠️ e.g. `.done 2` or `.done 1 3`\n\n' + render(user));
      const before = U.levelOf(U.xpOf(user));
      let n = 0;
      for (const i of nums) { const t = user.todos[i - 1]; if (!t.done) { t.done = true; user.doneCount = (user.doneCount || 0) + 1; n++; } }
      const after = U.levelOf(U.xpOf(user));
      await reply(`✅ ${n} task done! (+${n * 5} XP)\n\n${render(user)}${U.levelUp(before, after)}`);
    },
  },
  {
    name: 'deltodo', aliases: ['del'], category: 'Tasks', usage: '<no>', desc: 'Task ekak ayin karanna',
    run: async ({ reply, args, user }) => {
      const i = parseInt(args[0]);
      if (!(i >= 1 && i <= user.todos.length)) return reply('⚠️ e.g. `.deltodo 2`');
      const [r] = user.todos.splice(i - 1, 1);
      await reply(`🗑️ Ayin kala: ${r.text}\n\n${render(user)}`);
    },
  },
  {
    name: 'cleartodo', category: 'Tasks', desc: 'Done wechcha tasks ayin karanna',
    run: async ({ reply, user }) => { user.todos = user.todos.filter((t) => !t.done); await reply(render(user)); },
  },
];
