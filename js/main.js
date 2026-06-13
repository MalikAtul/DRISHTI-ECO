/* ============================================================
   दृष्टि · PROJECT DRISHTI — main.js · boot order
   ============================================================ */
(function () {
  'use strict';
  var D = window.D;
  if (!D) return;

  function boot() {
    D.applyLang();          /* words first */
    D.overture();           /* the darkness */
    D.chrome();             /* nav + language toggle */
    D.heroField();
    D.veil();
    D.wave();
    D.divide();
    D.architecture();
    D.signs();
    D.journey();
    D.creator();
    D.footer();
    if (D.content) D.content.init();
    D.revealify();
    D.countify();
    D.fontsReady.then(function () { D.splitify(); });
    if (D.companion) D.companion.init();
    if (D.demo) D.demo.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
