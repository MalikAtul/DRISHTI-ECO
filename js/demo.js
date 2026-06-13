/* ============================================================
   दृष्टि · PROJECT DRISHTI — demo.js
   Presentation mode: fullscreen, self-driving scroll that
   paces itself through every chapter while Atul presents.
   Space pauses. Esc exits. It loops until stopped.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};

  var running = false, paused = false;
  var segments = [], segIndex = 0, segTime = 0;
  var btn = null;

  function easeIO(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  /* build the scroll timeline from the sections themselves */
  function buildTimeline() {
    segments = [];
    var els = document.querySelectorAll('[data-dwell]');
    var maxY = document.documentElement.scrollHeight - innerHeight;
    var lastY = 0;
    els.forEach(function (sec) {
      if (sec.offsetParent === null) return;          /* skip hidden (detailed-mode) sections */
      var top = Math.min(sec.offsetTop, maxY);
      var dwell = parseFloat(sec.getAttribute('data-dwell')) || 8;
      var dist = Math.abs(top - lastY);
      if (dist > 4) {
        segments.push({ from: lastY, to: top, dur: D.clamp(dist / 850, 1.0, 3.2), ease: easeIO });
      }
      if (sec.classList.contains('pin')) {
        /* travel through the pinned scene slowly — this IS the dwell */
        var end = Math.min(top + sec.offsetHeight - innerHeight, maxY);
        segments.push({ from: top, to: end, dur: dwell, ease: function (t) { return t; } });
        lastY = end;
      } else {
        segments.push({ from: top, to: top, dur: dwell * .62, ease: function (t) { return t; } });
        lastY = top;
      }
    });
    /* rest at the very bottom, then glide home and loop */
    segments.push({ from: lastY, to: maxY, dur: 2, ease: easeIO });
    segments.push({ from: maxY, to: maxY, dur: 5, ease: function (t) { return t; } });
    segments.push({ from: maxY, to: 0, dur: 3.4, ease: easeIO });
  }

  function tick(t, dt) {
    if (!running || paused) return;
    var seg = segments[segIndex];
    if (!seg) { segIndex = 0; segTime = 0; return; }
    segTime += dt;
    var p = D.clamp(segTime / seg.dur, 0, 1);
    var y = D.lerp(seg.from, seg.to, seg.ease(p));
    window.scrollTo(0, y);
    if (p >= 1) { segIndex++; segTime = 0; }
    if (segIndex >= segments.length) { segIndex = 0; buildTimeline(); }
  }

  function start() {
    if (running) return;
    buildTimeline();
    segIndex = 0; segTime = 0;
    running = true; paused = false;
    document.body.classList.add('demo-on');
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      }
    } catch (e) {}
    window.scrollTo(0, 0);
  }
  function stop() {
    if (!running) return;
    running = false;
    document.body.classList.remove('demo-on');
    try { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); } catch (e) {}
  }

  D.demo = {
    init: function () {
      btn = document.getElementById('demo-toggle');
      if (btn) btn.addEventListener('click', function () { running ? stop() : start(); });
      addEventListener('keydown', function (e) {
        if (!running) return;
        if (e.key === 'Escape') stop();
        if (e.code === 'Space') { e.preventDefault(); paused = !paused; }
      });
      /* manual scroll while presenting = polite pause */
      addEventListener('wheel', function () { if (running) paused = true; }, { passive: true });
      addEventListener('touchmove', function () { if (running) paused = true; }, { passive: true });
      document.addEventListener('fullscreenchange', function () {
        if (running && !document.fullscreenElement) stop();
      });
      addEventListener('resize', function () { if (running) buildTimeline(); });
      D.onTick(tick);
    },
    start: start,
    stop: stop
  };
})();
