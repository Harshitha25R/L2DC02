/* Voice-over guide: an AI-generated fox rises over a dark shade, with captions.
   Plays vo/<key>.mp3 when the clip exists (recorded with VO Studio). Without a clip it shows the caption for a reading time.
   The ">>" button skips. Sound off = captions only. */
(function(){
  var App = window.App, U = App.U;
  var G = App.Guide = { busy: false, audio: null, timer: null, cb: null };

  function finish(){
    if (!G.busy) return;
    G.busy = false;
    clearTimeout(G.timer); G.timer = null;
    if (G.audio){ try { G.audio.pause(); } catch (e) {} G.audio.onended = G.audio.onerror = null; G.audio = null; }
    var g = U.$('#guide'); g.classList.remove('up');
    setTimeout(function(){ if (!G.busy) g.hidden = true; }, 450);
    var cb = G.cb; G.cb = null;
    if (cb) cb();
  }
  G.say = function(key, cb){
    var line = (window.NARRATION || {})[key];
    if (!line){ if (cb) cb(); return; }
    if (G.busy) finish();
    G.busy = true; G.cb = cb || null;
    var g = U.$('#guide'); g.hidden = false;
    U.$('#gcap').textContent = line;
    void g.offsetWidth; g.classList.add('up');
    App.Hand.hide();
    var wait = Math.max(3200, U.words(line) * 430 + 1200);
    var timed = function(){ clearTimeout(G.timer); G.timer = setTimeout(finish, wait); };
    if (App.State.d.sound && window.Audio){
      try {
        var a = new Audio('vo/' + key + '.mp3'); G.audio = a;
        a.onended = finish; a.onerror = timed;
        var pr = a.play(); if (pr && pr.catch) pr.catch(timed);
      } catch (e) { timed(); }
    } else timed();
  };
  G.seq = function(keys, cb){
    var i = 0;
    (function next(){ if (i >= keys.length){ if (cb) cb(); return; } G.say(keys[i++], next); })();
  };
  G.skip = function(){ finish(); };
  G.init = function(){ U.$('#gskip').addEventListener('click', G.skip); };
})();
