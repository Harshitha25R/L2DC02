/* Intro (what the project is, what you will do, what you will learn) and Brief (the learner's two choices). */
(function(){
  var App = window.App, U = App.U, S = App.State, UI = App.UI;

  App.Screens.intro = {
    mount: function(ctx){
      var w = ctx.work;
      w.className = 'intro';
      w.innerHTML =
        '<div class="intro-bg"></div>' +
        '<div class="intro-card">' +
          '<div class="t-title big">Footprint Trail</div>' +
          '<div class="t-question">Keep an online activity diary and read your own trail.</div>' +
          '<button class="btn t-cta" id="btnStart" type="button">Start</button>' +
        '</div>' +
        '<img class="intro-fox" src="Assets/Images/Characters/guide.webp" alt="">';
      U.$('#btnStart').addEventListener('click', function(){
        ctx.sfx('pop');
        S.d.screen = 'brief'; S.save();
        App.Guide.seq(['intro1', 'intro2', 'intro3', 'intro4', 'intro5'], function(){ App.Nav.go('brief'); });
      });
    },
    step: function(){ return { task: '', hint: 'Tap Start to meet your guide.', pointer: { find: '#btnStart' } }; }
  };

  App.Screens.brief = {
    bar: true,
    mount: function(ctx){
      var w = ctx.work, B = App.Path.BRIEF, ch = S.d.choice;
      w.className = 'work brief';
      var h = '<div class="pcards">';
      B.personas.forEach(function(p){
        h += '<button class="pcard" type="button" id="p-' + p.id + '" data-p="' + p.id + '">' + UI.person(p.img, 'pimg') +
             '<span class="t-question pn">' + p.name + '</span><span class="t-label">' + p.line + '</span></button>';
      });
      h += '</div><div class="brief-row"><div class="dcards">';
      B.days.forEach(function(d){
        h += '<button class="dcard" type="button" id="d-' + d.id + '" data-d="' + d.id + '"><span class="t-question">' + d.name + '</span></button>';
      });
      h += '</div><button class="btn t-cta" id="btnGo" type="button" disabled>Follow the trail</button></div>';
      w.innerHTML = h;
      function paint(){
        U.$$('.pcard', w).forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-p') === ch.persona); });
        U.$$('.dcard', w).forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-d') === ch.day); });
        U.$('#btnGo').disabled = !(ch.persona && ch.day);
        U.$('#btnGo').classList.toggle('ready', !!(ch.persona && ch.day));
      }
      w.addEventListener('click', function(e){
        var p = e.target.closest('.pcard'), d = e.target.closest('.dcard');
        if (p){ ch.persona = p.getAttribute('data-p'); ctx.sfx('pop'); }
        if (d){ ch.day = d.getAttribute('data-d'); ctx.sfx('pop'); }
        if (p || d){ S.save(); paint(); App.Nav.refresh(); }
      });
      U.$('#btnGo').addEventListener('click', function(){
        if (!(ch.persona && ch.day)) return;
        // a new choice starts a new chain: clear any earlier stage results
        S.d.stages = {}; S.d.hints = {};
        S.save(); App.Nav.startStage(0);
      });
      paint();
      App.Guide.say('n_brief');
    },
    step: function(){
      var ch = S.d.choice, hint, find;
      if (!ch.persona){ hint = 'Tap an explorer to choose.'; find = '#p-gamer'; }
      else if (!ch.day){ hint = 'Now tap the kind of day.'; find = '#d-school'; }
      else { hint = 'Tap Follow the trail.'; find = '#btnGo'; }
      return { task: 'Choose an explorer and a day, then follow the trail.', hint: hint, pointer: { find: find } };
    }
  };
})();
