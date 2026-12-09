// Run: node tests/seed_test.js   (checks the data rules on 1000 seeds x 4 characters x 2 day types)
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = { window: {}, Math, console }; ctx.window.window = ctx.window; vm.createContext(ctx);
['js/util.js', 'js/path.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx));
const P = ctx.window.App.Path; let n = 0, fail = [];
const check = (c, m) => { if (!c) fail.push(m); };
for (let seed = 1; seed <= 1000; seed++) for (const p of P.BRIEF.personas) for (const d of P.BRIEF.days) {
  n++; const tag = seed + '/' + p.id + '/' + d.id; let c;
  try { c = P.build(seed, p.id, d.id); } catch (e) { fail.push(tag + ' build: ' + e.message); continue; }
  const t = c.totals;
  check(c.rows.length === 6, tag + ' rows');
  c.rows.forEach((r, i) => {
    check(r.dur % 5 === 0 && r.start % 5 === 0, tag + ' multiple of 5');
    check(r.end === r.start + r.dur, tag + ' end');
    if (i) check(r.start >= c.rows[i - 1].end + 10, tag + ' overlap/gap');
    check(r.end <= 1320, tag + ' too late');
  });
  const icons = c.rows.map(r => r.icon); check(new Set(icons).size === 6, tag + ' icons not unique');
  check(t.home < t['class'] && t.home < t.fun, tag + ' homework not smallest');
  check(Math.abs(t['class'] - t.fun) >= 10, tag + ' class/fun too close');
  check(t.fun >= 90 && c.maxCut >= 45 && c.suggestCut >= 15 && c.suggestCut <= c.maxCut, tag + ' goal band');
  const cards = P.reflection(c, seed); const texts = cards.map(x => x.text);
  check(new Set(texts).size === 4, tag + ' cards not distinct');
  check(cards.filter(x => x.id === 'ok').length === 1, tag + ' correct card');
  for (const cut of [15, 30, c.maxCut]) {
    const w = P.week2(seed, c, cut); const s = w.rows.reduce((a, r) => a + r.dur, 0);
    check(s === t.fun - cut, tag + ' week2 sum cut=' + cut);
    w.rows.forEach((r, i) => { check(r.dur >= 10 && r.dur <= 100 && r.dur % 5 === 0, tag + ' w2 dur'); if (i) check(r.start >= w.rows[i - 1].end + 10, tag + ' w2 overlap'); });
  }
}
console.log(n + ' cases, ' + fail.length + ' failures'); if (fail.length) { console.log(fail.slice(0, 10).join('\n')); process.exit(1); }
console.log('SEED TEST PASSED');
