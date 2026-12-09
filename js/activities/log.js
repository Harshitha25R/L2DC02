/* Stage 2 - Log the day (Bloom: Apply).
   The device history shows only a picture and a start time. The learner drags the right activity onto each entry,
   and the diary row fills in: Date, Time, Activity. */
(function(){
  var App = window.App, U = App.U, A = App.Assess, UI = App.UI;
  function left(n){ return n === 1 ? '1 try left.' : n + ' tries left.'; }
  var C;

  App.Stages.log = {
    id: 'log', title: 'Log the day', bloom: 'Apply',
    items: function(c){ return c.rows.map(function(r){ return { id: r.id, max: 30, bloom: 'Apply' }; }); },

    mount: function(ctx){
      C = ctx.content;
      var w = ctx.work; w.className = 'work log';
      var seed = App.State.d.seed;
      var hOrder = U.shuffle(C.rows, U.rng(U.hash(seed + '|hist')));
      var cOrder = U.shuffle(C.rows, U.rng(U.hash(seed + '|chips')));
      var h = '<div class="logtop"><div class="panel hist"><div class="phead t-label">Device history</div><div class="hgrid">';
      hOrder.forEach(function(r){
        h += '<div class="drop hent" tabindex="0" data-ent="' + r.id + '" id="e-' + r.id + '">' + UI.icon(r.icon, 'ico big') +
             '<span class="t-question tm">' + U.clock(r.start) + '</span></div>';
      });
      h += '</div></div><div class="panel diary"><div class="phead t-label">My diary</div>' +
           '<div class="drow dhead t-label"><span>Date</span><span>Time</span><span>Activity</span><span>Duration</span></div>';
      C.rows.forEach(function(r){
        h += '<div class="drow" data-row="' + r.id + '" id="dr-' + r.id + '"><span class="c-date"></span><span class="c-time"></span><span class="c-act"></span><span class="c-dur"></span></div>';
      });
      h += '</div></div><div class="pool row6">';
      cOrder.forEach(function(r){
        h += '<button class="chip act" type="button" data-chip="' + r.id + '" id="c-' + r.id + '">' + UI.icon(r.icon, 'ico sm') + '<span class="t-task">' + r.act + '</span></button>';
      });
      h += '</div>';
      w.innerHTML = h;
      UI.drag({
        root: w, items: '.act', targets: '.hent',
        canDrag: function(el){ return !el.classList.contains('placed'); },
        onDrop: function(chip, ent){
          var id = ent.getAttribute('data-ent');
          if (A.isDone('log', id)) return;
          if (chip.getAttribute('data-chip') === id){
            ctx.right(id);
            var r = C.rows.filter(function(x){ return x.id === id; })[0];
            ctx.fb('Logged: ' + r.act + ' at ' + U.clock(r.start) + '.', 'ok');
          } else {
            var res = ctx.wrong(id);
            if (res.reveal){
              var rr = C.rows.filter(function(x){ return x.id === id; })[0];
              ctx.fb('The answer is shown: this entry is ' + rr.act + '.', 'rev');
            } else ctx.fb('That activity does not match this picture. ' + left(res.left), 'no');
          }
          ctx.refresh();
        }
      });
      this.update();
    },

    update: function(){
      C.rows.forEach(function(r){
        var it = A.item('log', r.id), done = it && it.done;
        var row = U.$('#dr-' + r.id), ent = U.$('#e-' + r.id), chip = U.$('#c-' + r.id);
        row.classList.toggle('filled', !!done); row.classList.toggle('rev', !!(it && it.revealed));
        ent.classList.toggle('filled', !!done);
        chip.classList.toggle('placed', !!done);
        U.$('.c-date', row).textContent = done ? C.date : '';
        U.$('.c-time', row).textContent = done ? U.clock(r.start) : '';
        U.$('.c-act', row).textContent = done ? r.act : '';
        U.$('.c-dur', row).textContent = done ? '?' : '';
      });
    },

    step: function(){
      var n = 0, nxt = null;
      C.rows.forEach(function(r){ if (A.isDone('log', r.id)) n++; else if (!nxt) nxt = r; });
      var task = 'Match each activity to its entry in the device history.';
      if (!nxt) return { task: task, hint: '', progress: [n, 6] };
      return {
        task: task,
        hint: 'Drag ' + nxt.act + ' onto the entry that shows ' + U.clock(nxt.start) + '.',
        pointer: { find: '#c-' + nxt.id, to: '#e-' + nxt.id }, progress: [n, 6]
      };
    }
  };
})();
