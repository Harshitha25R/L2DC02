/* The learner's path: choices (BRIEF) and seeded content (CONTENT).
   All numbers are generated from seed + choices, so reopening gives the same week.
   Rules (tested on 1000 seeds, see README): durations are multiples of 5; homework is always the smallest total;
   class and fun totals differ by at least 10; fun is at least 90 min. Answers are always calculated, never typed in. */
(function(){
  var App = window.App, U = App.U;
  var P = App.Path = {};

  P.BRIEF = {
    personas: [
      { id: 'gamer',   name: 'The Gamer',   line: 'Adventure games after school', img: 'gamer' },
      { id: 'watcher', name: 'The Watcher', line: 'Videos, cartoons and music',   img: 'watcher' },
      { id: 'student', name: 'The Learner', line: 'Quizzes, drawing and playlists', img: 'student' },
      { id: 'social',  name: 'The Chatter', line: 'Friends, photos and calls',    img: 'social' }
    ],
    days: [
      { id: 'school',  name: 'A school day' },
      { id: 'weekend', name: 'A weekend day' }
    ]
  };
  P.CATS = {
    'class': { name: 'Class' },
    'home':  { name: 'Homework' },
    'fun':   { name: 'Fun' }
  };

  var POOL = {
    'class': [ { n: 'Online maths class', i: 'laptop' }, { n: 'Online English class', i: 'book' } ],
    'home':  [ { n: 'Digital worksheet', i: 'worksheet' } ],
    fun: {
      gamer:   [ { n: 'Jungle Jumper', i: 'controller' }, { n: 'Quantum Quest', i: 'bulb' }, { n: 'Game chat', i: 'chat' } ],
      watcher: [ { n: 'Funny video clips', i: 'video' }, { n: 'Cartoon episodes', i: 'tv' }, { n: 'Music videos', i: 'music' } ],
      student: [ { n: 'Quiz app', i: 'bulb' }, { n: 'Drawing app', i: 'palette' }, { n: 'Music playlist', i: 'music' } ],
      social:  [ { n: 'Chatting with friends', i: 'chat' }, { n: 'Photo sharing', i: 'camera' }, { n: 'Group video call', i: 'video' } ]
    }
  };
  var BASE = {
    school:  [510, 615, 930, 1020, 1110, 1200],
    weekend: [555, 660, 780, 900, 1020, 1140]
  };
  var CATS6 = ['class', 'class', 'home', 'fun', 'fun', 'fun'];
  var RANGE = { 'class': [40, 60], 'home': [30, 60], 'fun': [20, 55] };

  function totals(rows){
    var t = { 'class': 0, 'home': 0, 'fun': 0 };
    rows.forEach(function(r){ t[r.cat] += r.dur; });
    t.all = t['class'] + t.home + t.fun;
    return t;
  }
  function genRows(rnd, personaId, dayId){
    var cls = U.shuffle(POOL['class'], rnd), home = POOL.home[0], fun = U.shuffle(POOL.fun[personaId], rnd);
    var acts = [cls[0], cls[1], home, fun[0], fun[1], fun[2]];
    var base = BASE[dayId], rows = [];
    for (var i = 0; i < 6; i++){
      var cat = CATS6[i], start = base[i] + 5 * Math.floor(rnd() * 6);
      var nextAt = base[i + 1] != null ? base[i + 1] : 1320;
      var cap = Math.min(RANGE[cat][1], nextAt - start - 15);
      cap = Math.floor(cap / 5) * 5;
      var min = RANGE[cat][0];
      if (cap < min) return null;
      var dur = min + 5 * Math.floor(rnd() * ((cap - min) / 5 + 1));
      rows.push({ id: 'r' + i, act: acts[i].n, icon: acts[i].i, cat: cat, start: start, dur: dur, end: start + dur });
    }
    return rows;
  }
  function valid(rows){
    var t = totals(rows);
    return t.fun >= 90 && t.home < t['class'] && t.home < t.fun && Math.abs(t['class'] - t.fun) >= 10;
  }

  P.build = function(seed, personaId, dayId){
    var rnd = U.rng(U.hash(seed + '|' + personaId + '|' + dayId)), rows = null;
    for (var k = 0; k < 500; k++){
      var r = genRows(rnd, personaId, dayId);
      if (r && valid(r)){ rows = r; break; }
    }
    if (!rows) throw new Error('No valid week for seed ' + seed);
    var t = totals(rows);
    var heavy = t['class'] > t.fun ? 'class' : 'fun';
    var other = heavy === 'class' ? 'fun' : 'class';
    var gap = t.fun - t.home;
    return {
      persona: personaId, day: dayId, rows: rows, totals: t,
      heavy: heavy, other: other, gap: gap,
      maxCut: Math.floor(t.fun / 2 / 5) * 5,
      suggestCut: Math.max(15, Math.min(Math.floor(t.fun / 2 / 5) * 5, U.round5(t.fun * 0.3)))
    };
  };

  // Four comparison sentences, exactly one is true for the learner's own totals.
  P.reflection = function(c, seed){
    var rnd = U.rng(U.hash(seed + '|reflect|' + c.persona));
    var g = c.gap, alt = [g + 10, g + 20];
    if (g - 10 >= 5) alt.push(g - 10);
    if (g - 20 >= 5) alt.push(g - 20);
    alt = U.shuffle(alt, rnd).slice(0, 2);
    var cards = [
      { id: 'ok', text: 'I spent ' + g + ' more minutes on fun than on homework.' },
      { id: 'rev', text: 'I spent ' + g + ' more minutes on homework than on fun.' },
      { id: 'a1', text: 'I spent ' + alt[0] + ' more minutes on fun than on homework.' },
      { id: 'a2', text: 'I spent ' + alt[1] + ' more minutes on fun than on homework.' }
    ];
    return U.shuffle(cards, rnd);
  };

  // Week 2 follows the learner's own goal: fun total = week 1 fun minus the cut.
  P.week2 = function(seed, c, cut){
    var S = c.totals.fun - cut;
    var rnd = U.rng(U.hash(seed + '|w2|' + c.persona + '|' + cut));
    var names = U.shuffle(POOL.fun[c.persona], rnd), starts = [840, 1000, 1160], d = null;
    for (var k = 0; k < 400 && !d; k++){
      var d1 = 10 + 5 * Math.floor(rnd() * ((Math.min(S - 20, 100) - 10) / 5 + 1));
      var rest = S - d1;
      var d2 = 10 + 5 * Math.floor(rnd() * ((Math.min(rest - 10, 100) - 10) / 5 + 1));
      var d3 = S - d1 - d2;
      if (d1 >= 10 && d2 >= 10 && d3 >= 10 && d1 <= 100 && d2 <= 100 && d3 <= 100) d = [d1, d2, d3];
    }
    if (!d){ var q = Math.floor(S / 15) * 5; d = [q, q, S - 2 * q]; }
    var rows = d.map(function(dur, i){
      var st = starts[i] + 5 * Math.floor(rnd() * 5);
      return { id: 'w' + i, act: names[i].n, icon: names[i].i, start: st, dur: dur, end: st + dur };
    });
    return { rows: rows, fun: S };
  };

  P.content = function(){
    var d = App.State.d;
    if (!d.choice.persona || !d.choice.day) return null;
    var c = P.build(d.seed, d.choice.persona, d.choice.day);
    c.date = d.date;
    return c;
  };
})();
