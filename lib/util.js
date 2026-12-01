const TZ = 'Asia/Colombo';

// "2026-12-01" in Sri Lanka time
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
const addDays = (dateStr, n) => new Date(Date.parse(dateStr + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const diffDays = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const dayName = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
const lastDates = (n) => { const t = today(); return Array.from({ length: n }, (_, i) => addDays(t, -(n - 1 - i))); };

// [██████░░░░] 41%
const bar = (pct, len = 10) => {
  const p = Math.max(0, Math.min(100, pct || 0));
  const f = Math.round((p / 100) * len);
  return `[${'█'.repeat(f)}${'░'.repeat(len - f)}] ${Math.round(p)}%`;
};
const miniBar = (v, max, len = 10) => {
  const f = max > 0 ? Math.round(Math.max(0, Math.min(1, v / max)) * len) : 0;
  return '█'.repeat(f) + '░'.repeat(len - f);
};
const fmtH = (h) => (Math.round(h * 100) / 100).toString();

const totalHours = (u) => Object.values(u.days || {}).reduce((a, b) => a + b, 0);
const stars = (u) => Object.values(u.days || {}).filter((h) => h >= 15).length;

// ---- Levels (xp = hours*10 + finished todos*5) ----
const LEVELS = [
  ['Beginner 🌱', 0], ['Starter 📖', 100], ['Learner ✏️', 300], ['Hard Worker 💪', 700],
  ['Focused 🎯', 1500], ['Scholar 🎓', 3000], ['Achiever 🏆', 6000], ['Master 🔥', 10000],
  ['Legend 👑', 16000], ['Topper 🚀', 25000],
];
const xpOf = (u) => Math.floor(totalHours(u) * 10 + (u.doneCount || 0) * 5);
const levelOf = (xp) => {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][1]) i++;
  const cur = LEVELS[i][1], next = LEVELS[i + 1]?.[1];
  return { idx: i, name: LEVELS[i][0], xp, cur, next, pct: next ? ((xp - cur) / (next - cur)) * 100 : 100 };
};
const levelUp = (before, after) => (after.idx > before.idx ? `\n🆙 *LEVEL UP!* → Lv ${after.idx + 1} ${after.name}` : '');

// ---- Exam countdown text (used by .exam and the 6AM message) ----
const examDays = (u) => (u.examDate ? diffDays(today(), u.examDate) : null);
const examText = (u) => {
  const d = examDays(u);
  if (d === null) return '📅 Exam date eka set karala nehe. `.exam 2027-03-15` kiyala danna.';
  if (d < 0) return '📅 Exam eka iwarai. Next exam ekata `.exam <date>` danna.';
  if (d === 0) return '📅 *Ada exam eka!* 🍀 All the best!';
  const g = u.dailyGoal || 10;
  let t = `📅 Exam ekata thawa dawas: *${d}*`;
  if (d >= 250) t += `\n✅ Dawas 250+ thiyenawa → dawasata hours ${g} wath karanna.`;
  else t += `\n⚠️ Dawas 250 ta adui → dawasata hours ${g} ta wada wadi karanna.`;
  if (u.goal > 0) {
    const left = Math.max(0, u.goal - totalHours(u));
    t += `\n🎯 Goal eke thawa: ${fmtH(left)}h → dawasata *${fmtH(left / d)}h* wage oni`;
  }
  return t;
};

module.exports = { TZ, today, addDays, diffDays, dayName, lastDates, bar, miniBar, fmtH, totalHours, stars, LEVELS, xpOf, levelOf, levelUp, examDays, examText };
