(function(){
  var App = window.App, U = App.U;
  function start(){
    App.State.load();
    App.Shell.init();
    App.Guide.init();
    U.$('#bNext').addEventListener('click', function(){ U.$('#mission').hidden = true; App.Nav.next(); });
    // block text selection and dragging of pictures
    document.addEventListener('selectstart', function(e){ if (!e.target.closest || !e.target.closest('input')) e.preventDefault(); });
    document.addEventListener('dragstart', function(e){ e.preventDefault(); });
    App.Nav.resume();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
