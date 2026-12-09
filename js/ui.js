/* Interaction kit: feedback bubble, stepper dial, drag-or-tap helper, small builders.
   Everything works by pointer drag, by tap-then-tap, and by keyboard (Enter to pick, Tab to move, Enter to drop). */
(function(){
  var App = window.App, U = App.U;
  var UI = App.UI = {};

  UI.icon = function(key, cls){ return '<img class="' + (cls || 'ico') + '" src="Assets/Icons/i_' + key + '.webp" alt="" draggable="false">'; };
  UI.obj = function(name, cls){ return '<img class="' + (cls || 'obj') + '" src="Assets/Images/Objects/' + name + '.webp" alt="" draggable="false">'; };
  UI.person = function(id, cls){ return '<img class="' + (cls || 'person') + '" src="Assets/Images/Characters/' + id + '.webp" alt="" draggable="false">'; };

  // feedback bubble in #fb ("ok", "no", "rev")
  UI.fb = function(text, kind){
    var f = U.$('#fb'); if (!f) return;
    if (!text){ f.className = 'fb'; f.innerHTML = ''; return; }
    f.className = 'fb show ' + (kind || '');
    f.innerHTML = '<span class="t-feedback ' + (kind || '') + '">' + U.esc(text) + '</span>';
  };

  /* stepper: [-b][-a] value [+a][+b]. Buttons carry ids id-m<b>, id-m<a>, id-p<a>, id-p<b> */
  UI.stepper = function(o){
    var w = U.el('div', 'stepper'), val = o.val || 0, a = o.steps[0], b = o.steps[1];
    w.id = o.id;
    function btn(sign, n){
      var e = U.el('button', 'sbtn ' + (sign < 0 ? 'neg' : 'pos'), (sign < 0 ? '&minus;' : '+') + n);
      e.type = 'button'; e.id = o.id + (sign < 0 ? '-m' : '-p') + n;
      e.setAttribute('aria-label', (sign < 0 ? 'Minus ' : 'Plus ') + n);
      e.addEventListener('click', function(){ if (w.classList.contains('locked')) return; set(val + sign * n, true); });
      return e;
    }
    var out = U.el('div', 'sval');
    out.innerHTML = '<output class="num">' + val + '</output><span class="unit">' + (o.unit || 'min') + '</span>';
    w.appendChild(btn(-1, b)); w.appendChild(btn(-1, a)); w.appendChild(out); w.appendChild(btn(1, a)); w.appendChild(btn(1, b));
    function set(v, fire){
      v = Math.max(o.min || 0, Math.min(o.max, v));
      val = v; U.$('.num', out).textContent = v;
      if (fire && o.onChange) o.onChange(v);
    }
    w.get = function(){ return val; };
    w.set = function(v){ set(v, false); };
    w.lock = function(on){
      w.classList.toggle('locked', !!on);
      U.$$('button', w).forEach(function(x){ x.disabled = !!on; });
    };
    return w;
  };
  // which stepper button should the hand press next to reach target?
  UI.stepTo = function(id, cur, target, steps){
    var d = target - cur; if (d === 0) return null;
    var sign = d > 0 ? 'p' : 'm', ad = Math.abs(d), n = ad >= steps[1] ? steps[1] : steps[0];
    return '#' + id + '-' + sign + n;
  };

  /* drag-or-tap. cfg: { root, items, targets, canDrag(el), onDrop(itemEl, targetEl) } */
  var sel = null;
  function stagePoint(e){
    var sh = App.Shell;
    return { x: (e.clientX - sh.ox) / sh.scale, y: (e.clientY - sh.oy) / sh.scale };
  }
  UI.clearSelection = function(){ if (sel){ sel.el.classList.remove('sel'); sel = null; } };
  UI.drag = function(cfg){
    var root = cfg.root;
    function targetAt(e){
      var els = document.elementsFromPoint(e.clientX, e.clientY);
      for (var i = 0; i < els.length; i++){
        var t = els[i].closest && els[i].closest(cfg.targets);
        if (t && root.contains(t)) return t;
      }
      return null;
    }
    function ok(el){ return !cfg.canDrag || cfg.canDrag(el); }
    root.addEventListener('pointerdown', function(e){
      var it = e.target.closest && e.target.closest(cfg.items);
      if (!it || !root.contains(it) || !ok(it)) return;
      if (e.button != null && e.button > 0) return;
      var sx = e.clientX, sy = e.clientY, moved = false, ghost = null, r = it.getBoundingClientRect(), pid = e.pointerId;
      var offx = e.clientX - r.left, offy = e.clientY - r.top, sc = App.Shell.scale;
      function move(ev){
        if (ev.pointerId !== pid) return;
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 10){
          moved = true;
          ghost = it.cloneNode(true); ghost.removeAttribute('id'); ghost.classList.add('ghost'); ghost.classList.remove('sel');
          ghost.style.width = (r.width / sc) + 'px'; ghost.style.height = (r.height / sc) + 'px';
          U.$('#stage').appendChild(ghost); it.classList.add('lifted');
        }
        if (moved){
          var p = stagePoint(ev);
          ghost.style.left = (p.x - offx / sc) + 'px'; ghost.style.top = (p.y - offy / sc) + 'px';
          ev.preventDefault();
        }
      }
      function up(ev){
        if (ev.pointerId !== pid) return;
        document.removeEventListener('pointermove', move, true);
        document.removeEventListener('pointerup', up, true);
        document.removeEventListener('pointercancel', up, true);
        if (moved){
          var t = targetAt(ev);
          if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
          it.classList.remove('lifted');
          UI.clearSelection();
          if (t) cfg.onDrop(it, t);
        }
      }
      document.addEventListener('pointermove', move, true);
      document.addEventListener('pointerup', up, true);
      document.addEventListener('pointercancel', up, true);
    });
    // tap item, then tap target
    root.addEventListener('click', function(e){
      var it = e.target.closest && e.target.closest(cfg.items);
      if (it && root.contains(it) && ok(it)){
        if (sel && sel.el === it){ UI.clearSelection(); return; }
        UI.clearSelection(); sel = { el: it }; it.classList.add('sel'); return;
      }
      var t = e.target.closest && e.target.closest(cfg.targets);
      if (t && root.contains(t) && sel){
        var item = sel.el; UI.clearSelection(); cfg.onDrop(item, t);
      }
    });
    // keyboard: Enter or Space acts like a click on a focused item or target
    root.addEventListener('keydown', function(e){
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches(cfg.items + ',' + cfg.targets)){
        e.preventDefault(); e.target.click();
      }
    });
  };

  // a footprint stamp that pops in an element
  UI.stamp = function(host){
    var s = U.el('img', 'stamp'); s.src = 'Assets/Images/Objects/footprints.webp'; s.alt = '';
    host.appendChild(s);
    return s;
  };
})();
