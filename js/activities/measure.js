/* Stage 3 - Measure (Bloom: Apply).
   Each row shows a start and an end time. The learner sets the dial to the minutes in between, then stamps the row.
   The answer is calculated from the learner's own generated data (end - start). */
(function(){
  var App = window.App, U = App.U, A = App.Assess, UI = App.UI, S = App.State;
  var STEPS = [5, 15], C, ctxRef, dials = {};
  function left(n){ return n === 1 ? '1 try left.' : n + ' tries left.'; }
  function vals(){ return S.stage('measure').vals; }

  App.Stages.measure = {
    id: 'measure', title: 'Measure the minutes', bloom: 'Apply',
    items: function(c){ return c.rows.map(function(r){ return { id: 'd' + r.id, max: 30, bloom: 'Apply' }; }); },

    mount: function(ctx){
      C = ctx.content; ctxRef = ctx; dials = {};
      var w = ctx.work; w.className = 'work measure';
      var h = '<div class="mtable">';
      C.rows.forEach(function(r){
        h += '<div class="mrow" id="m-' + r.id + '" data-row="' + r.id + '">' +
             '<div class="mact">' + UI.icon(r.icon, 'ico sm') + '<span class="t-task">' + r.act + '</span></div>' +
             '<div class="mtime t-task"><span>' + U.clock(r.start) + '</span><i class="arr"></i><span>' + U.clock(r.end) + '</span></div>' +
             '<div class="mdial" id="md-' + r.id + '"></div>' +
             '<button class="btn t-cta small" type="button" id="stp-' + r.id + '">Stamp</button>' +
             '</div>';
      });
      h += '</div>';
      w.innerHTML = h;
      C.rows.forEach(function(r){
        var d = UI.stepper({
          id: 'sp-' + r.id, val: vals()[r.id] || 0, min: 0, max: 120, steps: STEPS, unit: 'min',
          onChange: function(v){ vals()[r.id] = v; S.save(); ctx.refresh(); }
        });
        dials[r.id] = d; U.$('#md-' + r.id).appendChild(d);
        U.$('#stp-' + r.id).addEventListener('click', function(){
          var iid = 'd' + r.id;
          if (A.isDone('measure', iid)) return;
          var v = d.get();
          if (v === r.dur){
            ctx.right(iid);
            ctx.fb(r.act + ' lasted ' + r.dur + ' minutes.', 'ok');
          } else {
            var res = ctx.wrong(iid);
            if (res.reveal){ ctx.fb('The answer is shown: ' + r.dur + ' minutes, from start to end.', 'rev'); }
            else ctx.fb((v > r.dur ? 'That is too long. ' : 'That is too short. ') + 'Count from the start time to the end time. ' + left(res.left), 'no');
          }
          ctx.refresh();
        });
      });
      this.update();
    },

    update: function(){
      C.rows.forEach(function(r){
        var it = A.item('measure', 'd' + r.id), done = it && it.done, row = U.$('#m-' + r.id);
        row.classList.toggle('filled', !!done); row.classList.toggle('rev', !!(it && it.revealed));
        if (done){ dials[r.id].set(r.dur); dials[r.id].lock(true); U.$('#stp-' + r.id).disabled = true; U.$('#stp-' + r.id).textContent = 'Stamped'; }
      });
    },

    step: function(){
      var n = 0, nxt = null;
      C.rows.forEach(function(r){ if (A.isDone('measure', 'd' + r.id)) n++; else if (!nxt) nxt = r; });
      var task = 'Work out how long each activity lasted, then stamp it.';
      if (!nxt) return { task: task, hint: '', progress: [n, 6] };
      var cur = dials[nxt.id].get(), btn = UI.stepTo('sp-' + nxt.id, cur, nxt.dur, STEPS);
      return {
        task: task,
        hint: btn ? 'Count the minutes from ' + U.clock(nxt.start) + ' to ' + U.clock(nxt.end) + ' and set the dial.' : 'The dial is right. Press Stamp.',
        pointer: { find: btn || '#stp-' + nxt.id }, progress: [n, 6]
      };
    }
  };
})();
