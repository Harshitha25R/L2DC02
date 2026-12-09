/* Shell: stage scaling, header icons (Hint, XP, Sound, Restart), footer progress/hint swap, Mission Passed, restart. */
(function(){
  var App = window.App, U = App.U, S = App.State;
  var Sh = App.Shell = { scale: 1, ox: 0, oy: 0, hintOpen: false, rt: null };

  Sh.fit = function(){
    var w = window.innerWidth, h = window.innerHeight, s = Math.min(w / 1920, h / 1080);
    Sh.scale = s; Sh.ox = (w - 1920 * s) / 2; Sh.oy = (h - 1080 * s) / 2;
    U.$('#stage').style.transform = 'translate(' + Sh.ox + 'px,' + Sh.oy + 'px) scale(' + s + ')';
    if (Sh.hintOpen) Sh.refreshHint();
  };

  /* sound effects are made in code (Web Audio): nothing to download */
  var ac = null;
  Sh.sfx = function(kind){
    if (!S.d.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var seq = { ok: [[660, 0], [880, .09]], no: [[220, 0], [180, .1]], pop: [[520, 0]], win: [[523, 0], [659, .12], [784, .24], [1046, .36]] }[kind] || [];
      seq.forEach(function(n){
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n[1];
        o.type = kind === 'no' ? 'sawtooth' : 'triangle'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (e) {}
  };

  Sh.toast = function(msg, ms){
    var t = U.$('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(Sh.tt); Sh.tt = setTimeout(function(){ t.hidden = true; }, ms || 2600);
  };
  Sh.updateXp = function(){ U.$('#xpn').textContent = App.Assess.xp(); };
  Sh.updateSound = function(){ U.$('#bSnd').classList.toggle('off', !S.d.sound); };

  /* hint: text swaps with the progress bar in the footer; hand shows where to act */
  Sh.refreshHint = function(){
    var bar = U.$('#hintbar'), prog = U.$('#prog');
    var step = Sh.hintOpen && App.Nav.step();
    if (!step || !step.hint){ Sh.hintOpen = false; }
    bar.hidden = !Sh.hintOpen; prog.hidden = Sh.hintOpen;
    U.$('#bHint').classList.toggle('on', Sh.hintOpen);
    if (Sh.hintOpen){ U.$('#hintTxt').textContent = step.hint; App.Hand.show(step.pointer); }
    else App.Hand.hide();
  };
  Sh.openHint = function(){
    if (App.Guide.busy || !U.$('#mission').hidden) return;
    var step = App.Nav.step(); if (!step || !step.hint) return;
    Sh.hintOpen = true;
    var id = App.Nav.curId();
    if (id){ S.d.hints[id] = (S.d.hints[id] || 0) + 1; S.save(); }
    Sh.refreshHint();
  };
  Sh.closeHint = function(){ Sh.hintOpen = false; Sh.refreshHint(); };

  Sh.progress = function(i, total, label){
    var p = U.$('#prog'); p.innerHTML = '';
    if (!total){ p.style.visibility = 'hidden'; return; }
    p.style.visibility = '';
    var l = U.el('div', 'pl'); l.textContent = label; p.appendChild(l);
    var b = U.el('div', 'pb');
    for (var k = 0; k < total; k++) b.appendChild(U.el('i', k < i ? 'd' : (k === i ? 'o' : '')));
    p.appendChild(b);
  };

  Sh.mission = function(info){
    var m = U.$('#mission');
    m.innerHTML = '<img class="mimg" src="Assets/Images/Objects/badge.webp" alt="">' +
      '<div class="t-title">Mission Passed!</div>' +
      '<div class="mline">+' + info.xp + ' XP</div>' +
      '<div class="mtag">' + U.esc(info.bloom) + ' level</div>';
    m.hidden = false; Sh.sfx('win');
    var nb = U.$('#bNext'); nb.disabled = true; nb.classList.remove('ready');
    setTimeout(function(){ nb.disabled = false; nb.classList.add('ready'); }, 2000);
  };

  function restart(){
    if (Sh.rt){
      clearTimeout(Sh.rt); Sh.rt = null;
      App.Guide.skip(); S.reset(); App.Hand.hide(); Sh.hintOpen = false;
      Sh.updateXp(); Sh.updateSound(); App.Nav.go('intro');
    } else {
      Sh.toast('Tap Restart again to start over. Everything will be cleared.', 3000);
      Sh.rt = setTimeout(function(){ Sh.rt = null; }, 3000);
    }
  }

  Sh.init = function(){
    Sh.fit(); window.addEventListener('resize', Sh.fit); window.addEventListener('orientationchange', function(){ setTimeout(Sh.fit, 200); });
    var rot = (window.NARRATION && window.NARRATION.rotate);
    if (rot) U.$('#rotTxt').textContent = rot;
    U.$('#bHint').addEventListener('click', function(){ Sh.hintOpen ? Sh.closeHint() : Sh.openHint(); });
    U.$('#hintX').addEventListener('click', Sh.closeHint);
    U.$('#bSnd').addEventListener('click', function(){
      S.d.sound = !S.d.sound; S.save(); Sh.updateSound();
      if (!S.d.sound) App.Guide.skip(); else Sh.sfx('pop');
    });
    U.$('#bRst').addEventListener('click', restart);
    U.$('#bXp').addEventListener('click', function(){ Sh.toast('XP: ' + App.Assess.xp() + ' points collected so far'); });
    // the hint closes itself once the learner acts
    U.$('#main').addEventListener('pointerdown', function(){ if (Sh.hintOpen) Sh.closeHint(); }, true);
    // tooltips
    var tip = U.$('#tip');
    U.$$('.hbtn').forEach(function(b){
      function show(){
        var r = b.getBoundingClientRect();
        tip.textContent = b.getAttribute('data-tip'); tip.hidden = false;
        tip.style.left = Math.max(10, (r.left + r.width / 2 - Sh.ox) / Sh.scale - tip.offsetWidth / 2) + 'px';
        tip.style.top = ((r.bottom - Sh.oy) / Sh.scale + 14) + 'px';
      }
      b.addEventListener('mouseenter', show); b.addEventListener('focus', show);
      b.addEventListener('mouseleave', function(){ tip.hidden = true; }); b.addEventListener('blur', function(){ tip.hidden = true; });
    });
    Sh.updateXp(); Sh.updateSound();
  };
})();
