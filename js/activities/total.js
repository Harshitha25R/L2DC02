/* Stage 4 - Sort and total (Bloom: Apply, Analyse).
   Phase 1: drag each footprint into Class, Homework or Fun.  Phase 2: weigh each basket (add up its minutes).
   Totals are calculated from the learner's own measured durations. */
(function(){
  var App = window.App, U = App.U, A = App.Assess, UI = App.UI, S = App.State;
  var CATS = ['class', 'home', 'fun'], STEPS = [5, 30], C, dials = {};
  var WHY = {
    'class': 'Lessons you attend online are class time.',
    'home': 'Practice work done after lessons is homework.',
    'fun': 'Free-time apps belong in the fun basket.'
  };
  function left(n){ return n === 1 ? '1 try left.' : n + ' tries left.'; }
  function vals(){ return S.stage('total').vals; }
  function sorted(){ return C.rows.every(function(r){ return A.isDone('total', 's' + r.id); }); }

  App.Stages.total = {
    id: 'total', title: 'Sort and total', bloom: 'Apply',
    items: function(c){
      var l = c.rows.map(function(r){ return { id: 's' + r.id, max: 10, bloom: 'Apply' }; });
      CATS.forEach(function(k){ l.push({ id: 't_' + k, max: 40, bloom: 'Apply' }); });
      return l;
    },

    mount: function(ctx){
      C = ctx.content; dials = {};
      var w = ctx.work; w.className = 'work total';
      var order = U.shuffle(C.rows, U.rng(U.hash(App.State.d.seed + '|sort')));
      var h = '<div class="baskets">';
      CATS.forEach(function(k){
        h += '<div class="drop bask" tabindex="0" data-cat="' + k + '" id="b-' + k + '">' +
             '<div class="bhead">' + UI.obj('basket', 'bimg') + '<span class="t-question">' + App.Path.CATS[k].name + '</span></div>' +
             '<div class="tags" id="tg-' + k + '"></div>' +
             '<div class="weigh"><div id="wd-' + k + '"></div><button class="btn t-cta small" type="button" id="wg-' + k + '">Weigh</button></div></div>';
      });
      h += '</div><div class="pool row6" id="tpool">';
      order.forEach(function(r){
        h += '<button class="chip fp" type="button" data-chip="' + r.id + '" id="f-' + r.id + '">' + UI.icon(r.icon, 'ico sm') +
             '<span class="t-task">' + r.act + '<br><b>' + r.dur + ' min</b></span></button>';
      });
      h += '</div>';
      w.innerHTML = h;

      UI.drag({
        root: w, items: '.fp', targets: '.bask',
        canDrag: function(el){ return !el.classList.contains('placed'); },
        onDrop: function(chip, b){
          var id = chip.getAttribute('data-chip'), iid = 's' + id, cat = b.getAttribute('data-cat');
          var r = C.rows.filter(function(x){ return x.id === id; })[0];
          if (A.isDone('total', iid)) return;
          if (r.cat === cat){ ctx.right(iid); ctx.fb(r.act + ' goes in ' + App.Path.CATS[cat].name + '.', 'ok'); }
          else {
            var res = ctx.wrong(iid);
            if (res.reveal) ctx.fb('The answer is shown: ' + r.act + ' is ' + App.Path.CATS[r.cat].name + ' time.', 'rev');
            else ctx.fb(WHY[r.cat] + ' ' + left(res.left), 'no');
          }
          ctx.refresh();
        }
      });

      CATS.forEach(function(k){
        var d = UI.stepper({
          id: 'wd-' + k + '-s', val: vals()[k] || 0, min: 0, max: 240, steps: STEPS, unit: 'min',
          onChange: function(v){ vals()[k] = v; S.save(); ctx.refresh(); }
        });
        dials[k] = d; U.$('#wd-' + k).appendChild(d);
        U.$('#wg-' + k).addEventListener('click', function(){
          var iid = 't_' + k, total = C.totals[k];
          if (A.isDone('total', iid)) return;
          var v = d.get();
          if (v === total){ ctx.right(iid); ctx.fb(App.Path.CATS[k].name + ' came to ' + total + ' minutes.', 'ok'); }
          else {
            var res = ctx.wrong(iid);
            if (res.reveal) ctx.fb('The answer is shown: ' + total + ' minutes in ' + App.Path.CATS[k].name + '.', 'rev');
            else ctx.fb((v > total ? 'That is too much. ' : 'That is too little. ') + 'Add up every footprint in this basket. ' + left(res.left), 'no');
          }
          ctx.refresh();
        });
      });
      this.update();
    },

    update: function(){
      var all = sorted();
      U.$('.work.total').classList.toggle('phase2', all);
      C.rows.forEach(function(r){
        var it = A.item('total', 's' + r.id);
        U.$('#f-' + r.id).classList.toggle('placed', !!(it && it.done));
      });
      CATS.forEach(function(k){
        var h = '';
        C.rows.forEach(function(r){
          var it = A.item('total', 's' + r.id);
          if (r.cat === k && it && it.done) h += '<span class="tag">' + UI.icon(r.icon, 'ico xs') + '<b>' + r.dur + '</b></span>';
        });
        U.$('#tg-' + k).innerHTML = h;
        var ti = A.item('total', 't_' + k), done = ti && ti.done;
        U.$('#b-' + k).classList.toggle('filled', !!done);
        U.$('#b-' + k).classList.toggle('rev', !!(ti && ti.revealed));
        if (done){ dials[k].set(C.totals[k]); dials[k].lock(true); U.$('#wg-' + k).disabled = true; U.$('#wg-' + k).textContent = 'Weighed'; }
      });
    },

    step: function(){
      var n = 0, nxt = null;
      C.rows.forEach(function(r){ if (A.isDone('total', 's' + r.id)) n++; else if (!nxt) nxt = r; });
      if (nxt){
        return {
          task: 'Sort every footprint into the basket it belongs to.',
          hint: 'Drag ' + nxt.act + ' into the ' + App.Path.CATS[nxt.cat].name + ' basket.',
          pointer: { find: '#f-' + nxt.id, to: '#b-' + nxt.cat }, progress: [n, 9]
        };
      }
      var wn = 0, k = null;
      CATS.forEach(function(c){ if (A.isDone('total', 't_' + c)) wn++; else if (!k) k = c; });
      var task = 'Weigh each basket: add up its minutes.';
      if (!k) return { task: task, hint: '', progress: [9, 9] };
      var btn = UI.stepTo('wd-' + k + '-s', dials[k].get(), C.totals[k], STEPS);
      return {
        task: task,
        hint: btn ? 'Add the minutes of the footprints in the ' + App.Path.CATS[k].name + ' basket, then set the dial.' : 'The dial is right. Press Weigh.',
        pointer: { find: btn || '#wg-' + k }, progress: [6 + wn, 9]
      };
    }
  };
})();
