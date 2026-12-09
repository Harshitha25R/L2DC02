/* Small helpers: DOM, seeded random, time formatting. No network, no eval. */
(function(){
  var App = window.App = window.App || {};
  var U = App.U = {};
  U.$ = function(s, r){ return (r || document).querySelector(s); };
  U.$$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  U.el = function(tag, cls, html){
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  U.esc = function(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  // mulberry32 seeded generator
  U.rng = function(a){
    return function(){
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  U.hash = function(s){
    var h = 2166136261;
    for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  U.shuffle = function(arr, r){
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--){
      var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  U.pick = function(arr, r){ return arr[Math.floor(r() * arr.length)]; };
  U.clock = function(m){
    var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'pm' : 'am';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
  };
  U.mins = function(m){ return m + ' min'; };
  U.words = function(s){ return String(s).trim().split(/\s+/).length; };
  U.round5 = function(n){ return Math.round(n / 5) * 5; };
})();
