/* Finish: certificate (total XP, Bloom's application check) and the printable project page in the source template's format. */
(function(){
  var App = window.App, U = App.U, S = App.State, A = App.Assess;
  var BLOOM_NOTE = {
    Understand: 'Knows what a diary entry needs',
    Apply: 'Uses the diary method on new data',
    Analyse: 'Draws conclusions from own data',
    Evaluate: 'Judges statements against the data',
    Create: 'Plans a realistic goal'
  };

  function profileRows(){
    var p = A.profile(), h = '';
    A.LEVELS.forEach(function(l){
      var L = p.levels[l]; if (!L.max) return;
      var pc = Math.round(100 * L.earned / L.max);
      h += '<div class="brow"><span class="t-label bl">' + l + '</span><span class="bbar"><i style="width:' + pc + '%"></i></span>' +
           '<span class="t-label bp">' + pc + '%</span></div>';
    });
    return h;
  }

  function weekData(){
    var c = App.Path.content(), g = S.stage('goal').vals, cutv = g.cut || 0, mv = g.move || 0;
    var w2 = c ? App.Path.week2(S.d.seed, c, cutv) : null;
    return { c: c, cut: cutv, move: mv, w2: w2 };
  }

  // project page markup, same fields as the source project template
  App.pageHTML = function(){
    var d = weekData(), c = d.c, cert = S.d.cert, p = A.profile();
    var who = [cert.name, cert.cls, cert.school].filter(function(x){ return x; }).map(U.esc).join(' · ');
    var rows = '';
    c.rows.forEach(function(r){
      rows += '<tr><td>' + U.esc(c.date) + '</td><td>' + U.clock(r.start) + '</td><td>' + U.esc(r.act) + '</td><td>' + r.dur + ' min</td></tr>';
    });
    var refl = S.stage('reflect').vals.reflection || '';
    return '<div class="pp">' +
      '<div class="pp-head"><div><div class="t-label">ILM Title</div><div class="pp-ilm">Digital Footprint: Your Online Journey &amp; Its Traces</div></div>' +
      '<img class="pp-logo" src="Assets/Logo/ulipsu-logo.svg" alt="Ulipsu"></div>' +
      '<div class="pp-cols"><div class="pp-left">' +
        '<div class="t-label">Project Title</div><div class="pp-h">Digital Footprint Diary</div>' +
        '<div class="t-label">Project Description</div><p class="pp-p">Create an Online Activity Journal to track and reflect on your internet use. Record the date, time, activity and duration, review your entries, and set goals for better time management.</p>' +
        '<div class="t-label">Materials Required</div><p class="pp-p">Notebook or digital document, pen or digital device, ruler (optional).</p>' +
        (who ? '<div class="t-label">Explorer</div><p class="pp-p">' + who + '</p>' : '') +
      '</div><div class="pp-right">' +
        '<div class="t-label">Project Sample: Computerised</div>' +
        '<table class="pp-tab"><thead><tr><th>Date</th><th>Time</th><th>Activity</th><th>Duration</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="pp-rev"><b>Review and Reflection</b>' +
          '<div>Class <b>' + c.totals['class'] + '</b> min · Homework <b>' + c.totals.home + '</b> min · Recreational <b>' + c.totals.fun + '</b> min</div>' +
          '<div>Reflection: ' + U.esc(refl) + '</div>' +
          '<div>Goal: cut <b>' + d.cut + '</b> min of fun, move <b>' + d.move + '</b> min to homework. Week 2 fun: <b>' + (d.w2 ? d.w2.fun : '') + '</b> min.</div>' +
        '</div>' +
      '</div></div>' +
    '</div>';
  };

  App.Screens.cert = {
    mount: function(ctx){
      var w = ctx.work, cert = S.d.cert, p = A.profile();
      w.className = 'cert';
      w.innerHTML =
        '<div class="certcard">' +
          '<img class="cbadge" src="Assets/Images/Objects/badge.webp" alt="">' +
          '<div class="t-title">Certificate of Completion</div>' +
          '<div class="t-question">Footprint Trail</div>' +
          '<div class="cfields">' +
            '<label class="t-label">Name<input id="cn" type="text" maxlength="40" autocomplete="off" value="' + U.esc(cert.name) + '"></label>' +
            '<label class="t-label">Class<input id="cc" type="text" maxlength="12" autocomplete="off" value="' + U.esc(cert.cls) + '"></label>' +
            '<label class="t-label">School<input id="cs" type="text" maxlength="40" autocomplete="off" value="' + U.esc(cert.school) + '"></label>' +
          '</div>' +
          '<div class="xpbig"><span class="t-title">' + A.xp() + '</span><span class="t-label">XP of ' + A.maxXp() + '</span></div>' +
        '</div>' +
        '<div class="profcard panel">' + profileRows() +
          '<div class="band t-task">' + U.esc(p.band) + '</div>' +
          '<div class="bbtns"><button class="btn t-cta" type="button" id="btnPage">Project page</button></div>' +
        '</div>';
      function bind(id, key){ U.$(id).addEventListener('input', function(e){ S.d.cert[key] = e.target.value; S.save(); }); }
      bind('#cn', 'name'); bind('#cc', 'cls'); bind('#cs', 'school');
      U.$('#btnPage').addEventListener('click', function(){ App.Nav.go('page'); });
      App.Guide.say('n_done');
    },
    step: function(){ return { task: '', hint: 'Type your name if you like, then open the project page.', pointer: { find: '#btnPage' } }; }
  };

  App.Screens.page = {
    mount: function(ctx){
      var w = ctx.work; w.className = 'pagev';
      w.innerHTML = App.pageHTML() +
        '<div class="pbtns"><button class="btn t-cta" type="button" id="btnBack">Back</button><button class="btn t-cta" type="button" id="btnPrint">Print or save PDF</button></div>';
      U.$('#btnBack').addEventListener('click', function(){ App.Nav.go('cert'); });
      U.$('#btnPrint').addEventListener('click', function(){
        U.$('#printPage').innerHTML = App.pageHTML();
        try { window.print(); } catch (e) {}
      });
    },
    step: function(){ return { task: '', hint: 'Press Print or save PDF to keep your project page.', pointer: { find: '#btnPrint' } }; }
  };
})();
