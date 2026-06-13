/* ============================================================
   दृष्टि · PROJECT DRISHTI — core.js
   Engine: clock, cursor, i18n, reveals, proximity type,
   counters, typewriter, grain, scroll helpers.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};

  /* ---------- environment ---------- */
  D.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  D.isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  D.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  D.lerp = function (a, b, t) { return a + (b - a) * t; };
  D.ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  if (D.reduced) document.body.classList.add('reduced');
  if (D.isTouch) document.body.classList.add('touch');

  /* deterministic pseudo-random from string seed (sensor portraits) */
  D.seeded = function (str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      return ((h >>> 0) % 10000) / 10000;
    };
  };

  /* ---------- fonts ready (3D text sprites wait on this) ---------- */
  D.fontsReady = (document.fonts && document.fonts.load)
    ? Promise.all([
        document.fonts.load('400 64px "Tiro Devanagari Hindi"', 'दृष्टि'),
        document.fonts.load('500 32px "Noto Sans Devanagari"', 'पानी'),
        document.fonts.load('500 32px "Space Grotesk"', 'KAI')
      ]).catch(function () {})
    : Promise.resolve();

  /* ---------- central clock ---------- */
  var ticks = [];
  D.onTick = function (fn) { ticks.push(fn); return fn; };
  D.offTick = function (fn) { var i = ticks.indexOf(fn); if (i > -1) ticks.splice(i, 1); };
  var last = performance.now();
  function loop(now) {
    var dt = Math.min((now - last) / 1000, .05);
    last = now;
    for (var i = 0; i < ticks.length; i++) {
      try { ticks[i](now / 1000, dt); } catch (e) { /* keep the show running */ }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- mouse state ---------- */
  var M = D.mouse = { x: innerWidth / 2, y: innerHeight / 2, sx: innerWidth / 2, sy: innerHeight / 2, nx: 0, ny: 0, down: false, moved: false };
  addEventListener('pointermove', function (e) {
    M.x = e.clientX; M.y = e.clientY; M.moved = true;
    M.nx = (e.clientX / innerWidth) * 2 - 1;
    M.ny = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  addEventListener('pointerdown', function () { M.down = true; }, { passive: true });
  addEventListener('pointerup', function () { M.down = false; }, { passive: true });
  D.onTick(function (t, dt) {
    var k = 1 - Math.pow(0.0001, dt);
    M.sx = D.lerp(M.sx, M.x, k);
    M.sy = D.lerp(M.sy, M.y, k);
  });

  /* ---------- custom cursor ---------- */
  var cursor = document.getElementById('cursor');
  if (cursor && !D.isTouch && !D.reduced) {
    document.body.classList.add('no-native-cursor');
    var dot = cursor.querySelector('.c-dot'), halo = cursor.querySelector('.c-halo'), label = cursor.querySelector('.c-label');
    var hx = M.x, hy = M.y;
    D.onTick(function (t, dt) {
      var k = 1 - Math.pow(0.000001, dt), k2 = 1 - Math.pow(0.0008, dt);
      hx = D.lerp(hx, M.x, k2); hy = D.lerp(hy, M.y, k2);
      dot.style.transform = 'translate(' + (M.x - 3) + 'px,' + (M.y - 3) + 'px)';
      halo.style.transform = 'translate(' + hx + 'px,' + hy + 'px) translate(-50%,-50%)';
      label.style.transform = 'translate(' + (hx + 16) + 'px,' + (hy + 16) + 'px)';
      cursor.classList.toggle('is-down', M.down);
    });
    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest('a, button, .sign-chip, .proj-item, .skill-chip, .note');
      cursor.classList.toggle('is-link', !!el);
      var lab = e.target.closest('[data-cursor]');
      if (lab) { label.textContent = lab.getAttribute('data-cursor'); cursor.classList.add('has-label'); }
      else cursor.classList.remove('has-label');
    });
  }

  /* ---------- i18n ---------- */
  var langListeners = [];
  D.onLang = function (fn) { langListeners.push(fn); };
  D.lang = 'en';
  try { D.lang = localStorage.getItem('drishti.lang') || 'en'; } catch (e) {}
  D.t = function (key) {
    var s = D.STRINGS[key];
    if (!s) return key;
    return s[D.lang] || s.en;
  };
  D.applyLang = function () {
    document.documentElement.setAttribute('lang', D.lang === 'hi' ? 'hi' : 'en');
    document.documentElement.setAttribute('data-lang', D.lang);
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      var s = D.STRINGS[key];
      if (s) nodes[i].innerHTML = s[D.lang] || s.en;
    }
    for (var j = 0; j < langListeners.length; j++) { try { langListeners[j](D.lang); } catch (e) {} }
  };
  D.setLang = function (lang) {
    D.lang = lang;
    try { localStorage.setItem('drishti.lang', lang); } catch (e) {}
    D.applyLang();
  };

  /* ---------- scroll state, progress bar, topbar ---------- */
  var progressBar = document.querySelector('#progress i');
  var topbar = document.getElementById('topbar');
  var docH = 1;
  function measure() { docH = Math.max(1, document.documentElement.scrollHeight - innerHeight); }
  addEventListener('resize', measure);
  setTimeout(measure, 300);
  D.onTick(function () {
    var y = scrollY;
    if (progressBar) progressBar.style.width = ((y / docH) * 100).toFixed(2) + '%';
    if (topbar) topbar.classList.toggle('scrolled', y > 40);
  });

  /* progress of a pinned section: 0 when its top hits viewport top, 1 when its scroll is spent */
  D.pinProgress = function (sec) {
    var r = sec.getBoundingClientRect();
    var total = r.height - innerHeight;
    if (total <= 0) return 0;
    return D.clamp(-r.top / total, 0, 1);
  };
  /* visibility of any element (for waking canvases) */
  D.inView = function (el, pad) {
    var r = el.getBoundingClientRect();
    pad = pad || 0;
    return r.bottom > -pad && r.top < innerHeight + pad;
  };

  /* ---------- reveal on scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) { entries[i].target.classList.add('in'); io.unobserve(entries[i].target); }
    }
  }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  D.revealify = function () {
    var sel = '.kicker, .story-title, .story-sub, .story-body, .veil-wrap, .note-pair, .hint, .wave-stage, .wave-caption, ' +
              '.divide-grid, .divide-punch, .bridge, .num-cell, .num-row2, .arch-block, .arch-note, .signs-grid, ' +
              '.journey-track, .jr-note, .creator-grid, .footer-base, #signs .story-sub, ' +
              '.use-card, .tech-card, .compare, .cmp-h, .reveal-deep, .bom-total';
    var els = document.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) {
      if (els[i].closest('.pin-stage')) continue;
      els[i].classList.add('rv');
      els[i].setAttribute('data-rv-d', String(i % 3));
      io.observe(els[i]);
    }
    if (D.reduced) for (var j = 0; j < els.length; j++) els[j].classList.add('in');
  };

  /* ---------- split text + cursor-proximity weight ---------- */
  var splits = [];
  D.splitify = function () {
    var els = document.querySelectorAll('.split');
    for (var i = 0; i < els.length; i++) splitOne(els[i]);
    if (!D.isTouch && !D.reduced) D.onTick(proximityTick);
    addEventListener('resize', function () { for (var j = 0; j < splits.length; j++) splits[j].dirty = true; });
  };
  var DEVA = /[\u0900-\u097F]/;
  function splitOne(el) {
    var text = el.textContent;
    el.setAttribute('aria-label', text.trim());
    el.textContent = '';
    var frag = document.createDocumentFragment();
    var chars = [];
    /* words stay whole (no mid-word wraps); Devanagari words stay
       un-split so combining marks keep shaping correctly */
    text.split(/(\s+)/).forEach(function (w) {
      if (!w) return;
      if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
      var word = document.createElement('span');
      word.className = 'word';
      word.setAttribute('aria-hidden', 'true');
      if (DEVA.test(w)) {
        var s = document.createElement('span');
        s.className = 'ch'; s.textContent = w;
        word.appendChild(s); chars.push({ el: s });
      } else {
        for (var i = 0; i < w.length; i++) {
          var s2 = document.createElement('span');
          s2.className = 'ch'; s2.textContent = w[i];
          word.appendChild(s2); chars.push({ el: s2 });
        }
      }
      frag.appendChild(word);
    });
    el.appendChild(frag);
    var rec = { root: el, chars: chars, dirty: true };
    splits.push(rec);
    /* re-split when language changes (content replaced by applyLang) */
    new MutationObserver(function (muts, obs) {
      if (el.querySelector('.ch')) return;
      obs.disconnect();
      splits.splice(splits.indexOf(rec), 1);
      splitOne(el);
    }).observe(el, { childList: true });
  }
  function measureSplit(sp) {
    for (var c = 0; c < sp.chars.length; c++) {
      var r = sp.chars[c].el.getBoundingClientRect();
      sp.chars[c].cx = r.left + r.width / 2;
      sp.chars[c].cy = r.top + r.height / 2;
    }
    sp.scrollY0 = scrollY;
    sp.dirty = false;
  }
  var proxFrame = 0;
  function proximityTick() {
    proxFrame++; if (proxFrame % 2) return; /* 30fps is plenty */
    for (var i = 0; i < splits.length; i++) {
      var sp = splits[i];
      if (!sp.chars.length || !D.inView(sp.root, 60)) continue;
      if (sp.dirty) measureSplit(sp);
      var dy = scrollY - sp.scrollY0; /* chars moved up by dy since measuring */
      for (var k = 0; k < sp.chars.length; k++) {
        var ch = sp.chars[k];
        var dx = D.mouse.x - ch.cx;
        var dyy = D.mouse.y - (ch.cy - dy);
        var dist = Math.sqrt(dx * dx + dyy * dyy);
        var f = Math.max(0, 1 - dist / 220);
        if (f < .01 && !ch.hot) continue;
        ch.hot = f >= .01;
        ch.el.style.fontVariationSettings = '"wght" ' + (400 + f * 280).toFixed(0);
        ch.el.style.transform = ch.hot ? 'translateY(' + (-f * 6).toFixed(1) + 'px)' : '';
      }
    }
  }
  /* re-measure when scroll settles or layout shifts */
  var scrollTimer;
  addEventListener('scroll', function () {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      for (var i = 0; i < splits.length; i++) if (D.inView(splits[i].root, 200)) measureSplit(splits[i]);
    }, 90);
  }, { passive: true });

  /* ---------- animated counters ---------- */
  D.countify = function () {
    var els = document.querySelectorAll('[data-count]');
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        runCounter(en.target);
      });
    }, { threshold: .6 });
    els.forEach(function (el) { cio.observe(el); });
  };
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var comma = el.getAttribute('data-comma');
    var t0 = performance.now(), dur = 2100;
    prefix = prefix.replace('&lt;', '<');
    function fmt(v) {
      var n = Math.round(v);
      var s = comma ? n.toLocaleString('en-IN') : String(n);
      return prefix + s + suffix;
    }
    function step(now) {
      var p = D.clamp((now - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(target);
    }
    if (D.reduced) { el.textContent = fmt(target); return; }
    requestAnimationFrame(step);
  }

  /* ---------- typewriter ---------- */
  D.typeInto = function (el, text, cps) {
    if (!el) return;
    if (el._typeTimer) clearInterval(el._typeTimer);
    if (el._typedText === text && el.textContent === text) return;
    el._typedText = text;
    el.textContent = '';
    if (D.reduced) { el.textContent = text; return; }
    var i = 0, step = Math.max(1, Math.round(1000 / (cps || 26)));
    el._typeTimer = setInterval(function () {
      i++;
      el.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(el._typeTimer); el._typeTimer = null; }
    }, step);
  };
  D.untype = function (el) {
    if (!el) return;
    if (el._typeTimer) { clearInterval(el._typeTimer); el._typeTimer = null; }
    el._typedText = null; el.textContent = '';
  };

  /* ---------- hindi speech (offline OS voices, optional) ---------- */
  D.speak = function (text) {
    try {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'hi-IN'; u.rate = .92; u.pitch = 1;
      var voices = speechSynthesis.getVoices();
      for (var i = 0; i < voices.length; i++) {
        if (/hi[-_]IN/i.test(voices[i].lang)) { u.voice = voices[i]; break; }
      }
      speechSynthesis.speak(u);
    } catch (e) {}
  };

  /* ---------- film grain ---------- */
  (function grain() {
    var c = document.getElementById('grain');
    if (!c || D.reduced) { if (c) c.style.display = 'none'; return; }
    var ctx = c.getContext('2d');
    var tile = document.createElement('canvas');
    tile.width = tile.height = 160;
    var tctx = tile.getContext('2d');
    function size() { c.width = innerWidth; c.height = innerHeight; }
    size(); addEventListener('resize', size);
    var acc = 0;
    D.onTick(function (t, dt) {
      acc += dt;
      if (acc < .09) return; /* ~11fps grain */
      acc = 0;
      var img = tctx.createImageData(160, 160);
      var d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        var v = (Math.random() * 255) | 0;
        d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 26;
      }
      tctx.putImageData(img, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      var pat = ctx.createPattern(tile, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, c.width, c.height);
    });
  })();

  /* ---------- canvas helpers shared with scenes ---------- */
  D.makeCanvas = function (w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };
  D.dpr = function () { return Math.min(devicePixelRatio || 1, 1.75); };
})();
