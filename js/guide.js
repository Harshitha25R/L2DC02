/* Voice-over guide: an AI-generated fox rises over a dark shade, with captions.
   Plays vo/<key>.mp3 when the clip exists (recorded with VO Studio). Without a clip it shows the caption for a reading time.
   The ">>" button skips. Sound off = captions only. */
(function(){
  var App = window.App, U = App.U;
  var G = App.Guide = { busy: false, audio: null, timer: null, cb: null, hAudio: null, queued: null };

  function finish(){
    if (!G.busy) return;
    G.busy = false;
    clearTimeout(G.timer); G.timer = null;
    if (G.audio){ try { G.audio.pause(); } catch (e) {} G.audio.onended = G.audio.onerror = null; G.audio = null; }
    var g = U.$('#guide'); g.classList.remove('up');
    setTimeout(function(){ if (!G.busy) g.hidden = true; }, 450);
    var cb = G.cb; G.cb = null;
    if (cb) cb();
    if (!G.busy && G.queued){ var k = G.queued; G.queued = null; G.read(k); }
  }
  G.say = function(key, cb){
    var line = (window.NARRATION || {})[key];
    if (!line){ if (cb) cb(); return; }
    if (G.hAudio){ G.queued = G.hKey; G.stopRead(); }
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
  /* Heading clip: plays vo/<key>.mp3 quietly (no fox, no caption). Waits for narration; silent if the clip is missing or sound is off. */
  G.stopRead = function(){
    if (G.hAudio){ try { G.hAudio.pause(); } catch (e) {} G.hAudio.onended = G.hAudio.onerror = null; G.hAudio = null; }
  };
  G.read = function(key){
    G.stopRead(); G.queued = null; G.hKey = key;
    if (!key || !App.State.d.sound || !window.Audio) return;
    if (G.busy){ G.queued = key; return; }
    try {
      var a = new Audio('vo/' + key + '.mp3'); G.hAudio = a;
      a.onended = a.onerror = function(){ if (G.hAudio === a) G.hAudio = null; };
      var pr = a.play(); if (pr && pr.catch) pr.catch(function(){ if (G.hAudio === a) G.hAudio = null; });
    } catch (e) { G.hAudio = null; }
  };
  G.skip = function(){ finish(); };
  G.init = function(){ U.$('#gskip').addEventListener('click', G.skip); };
})();
