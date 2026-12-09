/* Stage 5 - Read your trail (Bloom: Analyse, Evaluate).
   Part 1: tap the pile of footprints that is tallest (draws a conclusion from the learner's own data).
   Part 2: drag the one true sentence onto the diary note, judged against the learner's totals. */
(function(){
  var App = window.App, U = App.U, A = App.Assess, UI = App.UI, S = App.State;
  var CATS = ['class', 'home', 'fun'], C, cards;
  function left(n){ return n === 1 ? '1 try left.' : n + ' tries left.'; }

  App.Stages.reflect = {
    id: 'reflect', title: 'Read your trail', bloom: 'Analyse',
    items: function(){ return [ { id: 'heavy', max: 70, bloom: 'Analyse' }, { id: 'compare', max: 70, bloom: 'Evaluate' } ]; },

    mount: function(ctx){
      C = ctx.content; cards = App.Path.reflection(C, S.d.seed);
      var w = ctx.work; w.className = 'work reflect';
      var mx = Math.max(C.totals['class'], C.totals.home, C.totals.fun);
      var h = '<div class="view v1"><div class="piles">';
      CATS.forEach(function(k){
        var ht = Math.round(320 * C.totals[k] / mx);
        h += '<button class="pile" type="button" id="pile-' + k + '" data-cat="' + k + '"><div class="pbarwrap"><div class="pbar2" style="height:' + ht + 'px"></div></div>' +
             '<span class="t-question">' + App.Path.CATS[k].name + '</span></button>';
      });
      h += '</div></div><div class="view v2"><div class="totstrip">';
      CATS.forEach(function(k){
        h += '<div class="tot" id="tot-' + k + '"><span class="t-label">' + App.Path.CATS[k].name + '</span><span class="t-question">' + C.totals[k] + ' min</span></div>';
      });
      h += '</div><div class="note"><div class="t-label">My reflection</div><div class="drop rslot" tabindex="0" id="rslot"><span class="t-task rtext"></span></div></div><div class="cgrid">';
      cards.forEach(function(c){
        h += '<button class="chip card" type="button" data-card="' + c.id + '" id="rc-' + c.id + '"><span class="t-task">' + U.esc(c.text) + '</span></button>';
      });
      h += '</div></div>';
      w.innerHTML = h;

      U.$$('.pile', w).forEach(function(p){
        p.addEventListener('click', function(){
          if (A.isDone('reflect', 'heavy')) return;
          var k = p.getAttribute('data-cat');
          if (k === C.heavy){ ctx.right('heavy'); ctx.fb('Yes, ' + App.Path.CATS[k].name + ' made the biggest trail.', 'ok'); }
          else {
            var res = ctx.wrong('heavy'); p.classList.add('no');
            if (res.reveal) ctx.fb('The answer is shown: ' + App.Path.CATS[C.heavy].name + ' is the tallest pile.', 'rev');
            else ctx.fb('Another pile is taller. Compare the heights. ' + left(res.left), 'no');
          }
          ctx.refresh();
        });
      });

      UI.drag({
        root: w, items: '.card', targets: '.rslot',
        canDrag: function(el){ return !A.isDone('reflect', 'compare'); },
        onDrop: function(card){
          if (A.isDone('reflect', 'compare')) return;
          var id = card.getAttribute('data-card');
          if (id === 'ok'){
            ctx.right('compare');
            S.stage('reflect').vals.reflection = cards.filter(function(c){ return c.id === 'ok'; })[0].text; S.save();
            ctx.fb('That sentence matches your totals.', 'ok');
          } else {
            var res = ctx.wrong('compare');
            if (res.reveal){
              S.stage('reflect').vals.reflection = cards.filter(function(c){ return c.id === 'ok'; })[0].text; S.save();
              ctx.fb('The answer is shown: the true sentence is on your note.', 'rev');
            } else ctx.fb('That sentence does not match your totals. Work out fun minus homework minutes. ' + left(res.left), 'no');
          }
          ctx.refresh();
        }
      });
      this.update();
    },

    update: function(){
      var w = U.$('.work.reflect');
      w.classList.toggle('phase2', !!A.isDone('reflect', 'heavy'));
      var ci = A.item('reflect', 'compare'), done = ci && ci.done;
      var t = S.stage('reflect').vals.reflection;
      U.$('.rtext').textContent = done && t ? t : '';
      U.$('#rslot').classList.toggle('filled', !!done);
      U.$('#rslot').classList.toggle('rev', !!(ci && ci.revealed));
      U.$$('.card', w).forEach(function(c){ c.classList.toggle('placed', !!done && c.getAttribute('data-card') !== 'ok'); });
    },

    step: function(){
      if (!A.isDone('reflect', 'heavy')){
        return { task: 'Find the habit that left the biggest trail.', hint: 'Tap the tallest pile.', pointer: { find: '#pile-' + C.heavy }, progress: [0, 2] };
      }
      var task = 'Pick the sentence that is true about your day.';
      if (A.isDone('reflect', 'compare')) return { task: task, hint: '', progress: [2, 2] };
      return { task: task, hint: 'Subtract your homework minutes from your fun minutes, then drag the matching sentence to the note.', pointer: { find: '#rc-ok', to: '#rslot' }, progress: [1, 2] };
    }
  };
})();
