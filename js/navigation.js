/* Navigation: screens (intro, brief, certificate, project page) and the six stages in play order.
   Stage contract (one step() feeds the task line, hint text, hint hand and progress):
     { id, title, bloom, items(c) -> [{id,max,bloom}], mount(ctx), update(), step() -> {task, hint, pointer:{find,to}, progress:[done,total]} }  */
(function(){
  var App = window.App, U = App.U, S = App.State, A = App.Assess;
  var N = App.Nav = { cur: null, ctx: null, kind: null, pending: false };

  App.Stages = App.Stages || {};
  App.Screens = App.Screens || {};
  N.ORDER = ['setup', 'log', 'measure', 'total', 'reflect', 'goal'];

  N.curId = function(){ return N.kind === 'stage' ? N.cur.id : null; };
  N.step = function(){ return N.cur && N.cur.step ? N.cur.step() : null; };
  N.content = function(){ return App.Path.content(); };

  function wrapStage(root, st){
    var avatar = S.d.choice.persona ? '<img class="avatar" src="Assets/Images/Characters/' + S.d.choice.persona + '.webp" alt="">' : '';
    root.innerHTML = '<div class="taskbar">' + avatar + '<div class="t-task" id="task"></div></div><div class="work" id="work"></div><div class="fb" id="fb"></div>';
    return U.$('#work', root);
  }

  N.chrome = function(){
    var step = N.step();
    var t = U.$('#task'), txt = step && step.task ? step.task : '';
    if (t) t.textContent = txt;
    var hk = null; (window.HEADINGS || []).some(function(h){ if (h.match === txt){ hk = h.key; return true; } return false; });
    if (hk !== N.lastRead){ N.lastRead = hk; App.Guide.read(hk); }
    if (N.kind === 'stage'){
      var i = N.ORDER.indexOf(N.cur.id);
      Sh().progress(i, N.ORDER.length, 'Stage ' + (i + 1) + ' of ' + N.ORDER.length + ': ' + N.cur.title);
    } else Sh().progress(0, 0, '');
    Sh().updateXp();
    Sh().refreshHint();
  };
  function Sh(){ return App.Shell; }

  function nextBtn(show, enabled, label){
    var b = U.$('#bNext'); b.hidden = !show; b.disabled = !enabled; b.classList.remove('ready');
    if (label) b.textContent = label;
  }

  N.go = function(name, opts){
    var main = U.$('#main');
    Sh().closeHint(); N.lastRead = undefined;
    App.UI.clearSelection(); U.$('#mission').hidden = true; N.pending = false;
    var scr = App.Screens[name]; if (!scr) return;
    main.className = '';
    N.kind = 'screen'; N.cur = scr; S.d.screen = name; S.save();
    U.$('#ttl').textContent = 'Footprint Trail';
    nextBtn(false, false);
    var content = N.content();
    N.ctx = { id: name, content: content, refresh: N.refresh, sfx: Sh().sfx, fb: App.UI.fb };
    if (scr.bar){ N.ctx.work = wrapStage(main, null); } else { main.innerHTML = ''; N.ctx.work = main; }
    scr.mount(N.ctx);
    N.chrome();
  };

  N.startStage = function(i){
    var st = App.Stages[N.ORDER[i]]; if (!st) return;
    Sh().closeHint(); N.lastRead = undefined; App.UI.clearSelection(); U.$('#mission').hidden = true; N.pending = false;
    N.kind = 'stage'; N.cur = st; S.d.screen = 'stage'; S.d.stageIdx = i; S.save();
    U.$('#ttl').textContent = st.title;
    var c = N.content(); S.stage(st.id);
    A.register(st.id, st.items(c));
    var main = U.$('#main'); main.className = '';
    var work = wrapStage(main);
    var passed = S.stage(st.id).passed;
    N.ctx = {
      id: st.id, content: c, work: work, refresh: N.refresh, sfx: Sh().sfx, fb: App.UI.fb,
      right: function(iid){ A.right(st.id, iid); Sh().sfx('ok'); },
      wrong: function(iid){ var r = A.wrong(st.id, iid); Sh().sfx('no'); return r; }
    };
    st.mount(N.ctx);
    nextBtn(true, passed, i === N.ORDER.length - 1 ? 'Finish' : 'Next');
    N.chrome();
    if (!passed && A.allDone(st.id)) N.checkDone();     // resume right after the last answer
    else if (!passed) App.Guide.say('n_' + st.id);
  };

  N.refresh = function(){
    if (N.cur && N.cur.update) N.cur.update();
    N.chrome();
    if (N.kind === 'stage') N.checkDone();
  };

  N.checkDone = function(){
    var st = N.cur, sid = st.id;
    if (S.stage(sid).passed || N.pending || !A.allDone(sid)) return;
    N.pending = true;
    setTimeout(function(){
      if (N.cur !== st) return;
      A.complete(sid);
      Sh().closeHint();
      Sh().updateXp();
      Sh().mission({ xp: A.stageXp(sid), bloom: st.bloom });
      N.chrome();
    }, 1100);
  };

  N.next = function(){
    if (N.kind !== 'stage') return;
    if (!S.stage(N.cur.id).passed) return;
    var i = N.ORDER.indexOf(N.cur.id);
    if (i < N.ORDER.length - 1) N.startStage(i + 1); else N.go('cert');
  };

  N.resume = function(){
    var d = S.d;
    if (d.screen === 'stage' && d.choice.persona) N.startStage(d.stageIdx || 0);
    else if ((d.screen === 'cert' || d.screen === 'page') && d.choice.persona) N.go(d.screen);
    else if (d.screen === 'brief') N.go('brief');
    else N.go('intro');
  };
})();
