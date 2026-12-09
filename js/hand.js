/* Hint hand: points at where to act, acts out a drag, closes itself when the learner acts. */
(function(){
  var App = window.App, U = App.U;
  var H = App.Hand = { timer: null };

  function find(x){
    if (!x) return null;
    var e = typeof x === 'function' ? x() : U.$(x);
    return e && e.getBoundingClientRect().width ? e : null;
  }
  function centre(e){
    var r = e.getBoundingClientRect(), sh = App.Shell;
    return { x: (r.left + r.width / 2 - sh.ox) / sh.scale, y: (r.top + r.height / 2 - sh.oy) / sh.scale };
  }
  function put(h, p, anim){
    h.style.transition = anim ? '' : 'none';
    h.style.transform = 'translate(' + (p.x - 48) + 'px,' + (p.y - 8) + 'px)';
  }
  H.hide = function(){
    clearInterval(H.timer); H.timer = null;
    var h = U.$('#hand'); h.hidden = true; h.classList.remove('move', 'tap');
  };
  H.show = function(p){
    H.hide();
    if (!p) return;
    var a = find(p.find); if (!a) return;
    var h = U.$('#hand'); h.hidden = false;
    var A = centre(a);
    if (p.to){
      var B = null;
      var run = function(){
        var tgt = find(p.to); if (!tgt) return;
        B = centre(tgt);
        h.classList.remove('tap'); h.classList.add('move');
        put(h, A, false);
        setTimeout(function(){ put(h, A, true); }, 40);
        setTimeout(function(){ put(h, B, true); }, 500);
      };
      run(); H.timer = setInterval(run, 2400);
    } else {
      h.classList.remove('move'); h.classList.add('tap');
      put(h, { x: A.x, y: A.y + 10 }, false);
    }
  };
})();
