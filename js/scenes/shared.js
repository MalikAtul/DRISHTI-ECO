/* ============================================================
   दृष्टि · PROJECT DRISHTI — scenes/shared.js
   Small toolkit shared by the locket & gloves scenes.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};
  if (!window.THREE) return;
  var T = window.THREE;
  var t3 = D.t3 = {};

  /* ---------- a tiny studio environment (for metal & glass) ---------- */
  var envCache = null;
  t3.envMap = function () {
    if (envCache) return envCache;
    function face(draw) {
      var c = D.makeCanvas(64, 64), ctx = c.getContext('2d');
      draw(ctx); return c;
    }
    function vgrad(top, bottom, streak) {
      return face(function (ctx) {
        var g = ctx.createLinearGradient(0, 0, 0, 64);
        g.addColorStop(0, top); g.addColorStop(1, bottom);
        ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
        if (streak) {
          var s = ctx.createLinearGradient(0, 18, 0, 34);
          s.addColorStop(0, 'rgba(255,236,200,0)');
          s.addColorStop(.5, 'rgba(255,236,200,.85)');
          s.addColorStop(1, 'rgba(255,236,200,0)');
          ctx.fillStyle = s; ctx.fillRect(0, 18, 64, 16);
        }
      });
    }
    var faces = [
      vgrad('#2c3340', '#07080b', true),   /* +x — window light  */
      vgrad('#191e26', '#06070a', false),  /* -x */
      face(function (ctx) { ctx.fillStyle = '#5e5343'; ctx.fillRect(0, 0, 64, 64); }), /* +y warm dim ceiling */
      face(function (ctx) { ctx.fillStyle = '#030405'; ctx.fillRect(0, 0, 64, 64); }), /* -y floor */
      vgrad('#222834', '#07080b', false),  /* +z */
      vgrad('#1c212b', '#06070a', false)   /* -z */
    ];
    envCache = new T.CubeTexture(faces);
    envCache.needsUpdate = true;
    return envCache;
  };

  /* ---------- canvas texture helper ---------- */
  t3.canvasTexture = function (w, h, draw) {
    var c = D.makeCanvas(w, h);
    draw(c.getContext('2d'), w, h);
    var tex = new T.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.encoding = T.sRGBEncoding;
    return tex;
  };

  /* ---------- glow sprite (additive radial) ---------- */
  t3.glow = function (color, size, opacity) {
    var tex = t3.canvasTexture(128, 128, function (ctx) {
      var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0, color);
      g.addColorStop(.45, color.replace(/[\d.]+\)$/, '.28)'));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    });
    var m = new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: opacity == null ? 1 : opacity });
    var s = new T.Sprite(m);
    s.scale.set(size, size, 1);
    return s;
  };

  /* ---------- bilingual label sprite ---------- */
  /* lines: [{ text, font, size(px), color }] — auto-sized pill */
  t3.label = function (lines, opt) {
    opt = opt || {};
    var padX = opt.padX == null ? 26 : opt.padX, padY = opt.padY == null ? 18 : opt.padY, gap = 8;
    var mc = D.makeCanvas(8, 8).getContext('2d');
    var w = 0, h = padY * 2;
    lines.forEach(function (L) {
      mc.font = (L.weight || 500) + ' ' + L.size + 'px ' + (L.font || '"Space Grotesk","Noto Sans Devanagari"');
      w = Math.max(w, mc.measureText(L.text).width);
      h += L.size * 1.32 + gap;
    });
    h -= gap;
    w = Math.ceil(w + padX * 2);
    var c = D.makeCanvas(w * 2, Math.ceil(h) * 2);          /* 2x for crispness */
    var ctx = c.getContext('2d');
    ctx.scale(2, 2);
    if (opt.bg !== false) {
      ctx.fillStyle = opt.bg || 'rgba(8,10,14,.82)';
      ctx.strokeStyle = opt.border || 'rgba(255,158,44,.55)';
      ctx.lineWidth = 1.4;
      var r = opt.radius == null ? 14 : opt.radius;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(1, 1, w - 2, h - 2, r) : ctx.rect(1, 1, w - 2, h - 2);
      ctx.fill(); ctx.stroke();
    }
    var y = padY;
    lines.forEach(function (L) {
      ctx.font = (L.weight || 500) + ' ' + L.size + 'px ' + (L.font || '"Space Grotesk","Noto Sans Devanagari"');
      ctx.fillStyle = L.color || '#f2ede3';
      ctx.textBaseline = 'top'; ctx.textAlign = 'center';
      ctx.fillText(L.text, w / 2, y);
      y += L.size * 1.32 + gap;
    });
    var tex = new T.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.encoding = T.sRGBEncoding;
    var mat = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: opt.opacity == null ? 1 : opt.opacity });
    var spr = new T.Sprite(mat);
    var k = (opt.scale || 1) * 0.0042;
    spr.scale.set(w * k, h * k, 1);
    spr.renderOrder = 20;
    return spr;
  };

  /* ---------- rounded-box via extrude (soft pebble edges) ---------- */
  t3.roundedBox = function (w, h, depth, r, bevel) {
    var s = new T.Shape();
    var x = -w / 2, y = -h / 2;
    r = Math.min(r, w / 2, h / 2);
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    var b = bevel == null ? Math.min(.04, depth / 3) : bevel;
    var g = new T.ExtrudeGeometry(s, {
      depth: Math.max(.001, depth - b * 2), bevelEnabled: true,
      bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 12
    });
    g.center();
    return g;
  };

  /* ---------- soft contact shadow ---------- */
  t3.softShadow = function (size, opacity) {
    var tex = t3.canvasTexture(128, 128, function (ctx) {
      var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, 'rgba(0,0,0,' + (opacity == null ? .55 : opacity) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    });
    var m = new T.Mesh(new T.PlaneGeometry(size, size),
      new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  };

  /* ---------- ambient dust ---------- */
  t3.dust = function (count, spread, color) {
    var g = new T.BufferGeometry();
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - .5) * spread;
      pos[i * 3 + 1] = (Math.random() - .5) * spread * .7;
      pos[i * 3 + 2] = (Math.random() - .5) * spread;
    }
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    var m = new T.PointsMaterial({ color: color || 0xffd9a0, size: .01, transparent: true, opacity: .32, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true });
    var p = new T.Points(g, m);
    p.userData.update = function (t) { p.rotation.y = t * .015; };
    return p;
  };

  /* ---------- scene rig ---------- */
  t3.Rig = function (canvas, fov) {
    this.canvas = canvas;
    this.renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputEncoding = T.sRGBEncoding;
    this.renderer.setPixelRatio(D.dpr());
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(fov || 38, 1, .05, 80);
    this.camera.position.set(0, 0, 5);
    var self = this, fov0 = fov || 38;
    this.resize = function () {
      var w = canvas.clientWidth || canvas.parentElement.clientWidth;
      var h = canvas.clientHeight || canvas.parentElement.clientHeight;
      if (!w || !h) return;
      self.renderer.setSize(w, h, false);
      var aspect = w / h;
      self.camera.aspect = aspect;
      /* portrait screens: widen fov so the horizontal framing survives */
      self.camera.fov = aspect < 1
        ? Math.min(72, 2 * Math.atan(Math.tan(fov0 * Math.PI / 360) / aspect) * 180 / Math.PI)
        : fov0;
      self.camera.updateProjectionMatrix();
    };
    addEventListener('resize', this.resize);
    this.resize();
  };
  t3.Rig.prototype.render = function () { this.renderer.render(this.scene, this.camera); };

  /* ---------- standard studio lights ---------- */
  t3.studio = function (scene) {
    scene.add(new T.HemisphereLight(0x232a36, 0x07080a, .5));
    var key = new T.DirectionalLight(0xffd9a0, .95); key.position.set(3.2, 4.2, 3.4); scene.add(key);
    var rim = new T.DirectionalLight(0x7fb6ff, .6); rim.position.set(-4.2, 2.4, -3.2); scene.add(rim);
    var fill = new T.PointLight(0xff9e2c, .42, 14); fill.position.set(-1.4, -.6, 3.2); scene.add(fill);
    return { key: key, rim: rim, fill: fill };
  };

  /* ---------- step / HUD driver ---------- */
  /* hud: container with .hud-card[data-step]; dots: container that gets <i> per step */
  t3.HudDriver = function (hudEl, dotsEl, count, onStep) {
    this.cards = hudEl ? hudEl.querySelectorAll('.hud-card') : [];
    this.dots = [];
    this.current = -1;
    this.onStep = onStep;
    if (dotsEl) {
      for (var i = 0; i < count; i++) { var d = document.createElement('i'); dotsEl.appendChild(d); this.dots.push(d); }
    }
  };
  t3.HudDriver.prototype.set = function (step) {
    if (step === this.current) return;
    var prev = this.current;
    this.current = step;
    for (var i = 0; i < this.cards.length; i++) this.cards[i].classList.toggle('active', +this.cards[i].getAttribute('data-step') === step);
    for (var j = 0; j < this.dots.length; j++) this.dots[j].classList.toggle('on', j === step);
    if (this.onStep) this.onStep(step, prev);
  };

  /* ---------- keyframe interpolation ---------- */
  t3.smooth = function (t) { return t * t * (3 - 2 * t); };
  /* tracks: array of keyframe objects; s in [0, n-1] → blended plain object */
  t3.sample = function (tracks, s, out) {
    var n = tracks.length;
    var i = Math.max(0, Math.min(n - 2, Math.floor(s)));
    var f = t3.smooth(D.clamp(s - i, 0, 1));
    var a = tracks[i], b = tracks[i + 1];
    out = out || {};
    for (var k in a) {
      if (Array.isArray(a[k])) {
        var o = out[k] || (out[k] = []);
        for (var v = 0; v < a[k].length; v++) o[v] = a[k][v] + (b[k][v] - a[k][v]) * f;
      } else if (typeof a[k] === 'number') {
        out[k] = a[k] + (b[k] - a[k]) * f;
      }
    }
    return out;
  };
})();
