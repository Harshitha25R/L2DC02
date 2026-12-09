/* Scoring and Bloom's check.
   Each item has: max XP, a Bloom's level, wrong tries (max 3), done, revealed, points.
   Points: right on 1st try = 100%, 2nd = 60%, 3rd = 30%. After 3 wrong tries the answer is shown and the item scores 0. */
(function(){
  var App = window.App, S = App.State;
  var A = App.Assess = { PTS: [1, 0.6, 0.3], reg: {} };

  A.pointsFor = function(max, attempt){
    var f = A.PTS[attempt - 1];
    return Math.round(max * (f || 0));
  };
  // register the items of a stage (creates records on first use)
  A.register = function(sid, list){
    A.reg[sid] = list;
    var st = S.stage(sid);
    list.forEach(function(d){
      var it = st.items[d.id];
      if (!it) it = st.items[d.id] = { wrong: 0, done: false, revealed: false, pts: 0 };
      it.max = d.max; it.bloom = d.bloom;
    });
  };
  A.item = function(sid, iid){ return S.stage(sid).items[iid]; };
  A.isDone = function(sid, iid){ var it = A.item(sid, iid); return !!(it && it.done); };

  A.wrong = function(sid, iid){
    var it = A.item(sid, iid);
    if (it.done) return { reveal: false, left: 0 };
    it.wrong++;
    var reveal = it.wrong >= 3;
    if (reveal){ it.done = true; it.revealed = true; it.pts = 0; }
    S.save();
    return { reveal: reveal, left: Math.max(0, 3 - it.wrong) };
  };
  A.right = function(sid, iid){
    var it = A.item(sid, iid);
    if (it.done) return;
    it.pts = A.pointsFor(it.max, it.wrong + 1);
    it.done = true;
    S.save();
  };
  A.allDone = function(sid){
    var list = A.reg[sid] || [];
    return list.length > 0 && list.every(function(d){ return A.isDone(sid, d.id); });
  };
  A.complete = function(sid){
    if (!A.allDone(sid)) return false;
    S.stage(sid).passed = true;
    S.save();
    return true;
  };
  A.stageXp = function(sid){
    var st = S.d.stages[sid], t = 0;
    if (st) Object.keys(st.items).forEach(function(k){ t += st.items[k].pts || 0; });
    return t;
  };
  A.stageMax = function(sid){
    var st = S.d.stages[sid], t = 0;
    if (st) Object.keys(st.items).forEach(function(k){ t += st.items[k].max || 0; });
    return t;
  };
  A.xp = function(){
    var t = 0;
    Object.keys(S.d.stages).forEach(function(s){ t += A.stageXp(s); });
    return t;
  };
  A.maxXp = function(){
    var t = 0;
    Object.keys(S.d.stages).forEach(function(s){ t += A.stageMax(s); });
    return t;
  };

  // Bloom's profile: per level earned/max, first-try count
  A.LEVELS = ['Remember', 'Understand', 'Apply', 'Analyse', 'Evaluate', 'Create'];
  A.profile = function(){
    var lv = {};
    A.LEVELS.forEach(function(l){ lv[l] = { earned: 0, max: 0, n: 0, first: 0, revealed: 0 }; });
    Object.keys(S.d.stages).forEach(function(s){
      var its = S.d.stages[s].items;
      Object.keys(its).forEach(function(k){
        var it = its[k]; if (!it.bloom || !lv[it.bloom]) return;
        var L = lv[it.bloom];
        L.max += it.max; L.earned += it.pts || 0; L.n++;
        if (it.done && it.wrong === 0 && !it.revealed) L.first++;
        if (it.revealed) L.revealed++;
      });
    });
    var ap = lv.Apply;
    var idx = ap.max ? Math.round(100 * ap.earned / ap.max) : 0;
    var hints = 0;
    Object.keys(S.d.hints).forEach(function(k){ hints += S.d.hints[k]; });
    var band = 'Needs more practice applying the diary method';
    if (idx >= 80 && ap.revealed === 0) band = 'Applies the diary method independently';
    else if (idx >= 55) band = 'Applies the diary method with some support';
    return { levels: lv, applyIndex: idx, hints: hints, band: band };
  };
})();
