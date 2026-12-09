/* Stage 6 - Plan a better week (Bloom: Create, Apply).
   Part 1: set a realistic goal: cut some fun minutes and move that time to homework (Create).
   Part 2: Week 2 follows the learner's own goal. Add up the new fun minutes from new start and end times (Apply to new data). */
(function(){
  var App = window.App, U = App.U, A = App.Assess, UI = App.UI, S = App.State;
  var STEPS = [5, 15], C, W2 = null, dc, db, dw;
  function left(n){ return n === 1 ? '1 try left.' : n + ' tries left.'; }
  function vals(){ return S.stage('goal').vals; }
  function cut(){ return vals().cut || 0; }
  function goalOk(a, b){ return a >= 15 && a <= C.maxCut && b >= 15 && b <= a; }

  function buildWeek2(ctx){
    W2 = App.Path.week2(S.d.seed, C, cut());
    var h = '';
    W2.rows.forEach(function(r){
      h += '<div class="wrow">' + UI.icon(r.icon, 'ico sm') + '<span class="t-task">' + r.act + '</span><span class="t-task wt">' +
           U.clock(r.start) + ' to ' + U.clock(r.end) + '</span></div>';
    });
    U.$('#w2rows').innerHTML = h;
  }

  App.Stages.goal = {
    id: 'goal', title: 'Plan a better week', bloom: 'Create',
    items: function(){ return [ { id: 'goal', max: 100, bloom: 'Create' }, { id: 'week2', max: 100, bloom: 'Apply' } ]; },

    mount: function(ctx){
      C = ctx.content; W2 = null;
      var w = ctx.work; w.className = 'work goal';
      w.innerHTML =
        '<div class="view v1"><div class="totstrip">' +
          ['class', 'home', 'fun'].map(function(k){
            return '<div class="tot"><span class="t-label">' + App.Path.CATS[k].name + '</span><span class="t-question">' + C.totals[k] + ' min</span></div>';
          }).join('') + '</div><div class="gcards">' +
          '<div class="panel gcard"><div class="t-question">Cut fun by</div><div id="gd-cut"></div></div>' +
          '<div class="panel gcard"><div class="t-question">Move to homework</div><div id="gd-move"></div></div>' +
          '<button class="btn t-cta" type="button" id="btnGoal">Set my goal</button>' +
        '</div></div>' +
        '<div class="view v2"><div class="panel w2"><div class="phead t-label">Week 2: fun entries</div><div id="w2rows"></div></div>' +
          '<div class="panel w2dial"><div class="t-label" id="gsum"></div><div class="t-question">Total fun time</div><div id="gd-w2"></div><button class="btn t-cta" type="button" id="btnW2">Check my total</button></div>' +
          '<div class="panel cmp" id="cmp"></div></div>';

      dc = UI.stepper({ id: 'gs-cut', val: vals().cut || 0, min: 0, max: 120, steps: STEPS, unit: 'min', onChange: function(v){ vals().cut = v; S.save(); ctx.refresh(); } });
      db = UI.stepper({ id: 'gs-move', val: vals().move || 0, min: 0, max: 120, steps: STEPS, unit: 'min', onChange: function(v){ vals().move = v; S.save(); ctx.refresh(); } });
      U.$('#gd-cut').appendChild(dc); U.$('#gd-move').appendChild(db);
      dw = UI.stepper({ id: 'gs-w2', val: vals().w2 || 0, min: 0, max: 240, steps: [5, 30], unit: 'min', onChange: function(v){ vals().w2 = v; S.save(); ctx.refresh(); } });
      U.$('#gd-w2').appendChild(dw);

      U.$('#btnGoal').addEventListener('click', function(){
        if (A.isDone('goal', 'goal')) return;
        var a = dc.get(), b = db.get();
        if (goalOk(a, b)){
          ctx.right('goal'); ctx.fb('A realistic goal: ' + a + ' minutes less fun, ' + b + ' minutes more homework.', 'ok');
        } else {
          var res = ctx.wrong('goal'), why;
          if (a < 15 || b < 15) why = 'Aim for at least 15 minutes, or nothing will change.';
          else if (a > C.maxCut) why = 'That cuts too much. Half of your fun time is the most you can cut.';
          else why = 'You can only move the time you cut.';
          if (res.reveal){
            vals().cut = C.suggestCut; vals().move = C.suggestCut; S.save();
            ctx.fb('The answer is shown: cut ' + C.suggestCut + ' minutes and move ' + C.suggestCut + ' to homework.', 'rev');
          } else ctx.fb(why + ' ' + left(res.left), 'no');
        }
        ctx.refresh();
      });
      U.$('#btnW2').addEventListener('click', function(){
        if (A.isDone('goal', 'week2') || !W2) return;
        var v = dw.get();
        if (v === W2.fun){ ctx.right('week2'); ctx.fb('Week 2 fun time: ' + W2.fun + ' minutes. Your plan worked.', 'ok'); }
        else {
          var res = ctx.wrong('week2');
          if (res.reveal) ctx.fb('The answer is shown: ' + W2.fun + ' minutes of fun in Week 2.', 'rev');
          else ctx.fb((v > W2.fun ? 'That is too much. ' : 'That is too little. ') + 'Find each duration, then add the three. ' + left(res.left), 'no');
        }
        ctx.refresh();
      });
      this.update();
    },

    update: function(){
      var g = A.item('goal', 'goal'), gd = g && g.done, w = A.item('goal', 'week2'), wd = w && w.done;
      var root = U.$('.work.goal'); root.classList.toggle('phase2', !!gd);
      if (gd){
        dc.set(cut()); db.set(vals().move || 0); dc.lock(true); db.lock(true);
        U.$('#btnGoal').disabled = true; U.$('#btnGoal').textContent = 'Goal set';
        if (!W2) buildWeek2();
        U.$('#gsum').textContent = 'My goal: ' + cut() + ' min less fun, ' + (vals().move || 0) + ' min more homework';
      }
      if (wd){
        dw.set(W2.fun); dw.lock(true); U.$('#btnW2').disabled = true; U.$('#btnW2').textContent = 'Checked';
        var before = C.totals.fun, after = W2.fun, mx = before;
        U.$('#cmp').innerHTML = '<div class="phead t-label">Your trail, week by week</div>' +
          '<div class="cbar"><span class="t-label">Week 1</span><i style="width:' + Math.round(560 * before / mx) + 'px"></i></div>' +
          '<div class="cbar"><span class="t-label">Week 2</span><i class="b2" style="width:' + Math.round(560 * after / mx) + 'px"></i></div>';
      }
    },

    step: function(){
      var gd = A.isDone('goal', 'goal');
      if (!gd){
        var a = dc.get(), b = db.get(), tgt = C.suggestCut, btn = null;
        btn = UI.stepTo('gs-cut', a, tgt, STEPS) || UI.stepTo('gs-move', b, tgt, STEPS);
        return {
          task: 'Set a goal: move time from fun to homework.',
          hint: btn ? 'Cut at least 15 minutes, no more than half your fun time, and move that time to homework.' : 'The goal is realistic. Press Set my goal.',
          pointer: { find: btn || '#btnGoal' }, progress: [0, 2]
        };
      }
      var task = 'Week 2: add up the fun minutes.';
      if (A.isDone('goal', 'week2')) return { task: task, hint: '', progress: [2, 2] };
      var cur = dw.get(), btn2 = UI.stepTo('gs-w2', cur, W2 ? W2.fun : 0, [5, 30]);
      return {
        task: task,
        hint: btn2 ? 'Work out how long each entry lasted, add the three, and set the dial.' : 'The dial is right. Press Check my total.',
        pointer: { find: btn2 || '#btnW2' }, progress: [1, 2]
      };
    }
  };
})();
