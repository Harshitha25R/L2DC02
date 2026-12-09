/* Stage 1 - Set up your diary (Bloom: Understand).
   Drag each header onto the picture it belongs to. Two tiles are private details that never belong in a diary. */
(function(){
  var App = window.App, U = App.U, A = App.Assess, UI = App.UI;
  var EXP = ['date', 'time', 'activity', 'duration'];
  var LABEL = { date: 'Date', time: 'Time', activity: 'Activity', duration: 'Duration', password: 'Password', address: 'Home address' };
  var PIC = ['calendar', 'clock', 'pencil', 'stopwatch'];
  var SVG = {
    calendar: '<svg viewBox="0 0 80 80"><rect x="10" y="16" width="60" height="54" rx="8" fill="#fff" stroke="#1E2A4A" stroke-width="5"/><rect x="10" y="16" width="60" height="16" rx="6" fill="#C94F0E" stroke="#1E2A4A" stroke-width="5"/><path d="M26 6v14M54 6v14" stroke="#1E2A4A" stroke-width="5" stroke-linecap="round"/><path d="M24 46h8M38 46h8M52 46h8M24 58h8M38 58h8" stroke="#1E2A4A" stroke-width="5" stroke-linecap="round"/></svg>',
    clock: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="32" fill="#fff" stroke="#1E2A4A" stroke-width="5"/><path d="M40 20v21l14 8" fill="none" stroke="#1E2A4A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pencil: '<svg viewBox="0 0 80 80"><path d="M14 66l4-16L52 16l12 12-34 34z" fill="#FFC93C" stroke="#1E2A4A" stroke-width="5" stroke-linejoin="round"/><path d="M14 66l4-16 12 12z" fill="#fff" stroke="#1E2A4A" stroke-width="5" stroke-linejoin="round"/><path d="M52 16l6-6 12 12-6 6" fill="#E88" stroke="#1E2A4A" stroke-width="5" stroke-linejoin="round"/></svg>',
    stopwatch: '<svg viewBox="0 0 80 80"><circle cx="40" cy="44" r="27" fill="#fff" stroke="#1E2A4A" stroke-width="5"/><path d="M32 8h16M40 8v9M40 44V28" stroke="#1E2A4A" stroke-width="6" stroke-linecap="round"/><path d="M60 22l6-6" stroke="#1E2A4A" stroke-width="5" stroke-linecap="round"/></svg>'
  };
  var order;

  function left(n){ return n === 1 ? '1 try left.' : n + ' tries left.'; }

  App.Stages.setup = {
    id: 'setup', title: 'Set up your diary', bloom: 'Understand',
    items: function(){ return EXP.map(function(x, i){ return { id: 'h' + (i + 1), max: 30, bloom: 'Understand' }; }); },

    mount: function(ctx){
      var w = ctx.work; w.className = 'work setup';
      var rnd = U.rng(U.hash(App.State.d.seed + '|setup'));
      order = U.shuffle(['date', 'time', 'activity', 'duration', 'password', 'address'], rnd);
      var h = '<div class="page"><div class="page-head t-label">My diary page</div><div class="slotrow">';
      PIC.forEach(function(p, i){
        h += '<div class="drop slot" tabindex="0" data-slot="' + (i + 1) + '" id="s' + (i + 1) + '" aria-label="Header box ' + (i + 1) + '">' + SVG[p] + '<span class="fill t-question"></span></div>';
      });
      h += '</div><div class="ruled"><i></i><i></i><i></i><i></i></div></div><div class="pool row6">';
      order.forEach(function(t){
        h += '<button class="chip tile" type="button" data-tile="' + t + '" id="t-' + t + '"><span class="t-task">' + LABEL[t] + '</span></button>';
      });
      h += '</div>';
      w.innerHTML = h;
      UI.drag({
        root: w, items: '.tile', targets: '.slot',
        canDrag: function(el){ return !el.classList.contains('placed'); },
        onDrop: function(tile, slot){
          var k = +slot.getAttribute('data-slot'), iid = 'h' + k;
          if (A.isDone('setup', iid)) return;
          var t = tile.getAttribute('data-tile');
          if (t === EXP[k - 1]){
            ctx.right(iid);
            ctx.fb(LABEL[t] + ' belongs on every diary entry.', 'ok');
          } else {
            var r = ctx.wrong(iid);
            var msg = (t === 'password' || t === 'address')
              ? 'A diary never needs your ' + LABEL[t].toLowerCase() + '. Keep it private.'
              : 'That header fits a different picture.';
            if (r.reveal) ctx.fb('The answer is shown: ' + LABEL[EXP[k - 1]] + ' goes under this picture.', 'rev');
            else ctx.fb(msg + ' ' + left(r.left), 'no');
          }
          ctx.refresh();
        }
      });
      this.update();
    },

    update: function(){
      EXP.forEach(function(t, i){
        var k = i + 1, slot = U.$('#s' + k), it = A.item('setup', 'h' + k), done = it && it.done;
        slot.classList.toggle('filled', !!done);
        slot.classList.toggle('rev', !!(it && it.revealed));
        U.$('.fill', slot).textContent = done ? LABEL[t] : '';
        var tile = U.$('#t-' + t); if (tile) tile.classList.toggle('placed', !!done);
      });
    },

    step: function(){
      var k = 0;
      for (var i = 0; i < 4; i++) if (!A.isDone('setup', 'h' + (i + 1))){ k = i + 1; break; }
      var n = 0; for (var j = 1; j <= 4; j++) if (A.isDone('setup', 'h' + j)) n++;
      if (!k) return { task: 'Rule your diary page: give each picture its header.', hint: '', progress: [4, 4] };
      var t = EXP[k - 1];
      return {
        task: 'Rule your diary page: give each picture its header.',
        hint: 'Drag ' + LABEL[t] + ' onto the ' + PIC[k - 1] + ' box.',
        pointer: { find: '#t-' + t, to: '#s' + k }, progress: [n, 4]
      };
    }
  };
})();
