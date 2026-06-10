/* ============================================================
   दृष्टि · PROJECT DRISHTI — effects.js
   The overture, hero field, story interactions, architecture
   flows, ISL gallery, journey map, creator iris and the
   light-leaving footer.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};

  /* ════════ OVERTURE ════════ */
  D.overture = function () {
    var ov = document.getElementById('overture');
    if (!ov) return;
    var lines = ov.querySelectorAll('.ov-line');
    var word = ov.querySelector('.ov-word');
    var done = false;
    document.body.style.overflow = 'hidden';

    function finish() {
      if (done) return;
      done = true;
      ov.classList.add('blooming');
      setTimeout(function () {
        ov.classList.add('gone');
        document.body.style.overflow = '';
        document.body.classList.add('started');
        setTimeout(function () { ov.remove(); }, 1800);
      }, 700);
    }
    if (D.reduced || location.hash) {
      ov.remove();
      document.body.style.overflow = '';
      document.body.classList.add('started');
      return;
    }
    var t = 0, steps = [];
    lines.forEach(function (ln) {
      steps.push([t, function () { ln.classList.add('on'); }]);
      steps.push([t + 2300, function () { ln.classList.remove('on'); ln.classList.add('off'); }]);
      t += 2650;
    });
    steps.push([t + 200, function () { word.classList.add('on'); }]);
    steps.push([t + 3400, finish]);
    var timers = steps.map(function (s) { return setTimeout(s[1], s[0] + 500); });
    function skip() {
      timers.forEach(clearTimeout);
      finish();
      ov.removeEventListener('click', skip);
    }
    ov.addEventListener('click', skip);
    var sk = document.getElementById('ov-skip');
    if (sk) sk.addEventListener('click', function (e) { e.stopPropagation(); skip(); });
  };

  /* ════════ HERO PARTICLE FIELD ════════ */
  D.heroField = function () {
    var c = document.getElementById('hero-field');
    var hero = document.getElementById('hero');
    if (!c || D.reduced) return;
    var ctx = c.getContext('2d');
    var pts = [], W = 0, H = 0;
    function size() {
      W = c.width = hero.clientWidth * D.dpr();
      H = c.height = hero.clientHeight * D.dpr();
      pts = [];
      var n = Math.min(750, Math.floor(W * H / 3800));
      for (var i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .08, vy: (Math.random() - .5) * .08,
          r: .6 + Math.random() * 1.5, tw: Math.random() * 7, a: .12 + Math.random() * .4
        });
      }
    }
    size(); addEventListener('resize', size);
    D.onTick(function (t) {
      if (!D.inView(hero, 50)) return;
      ctx.clearRect(0, 0, W, H);
      var mx = D.mouse.sx * D.dpr(), my = D.mouse.sy * D.dpr();
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x += W; if (p.x > W) p.x -= W;
        if (p.y < 0) p.y += H; if (p.y > H) p.y -= H;
        var dx = p.x - mx, dy = p.y - my;
        var d2 = dx * dx + dy * dy;
        var R = 150 * D.dpr();
        var near = 0;
        if (d2 < R * R) {
          var d = Math.sqrt(d2) || 1;
          var f = (1 - d / R);
          p.x += (dx / d) * f * 2.6;
          p.y += (dy / d) * f * 2.6;
          near = f;
        }
        var tw = .55 + .45 * Math.sin(t * 1.4 + p.tw);
        var alpha = p.a * tw + near * .5;
        ctx.beginPath();
        ctx.fillStyle = near > .08
          ? 'rgba(255,170,80,' + alpha.toFixed(3) + ')'
          : 'rgba(236,230,216,' + (alpha * .8).toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r * (1 + near * .8), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  };

  /* ════════ SIGHT — the veil follows the cursor ════════ */
  D.veil = function () {
    var wrap = document.getElementById('veil-wrap');
    var text = document.getElementById('veil-text');
    if (!wrap || !text) return;
    if (D.reduced) { text.style.webkitMaskImage = 'none'; text.style.maskImage = 'none'; return; }
    function setMask(x, y) {
      text.style.setProperty('--vx', x + 'px');
      text.style.setProperty('--vy', y + 'px');
    }
    if (D.isTouch) {
      D.onTick(function (t) {
        if (!D.inView(wrap, 0)) return;
        var r = text.getBoundingClientRect();
        setMask(r.width * (.5 + .42 * Math.sin(t * .55)), r.height * (.5 + .42 * Math.sin(t * .34 * 2.1)));
      });
      return;
    }
    D.onTick(function () {
      if (!D.inView(wrap, 0)) return;
      var r = text.getBoundingClientRect();
      setMask(D.mouse.sx - r.left, D.mouse.sy - r.top);
    });
  };

  /* ════════ SOUND — the flat line ════════ */
  D.wave = function () {
    var c = document.getElementById('wave-canvas');
    if (!c) return;
    var ctx = c.getContext('2d');
    var W = 0, H = 0;
    function size() {
      var r = c.parentElement.getBoundingClientRect();
      W = c.width = r.width * D.dpr();
      H = c.height = r.height * D.dpr();
    }
    size(); addEventListener('resize', size);
    D.onTick(function (t) {
      if (!D.inView(c.parentElement, 40)) return;
      ctx.clearRect(0, 0, W, H);
      var r = c.getBoundingClientRect();
      var inCanvas = D.mouse.sx > r.left && D.mouse.sx < r.right && D.mouse.sy > r.top && D.mouse.sy < r.bottom;
      /* the zone of his silence follows your cursor; otherwise it drifts */
      var zx = inCanvas && !D.isTouch
        ? (D.mouse.sx - r.left) * D.dpr()
        : W * (.5 + .35 * Math.sin(t * .3));
      var zr = W * .13;
      var mid = H * .52;
      ctx.lineWidth = 1.6 * D.dpr();
      ctx.strokeStyle = 'rgba(255,158,44,.75)';
      ctx.beginPath();
      for (var x = 0; x <= W; x += 3) {
        var noise =
          Math.sin(x * .021 + t * 3.1) * Math.sin(x * .0048 + t * 1.1) * .65 +
          Math.sin(x * .093 + t * 9.0) * .35;
        var damp = Math.min(1, Math.abs(x - zx) / zr);
        damp = damp * damp;
        var y = mid + noise * H * .26 * damp;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      /* mark the silence */
      ctx.strokeStyle = 'rgba(242,237,227,.18)';
      ctx.lineWidth = 1 * D.dpr();
      ctx.beginPath();
      ctx.arc(zx, mid, zr * .55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(242,237,227,.5)';
      ctx.font = (10 * D.dpr()) + 'px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(D.lang === 'hi' ? 'वह' : 'him', zx, mid + zr * .55 + 14 * D.dpr());
    });
  };

  /* ════════ DIVIDE — price counters ════════ */
  D.divide = function () {
    var sec = document.getElementById('divide');
    var them = document.getElementById('price-them');
    var us = document.getElementById('price-us');
    if (!sec || !them || !us) return;
    var ran = false;
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || ran) return;
      ran = true; io.disconnect();
      var t0 = performance.now(), dur = 2400;
      (function step(now) {
        var p = D.clamp((now - t0) / dur, 0, 1);
        var e = 1 - Math.pow(1 - p, 3);
        them.textContent = '₹' + Math.round(D.lerp(50000, 200000, e)).toLocaleString('en-IN');
        us.textContent = '₹' + Math.round(D.lerp(200000, 8000, e)).toLocaleString('en-IN');
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: .45 });
    io.observe(sec);
  };

  /* ════════ ARCHITECTURE FLOWS ════════ */
  D.architecture = function () {
    var defs = [
      { el: document.getElementById('arch-kai'), data: D.ARCH_KAI, g: false },
      { el: document.getElementById('arch-gloves'), data: D.ARCH_GLOVES, g: true }
    ];
    function render() {
      defs.forEach(function (def) {
        if (!def.el) return;
        if (def.g) def.el.setAttribute('data-g', '1');
        def.el.innerHTML = def.data.map(function (n) {
          return '<div class="arch-node"><p class="a-hi">' + n.hi + '</p>' +
                 '<p class="a-en">' + n.en + '</p>' +
                 '<p class="a-tech">' + n.tech + '</p></div>';
        }).join('');
      });
    }
    render();
    D.onLang(render);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var nodes = en.target.querySelectorAll('.arch-node');
        nodes.forEach(function (n, i) {
          setTimeout(function () { n.classList.add('lit'); }, 160 + i * 330);
        });
        io.unobserve(en.target);
      });
    }, { threshold: .35 });
    defs.forEach(function (d) { if (d.el) io.observe(d.el); });
  };

  /* ════════ ISL SIGNS — gallery + sensor portraits ════════ */
  D.signs = function () {
    var grid = document.getElementById('signs-grid');
    var modal = document.getElementById('sign-modal');
    if (!grid || !modal) return;
    var word = document.getElementById('sm-word');
    var en = document.getElementById('sm-en');
    var portrait = document.getElementById('sm-portrait');
    var speakBtn = document.getElementById('sm-speak');
    var current = null;

    /* 14 bars: 8 flex + 6 motion */
    for (var i = 0; i < 14; i++) {
      var bar = document.createElement('i');
      if (i >= 8) bar.className = 'gy';
      portrait.appendChild(bar);
    }
    var bars = portrait.querySelectorAll('i');

    D.SIGNS.forEach(function (s) {
      var chip = document.createElement('button');
      chip.className = 'sign-chip';
      chip.innerHTML = '<span class="s-hi">' + s.hi + '</span><span class="s-en">' + s.en + '</span>';
      chip.setAttribute('data-cursor', D.lang === 'hi' ? 'छुइए' : 'touch');
      chip.addEventListener('click', function () { open(s); });
      grid.appendChild(chip);
    });

    function open(s) {
      current = s;
      word.textContent = s.hi;
      en.textContent = s.en;
      modal.classList.add('open');
      bars.forEach(function (b) { b.style.height = '6%'; });
      var rnd = D.seeded('sign·' + s.hi);
      setTimeout(function () {
        bars.forEach(function (b, idx) {
          b.style.transitionDelay = (idx * 28) + 'ms';
          b.style.height = Math.round(14 + rnd() * 84) + '%';
        });
      }, 60);
    }
    function close() {
      modal.classList.remove('open');
      try { speechSynthesis.cancel(); } catch (e) {}
    }
    document.getElementById('sm-close').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    speakBtn.addEventListener('click', function () { if (current) D.speak(current.hi); });
    if ('speechSynthesis' in window) speechSynthesis.getVoices(); /* warm the voice list */
  };

  /* ════════ JOURNEY ════════ */
  D.journey = function () {
    var track = document.getElementById('journey-track');
    var stations = document.getElementById('jr-stations');
    var path = document.getElementById('jr-path');
    var lit = document.getElementById('jr-path-lit');
    if (!track || !stations || !path) return;
    var len = path.getTotalLength();
    lit.style.strokeDasharray = len + ' ' + len;
    lit.style.strokeDashoffset = String(len);

    function render() {
      stations.innerHTML = '';
      D.JOURNEY.forEach(function (st) {
        var pt = path.getPointAtLength(st.at * len);
        var div = document.createElement('div');
        div.className = 'jr-st ' + st.state;
        div.style.left = (pt.x / 1200 * 100) + '%';
        div.style.top = (pt.y / 260 * 100) + '%';
        div.innerHTML = '<span class="dot"></span><span class="l1">' + (D.lang === 'hi' ? st.hi : st.en) +
                        '</span><span class="l2">' + (D.lang === 'hi' ? st.sub_hi : st.sub_en) + '</span>';
        stations.appendChild(div);
      });
    }
    render();
    D.onLang(render);

    /* the light travels as you arrive — up to "you are here" */
    var target = 0.41 * len, cur = 0;
    D.onTick(function (t, dt) {
      if (!D.inView(track, 0)) return;
      var r = track.getBoundingClientRect();
      var seen = D.clamp(1.25 - (r.top / innerHeight), 0, 1);
      var want = target * D.ease(seen);
      cur = D.lerp(cur, want, 1 - Math.pow(.01, dt));
      lit.style.strokeDashoffset = String(len - cur);
    });
  };

  /* ════════ CREATOR ════════ */
  D.creator = function () {
    /* skill chips */
    var chips = document.getElementById('skill-chips');
    function renderSkills() {
      if (!chips) return;
      chips.innerHTML = '';
      D.SKILLS.forEach(function (s) {
        var el = document.createElement('span');
        el.className = 'skill-chip';
        el.textContent = D.lang === 'hi' ? s.hi : s.en;
        chips.appendChild(el);
      });
    }
    renderSkills();
    D.onLang(renderSkills);

    /* project list */
    var list = document.getElementById('proj-list');
    var GLYPHS = '█▓▒░╳╱╲#@%&$01';
    function renderProjects() {
      if (!list) return;
      list.innerHTML = '';
      D.PROJECTS.forEach(function (p) {
        var li = document.createElement('li');
        li.className = 'proj-item' + (p.live ? ' live' : '') + (p.secret ? ' secret' : '');
        li.innerHTML = '<span class="p-n">' + p.n + '</span><span class="p-name">' + (D.lang === 'hi' ? p.hi : p.en) +
                       '</span><span class="p-note">' + (D.lang === 'hi' ? p.note_hi : p.note_en) + '</span>';
        if (p.secret && !D.reduced) {
          var nameEl = li.querySelector('.p-name');
          var orig = nameEl.textContent;
          li.addEventListener('mouseenter', function () {
            var n = 0;
            var iv = setInterval(function () {
              n++;
              nameEl.textContent = orig.split('').map(function () {
                return GLYPHS[(Math.random() * GLYPHS.length) | 0];
              }).join('');
              if (n > 9) { clearInterval(iv); nameEl.textContent = orig; }
            }, 45);
          });
        }
        list.appendChild(li);
      });
    }
    renderProjects();
    D.onLang(renderProjects);

    /* generative iris — an eye that watches the cursor */
    var c = document.getElementById('iris-canvas');
    var wrap = document.getElementById('iris');
    if (!c || !wrap) return;
    var ctx = c.getContext('2d');
    var S = 320;
    c.width = S; c.height = S;
    var rnd = D.seeded('atul-malik-gohana');
    var arcs = [];
    for (var i = 0; i < 26; i++) {
      arcs.push({
        r: 38 + i * 4.4 + rnd() * 3,
        a0: rnd() * Math.PI * 2,
        sweep: .5 + rnd() * 4.6,
        w: .8 + rnd() * 2.6,
        sp: (rnd() - .5) * .35,
        hue: rnd()
      });
    }
    D.onTick(function (t) {
      if (!D.inView(wrap, 100)) return;
      ctx.clearRect(0, 0, S, S);
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, 0, S, S);
      var r = wrap.getBoundingClientRect();
      var dx = D.clamp((D.mouse.sx - (r.left + r.width / 2)) / 260, -1, 1);
      var dy = D.clamp((D.mouse.sy - (r.top + r.height / 2)) / 260, -1, 1);
      var cx = S / 2 + dx * 16, cy = S / 2 + dy * 16;
      for (var i2 = 0; i2 < arcs.length; i2++) {
        var a = arcs[i2];
        ctx.beginPath();
        ctx.strokeStyle = a.hue > .72
          ? 'rgba(143,232,255,' + (.25 + a.hue * .3) + ')'
          : 'rgba(255,' + Math.round(130 + a.hue * 70) + ',60,' + (.3 + a.hue * .45) + ')';
        ctx.lineWidth = a.w;
        ctx.arc(cx, cy, a.r, a.a0 + t * a.sp, a.a0 + t * a.sp + a.sweep);
        ctx.stroke();
      }
      /* pupil */
      var g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
      g.addColorStop(0, '#000');
      g.addColorStop(.8, '#02050a');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,180,.85)';
      ctx.beginPath(); ctx.arc(cx + 9, cy - 9, 4.2, 0, Math.PI * 2); ctx.fill();
    });
  };

  /* ════════ FOOTER — leave a light behind ════════ */
  D.footer = function () {
    var c = document.getElementById('footer-canvas');
    var stage = c && c.parentElement;
    var countEl = document.getElementById('marks-count');
    if (!c) return;
    var ctx = c.getContext('2d');
    var expo = document.createElement('canvas');
    var ectx = expo.getContext('2d');
    var W = 0, H = 0;
    var stored = [];
    var session = [];
    var lastSaved = 0, lastPt = null;
    try { stored = JSON.parse(localStorage.getItem('drishti.marks') || '[]'); } catch (e) { stored = []; }
    var visits = 0;
    try {
      visits = parseInt(localStorage.getItem('drishti.visits') || '0', 10) + 1;
      localStorage.setItem('drishti.visits', String(visits));
    } catch (e) {}
    function updateCount() {
      if (countEl) countEl.textContent = (stored.length + session.length).toLocaleString('en-IN');
    }
    function drawStar(cx2, x, y, r, a) {
      var g = cx2.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,200,130,' + a + ')');
      g.addColorStop(.4, 'rgba(255,158,44,' + (a * .45) + ')');
      g.addColorStop(1, 'rgba(255,158,44,0)');
      cx2.fillStyle = g;
      cx2.beginPath(); cx2.arc(x, y, r, 0, Math.PI * 2); cx2.fill();
    }
    function size() {
      var r = stage.getBoundingClientRect();
      W = c.width = expo.width = r.width * D.dpr();
      H = c.height = expo.height = r.height * D.dpr();
      ectx.clearRect(0, 0, W, H);
      /* repaint everything ever left here */
      ectx.globalCompositeOperation = 'lighter';
      stored.concat(session).forEach(function (m) {
        drawStar(ectx, m[0] * W, m[1] * H, 7 * D.dpr(), .5);
      });
    }
    size(); addEventListener('resize', size);
    updateCount();

    function leave(x, y, strong) {
      var m = [x / W, y / H];
      session.push(m);
      if (session.length + stored.length > 4000) stored.splice(0, 80);
      ectx.globalCompositeOperation = 'lighter';
      drawStar(ectx, x, y, (strong ? 13 : 8) * D.dpr(), strong ? .8 : .5);
      updateCount();
      save();
    }
    var saveTimer = null;
    function save() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        try { localStorage.setItem('drishti.marks', JSON.stringify(stored.concat(session).slice(-4000))); } catch (e) {}
      }, 600);
    }
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) * D.dpr(), y = (e.clientY - r.top) * D.dpr();
      if (lastPt) {
        var dx = x - lastPt[0], dy = y - lastPt[1];
        if (dx * dx + dy * dy < Math.pow(26 * D.dpr(), 2)) return;
      }
      lastPt = [x, y];
      leave(x, y, e.buttons > 0);
    });
    c.addEventListener('pointerdown', function (e) {
      var r = c.getBoundingClientRect();
      leave((e.clientX - r.left) * D.dpr(), (e.clientY - r.top) * D.dpr(), true);
    });

    /* render: exposure + living shimmer */
    D.onTick(function (t) {
      if (!D.inView(stage, 60)) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(expo, 0, 0);
      /* shimmer a few of the stars */
      ctx.globalCompositeOperation = 'lighter';
      var all = stored.concat(session);
      var step = Math.max(1, Math.floor(all.length / 60));
      for (var i = 0; i < all.length; i += step) {
        var tw = .5 + .5 * Math.sin(t * 1.3 + i * 1.7);
        drawStar(ctx, all[i][0] * W, all[i][1] * H, (3 + tw * 4) * D.dpr(), .12 + tw * .2);
      }
      ctx.globalCompositeOperation = 'source-over';
      /* cursor lantern */
      var r = c.getBoundingClientRect();
      if (!D.isTouch && D.mouse.sy > r.top && D.mouse.sy < r.bottom) {
        drawStar(ctx, (D.mouse.sx - r.left) * D.dpr(), (D.mouse.sy - r.top) * D.dpr(), 26 * D.dpr(), .25);
      }
    });
  };

  /* ════════ NAV + LANGUAGE ════════ */
  D.chrome = function () {
    var lt = document.getElementById('lang-toggle');
    if (lt) lt.addEventListener('click', function () {
      D.setLang(D.lang === 'hi' ? 'en' : 'hi');
    });
    document.querySelectorAll('#topnav a, .wordmark').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id[0] !== '#') return;
        var el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        window.scrollTo({ top: el.offsetTop, behavior: D.reduced ? 'auto' : 'smooth' });
      });
    });
  };
})();
