/* Saved state. Every storage call is wrapped: a blocked store never stops the learner. */
(function(){
  var App = window.App;
  var KEY = 'ulipsu.L2DC02.footprint.v1', mem = null;
  var S = App.State = { d: null };

  S.fresh = function(){
    var now = new Date();
    return {
      v: 1,
      seed: Math.floor(Math.random() * 2147483646) + 1,
      screen: 'intro',            // intro | brief | stage | cert | page
      stageIdx: 0,
      choice: { persona: null, day: null },
      stages: {},
      hints: {},
      sound: true,
      cert: { name: '', cls: '', school: '' },
      date: ('0' + now.getDate()).slice(-2) + '/' + ('0' + (now.getMonth() + 1)).slice(-2)
    };
  };
  S.load = function(){
    var raw = null, d = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) {}
    if (!raw && mem) raw = mem;
    try { d = raw ? JSON.parse(raw) : null; } catch (e) { d = null; }
    S.d = (d && d.v === 1) ? d : S.fresh();
    return S.d;
  };
  S.save = function(){
    var s = JSON.stringify(S.d);
    mem = s;
    try { window.localStorage.setItem(KEY, s); } catch (e) {}
  };
  S.reset = function(){
    mem = null;
    try { window.localStorage.removeItem(KEY); } catch (e) {}
    S.d = S.fresh();
    S.save();
  };
  S.stage = function(id){
    var st = S.d.stages[id];
    if (!st) st = S.d.stages[id] = { passed: false, items: {}, vals: {} };
    return st;
  };
})();
