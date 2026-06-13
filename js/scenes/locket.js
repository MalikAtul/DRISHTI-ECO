/* ============================================================
   दृष्टि · PROJECT DRISHTI — scenes/locket.js
   The KAI Locket, modelled part by part:
   shell with a real lens opening, camera stack, speaker
   grille, bone-conduction ripples, live rear screen, chain
   with pendulum physics, vision cone with detections,
   currency & QR demos, and a labelled exploded view.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};
  if (!window.THREE || !D.t3) return;
  var T = window.THREE, t3 = D.t3;

  var section = document.getElementById('kai');
  var canvas = document.getElementById('kai-canvas');
  if (!section || !canvas) return;

  var rig = null, built = false;
  var pe = 0;                       /* eased progress */
  var hud = null;
  var tweens = [];
  function tween(dur, fn) { tweens.push({ t0: performance.now(), dur: dur * 1000, fn: fn }); }

  /* ------- references filled during build ------- */
  var assembly, swing, locket, shellF, shellB, cone, coneRing1, coneRing2,
      holo, notePlane, qrPlane, screenGlow, parts = [],
      dustPts, coneParts, ripples = [], micGlow, lensGlint;
  var sway = { a: 0, v: 0, ax: 0, vx: 0 };
  var K = [
    { cam: [0.00, 0.05, 4.60], look: [0.00, 0.05, 0.00], yaw: 0.00, cone: 0, holo: 0, note: 0, qr: 0, scr: 0, expl: 0 },
    { cam: [2.20, 0.62, 4.05], look: [-.25, 0.22, 1.00], yaw: -.62, cone: 1, holo: 1, note: 0, qr: 0, scr: 0, expl: 0 },
    { cam: [1.70, 0.42, 3.15], look: [-.50, 0.22, 0.45], yaw: 0.55, cone: .9, holo: 0, note: 1, qr: 0, scr: 0, expl: 0 },
    { cam: [1.55, 0.38, 3.00], look: [-.50, 0.18, 0.50], yaw: 0.50, cone: .9, holo: 0, note: 0, qr: 1, scr: 0, expl: 0 },
    { cam: [0.00, 0.12, 3.25], look: [0.00, 0.05, 0.00], yaw: Math.PI, cone: 0, holo: 0, note: 0, qr: 0, scr: 1, expl: 0 },
    { cam: [1.15, 0.25, 5.70], look: [0.10, -.08, 0.00], yaw: Math.PI * 2, cone: 0, holo: 0, note: 0, qr: 0, scr: 0, expl: 1 }
  ];
  var sampled = {};

  var locketModel = null;

  /* ============ build everything ============ */
  function build() {
    built = true;
    rig = new t3.Rig(canvas, 38);
    var scene = rig.scene;
    t3.studio(scene);
    swing = new T.Group(); swing.position.set(0, 2.7, 0); scene.add(swing);
    assembly = new T.Group(); assembly.position.set(0, -2.7, 0); swing.add(assembly);

    /* the locket body + 9 parts + live screen come from the shared builder */
    locketModel = t3.buildLocket();
    locket = locketModel.group; assembly.add(locket);
    parts = locketModel.parts;
    shellF = locketModel.shellF; shellB = locketModel.shellB;
    lensGlint = locketModel.lensGlint; micGlow = locketModel.micGlow;
    screenGlow = locketModel.screen.glow;

    /* ---- chain (the wearable presentation — scroll story only) ---- */
    var chainMat = new T.MeshStandardMaterial({ color: 0x161a21, metalness: .8, roughness: .4, envMap: t3.envMap(), envMapIntensity: .45 });
    function chainStrand(side) {
      var curve = new T.CatmullRomCurve3([
        new T.Vector3(side * .04, .9, 0),
        new T.Vector3(side * .52, 1.55, -.18),
        new T.Vector3(side * 1.02, 2.32, -.38),
        new T.Vector3(side * 1.42, 3.15, -.55)
      ]);
      var n = 26, inst = new T.InstancedMesh(new T.TorusGeometry(.05, .015, 8, 18), chainMat, n);
      var mtx = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), scl = new T.Vector3(1, 1, 1);
      var frames = curve.computeFrenetFrames(n, false);
      for (var i = 0; i < n; i++) {
        var p = curve.getPointAt(i / (n - 1)), tan = frames.tangents[i];
        q.setFromUnitVectors(up, tan);
        q.premultiply(new T.Quaternion().setFromAxisAngle(tan, (i % 2) * Math.PI / 2 + .2));
        mtx.compose(p, q, scl); inst.setMatrixAt(i, mtx);
      }
      inst.instanceMatrix.needsUpdate = true; return inst;
    }
    assembly.add(chainStrand(1));
    assembly.add(chainStrand(-1));

    /* ---- exploded-view labels + leader lines ---- */
    D.fontsReady.then(function () {
      parts.forEach(function (g) {
        var def = g.userData.def;
        if (!def) return;
        var spr = t3.label([
          { text: def.en, size: 26, color: '#f2ede3', weight: 600 },
          { text: def.hi + ' · ' + def.role_en, size: 21, color: '#ff9e2c', font: '"Noto Sans Devanagari","Space Grotesk"' }
        ], { opacity: 0, scale: .55 });
        var lp = g.userData.home.clone().add(g.userData.dir.clone().multiplyScalar(1.55));
        lp.y += .34;
        spr.position.copy(lp);
        locket.add(spr);
        g.userData.label = spr;
        var lineGeo = new T.BufferGeometry().setFromPoints([g.userData.home, lp]);
        var line = new T.Line(lineGeo, new T.LineBasicMaterial({ color: 0xff9e2c, transparent: true, opacity: 0 }));
        locket.add(line);
        g.userData.line = line;
      });
    });

    /* ---- vision cone ---- */
    var coneTex = t3.canvasTexture(64, 256, function (ctx) {
      var g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, 'rgba(255,170,70,.0)');
      g.addColorStop(.25, 'rgba(255,170,70,.55)');
      g.addColorStop(1, 'rgba(255,170,70,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 256);
    });
    var coneGeo = new T.ConeGeometry(.95, 3.3, 40, 1, true);
    coneGeo.translate(0, -1.65, 0);
    coneGeo.rotateX(-Math.PI / 2);
    cone = new T.Mesh(coneGeo, new T.MeshBasicMaterial({
      map: coneTex, transparent: true, opacity: 0, side: T.DoubleSide,
      blending: T.AdditiveBlending, depthWrite: false
    }));
    cone.position.set(0, .28, .3);
    locket.add(cone);
    function scanRing() {
      var r = new T.Mesh(new T.TorusGeometry(1, .006, 8, 60),
        new T.MeshBasicMaterial({ color: 0xffb054, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      r.position.copy(cone.position);
      locket.add(r);
      return r;
    }
    coneRing1 = scanRing(); coneRing2 = scanRing();

    /* particles drifting INTO the eye (the world, entering) */
    (function () {
      var n = 70, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), seedArr = [];
      for (var i = 0; i < n; i++) {
        seedArr.push(Math.random());
        pos[i * 3] = 0; pos[i * 3 + 1] = .28; pos[i * 3 + 2] = .3;
      }
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      coneParts = new T.Points(g, new T.PointsMaterial({ color: 0xffc88a, size: .02, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      coneParts.userData.seeds = seedArr;
      locket.add(coneParts);
    })();

    /* ---- detection holograms ---- */
    holo = new T.Group();
    function bracketRect(w, h, color) {
      var g = new T.Group();
      var L = Math.min(w, h) * .26;
      var mat = new T.LineBasicMaterial({ color: color, transparent: true, opacity: 0 });
      var cs = [[-w / 2, h / 2, 1, -1], [w / 2, h / 2, -1, -1], [-w / 2, -h / 2, 1, 1], [w / 2, -h / 2, -1, 1]];
      cs.forEach(function (c) {
        var p = [
          new T.Vector3(c[0] + c[2] * L, c[1], 0), new T.Vector3(c[0], c[1], 0),
          new T.Vector3(c[0], c[1] + c[3] * L, 0)
        ];
        g.add(new T.Line(new T.BufferGeometry().setFromPoints(p), mat));
      });
      var fill = new T.Mesh(new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      fill.userData.maxOpacity = .06;
      g.add(fill);
      g.userData.lineMat = mat; g.userData.fill = fill;
      return g;
    }
    var person = bracketRect(.55, 1.15, 0xffa040);
    person.position.set(.42, -.05, 2.25);
    var shop = bracketRect(.95, .6, 0xffc06a);
    shop.position.set(-.52, .26, 2.6);
    holo.add(person); holo.add(shop);
    holo.userData.rects = [person, shop];
    locket.add(holo);
    D.fontsReady.then(function () {
      var lp = t3.label([{ text: 'व्यक्ति · person 98%', size: 24, color: '#ffd9a8', font: '"Noto Sans Devanagari","Space Grotesk"' }], { opacity: 0, scale: .42 });
      lp.position.set(.42, .62, 2.25); holo.add(lp); person.userData.tag = lp;
      var ls = t3.label([{ text: 'दुकान · shop 96%', size: 24, color: '#ffd9a8', font: '"Noto Sans Devanagari","Space Grotesk"' }], { opacity: 0, scale: .42 });
      ls.position.set(-.52, .62, 2.6); holo.add(ls); shop.userData.tag = ls;
    });

    /* ---- ₹500 note ---- */
    var noteTex = t3.canvasTexture(512, 224, function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#8d8d99'); g.addColorStop(.5, '#a7a7b4'); g.addColorStop(1, '#8d8d99');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(60,60,75,.5)'; ctx.lineWidth = 2;
      for (var i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(w * .32, h / 2, 24 + i * 13, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#3f3f4d';
      ctx.font = '700 64px "Space Grotesk", sans-serif'; ctx.fillText('500', w - 168, 84);
      ctx.font = '500 30px "Noto Sans Devanagari", sans-serif'; ctx.fillText('पाँच सौ रुपये', w - 218, 132);
      ctx.font = '500 22px "Noto Sans Devanagari", sans-serif'; ctx.fillText('भारतीय रिज़र्व बैंक', 26, 38);
      ctx.fillStyle = 'rgba(63,63,77,.85)'; ctx.font = '700 40px "Space Grotesk", sans-serif';
      ctx.fillText('₹', w - 60, h - 26);
    });
    notePlane = new T.Mesh(new T.PlaneGeometry(.95, .41),
      new T.MeshBasicMaterial({ map: noteTex, transparent: true, opacity: 0, side: T.DoubleSide }));
    notePlane.position.set(-.1, .25, 1.9);
    locket.add(notePlane);

    /* ---- UPI QR card ---- */
    var qrTex = t3.canvasTexture(256, 300, function (ctx, w, h) {
      ctx.fillStyle = '#f4f2ec';
      ctx.fillRect(0, 0, w, h);
      var rnd = D.seeded('rohit-medical-240');
      var cells = 21, cs = 9, ox = (w - cells * cs) / 2, oy = 34;
      ctx.fillStyle = '#14161c';
      for (var yq = 0; yq < cells; yq++) for (var xq = 0; xq < cells; xq++) {
        var fnd = (xq < 7 && yq < 7) || (xq >= cells - 7 && yq < 7) || (xq < 7 && yq >= cells - 7);
        if (!fnd && rnd() > .52) ctx.fillRect(ox + xq * cs, oy + yq * cs, cs - 1, cs - 1);
      }
      function finder(x, y) {
        ctx.fillRect(x, y, 7 * cs - 1, 7 * cs - 1);
        ctx.fillStyle = '#f4f2ec'; ctx.fillRect(x + cs, y + cs, 5 * cs - 1, 5 * cs - 1);
        ctx.fillStyle = '#14161c'; ctx.fillRect(x + 2 * cs, y + 2 * cs, 3 * cs - 1, 3 * cs - 1);
      }
      finder(ox, oy); finder(ox + (cells - 7) * cs, oy); finder(ox, oy + (cells - 7) * cs);
      ctx.fillStyle = '#14161c';
      ctx.font = '700 19px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Rohit Medical Store', w / 2, h - 40);
      ctx.font = '500 15px "Space Grotesk", sans-serif'; ctx.fillStyle = '#5563d8';
      ctx.fillText('UPI  ·  Paytm  ·  ₹240', w / 2, h - 16);
    });
    qrPlane = new T.Mesh(new T.PlaneGeometry(.62, .73),
      new T.MeshBasicMaterial({ map: qrTex, transparent: true, opacity: 0, side: T.DoubleSide }));
    qrPlane.position.set(-.15, .2, 1.8);
    locket.add(qrPlane);

    /* ---- bone-conduction ripples (rear demo) ---- */
    for (var ri = 0; ri < 3; ri++) {
      var rr = new T.Mesh(new T.TorusGeometry(.2, .008, 8, 48),
        new T.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      rr.position.set(.34, -.3, -.18);   /* rear face — visible in the captions step */
      locket.add(rr);
      ripples.push(rr);
    }

    /* ---- atmosphere ---- */
    dustPts = t3.dust(200, 9);
    scene.add(dustPts);
    var shadow = t3.softShadow(4, .5);
    shadow.position.y = -1.7;
    scene.add(shadow);

    /* HUD driver */
    hud = new t3.HudDriver(document.getElementById('kai-hud'), document.getElementById('kai-dots'), 6, onStep);
    hud.set(0);
  }

  /* ============ step events: typing, latency, pulses ============ */
  function animateLatency(el, target) {
    if (!el) return;
    var t0 = performance.now(), dur = 1300;
    (function step(now) {
      var p = D.clamp((now - t0) / dur, 0, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + ' ms';
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function onStep(i) {
    var els = {
      scene: document.getElementById('type-scene'),
      note: document.getElementById('type-note'),
      qr: document.getElementById('type-qr'),
      cap: document.getElementById('type-caption')
    };
    if (i === 1) {
      D.typeInto(els.scene, D.t('type.scene'), 30);
      animateLatency(document.getElementById('lat-1'), 384);
      if (micGlow) tween(.9, function (p) { micGlow.material.opacity = Math.sin(p * Math.PI) * .9; micGlow.scale.setScalar(.3 + p * .9); });
    } else D.untype(els.scene);
    if (i === 2) D.typeInto(els.note, D.t('type.note'), 22); else D.untype(els.note);
    if (i === 3) D.typeInto(els.qr, D.t('type.qr'), 22); else D.untype(els.qr);
    if (i === 4) {
      D.typeInto(els.cap, D.t('type.caption'), 24);
      locketModel.screen.setLine(D.t('type.caption'));
    } else D.untype(els.cap);
  }

  /* ============ per-frame update ============ */
  var screenAccT = 0, lastInView = false;
  function update(t, dt) {
    if (!built) return;
    var visible = D.inView(section, 120);
    if (!visible) { lastInView = false; return; }
    if (!lastInView) { rig.resize(); lastInView = true; }

    var p = D.pinProgress(section);
    pe = D.lerp(pe, p, 1 - Math.pow(.002, dt));
    var s = pe * 5;
    var k = t3.sample(K, s, sampled);
    if (hud) hud.set(D.clamp(Math.round(s), 0, 5));

    /* camera */
    rig.camera.position.set(k.cam[0], k.cam[1], k.cam[2]);
    rig.camera.lookAt(k.look[0], k.look[1], k.look[2]);

    /* pendulum sway (mouse-aware) */
    var target = D.mouse.nx * .055;
    var acc = (-sway.a + target) * 4.2 - sway.v * 1.7 - Math.sin(sway.a) * 2.2;
    sway.v += acc * dt; sway.a += sway.v * dt;
    var accX = (-sway.ax + D.mouse.ny * .02) * 3.5 - sway.vx * 1.6;
    sway.vx += accX * dt; sway.ax += sway.vx * dt;
    swing.rotation.z = sway.a + Math.sin(t * .55) * .013;
    swing.rotation.x = sway.ax + Math.cos(t * .4) * .009;

    /* locket yaw + idle bob */
    locket.rotation.y = k.yaw;
    locket.position.y = Math.sin(t * 1.1) * .035;
    locket.rotation.x = Math.sin(t * .8) * .02;

    /* explode */
    var ex = k.expl;
    locketModel.setExplode(ex);
    for (var i = 0; i < parts.length; i++) {
      var g = parts[i], u = g.userData;
      if (u.label) {
        var lo = D.clamp((ex - .4 - i * .045) * 4, 0, 1);
        u.label.material.opacity = lo;
        u.line.material.opacity = lo * .55;
        var lp = u.home.clone().addScaledVector(u.dir, ex * 1.15 + .55); lp.y += .3;
        u.label.position.copy(lp);
        var posAttr = u.line.geometry.attributes.position;
        posAttr.setXYZ(0, g.position.x, g.position.y, g.position.z);
        posAttr.setXYZ(1, lp.x, lp.y - .14, lp.z);
        posAttr.needsUpdate = true;
      }
    }

    /* vision cone + scan rings + inbound particles */
    cone.material.opacity = k.cone * .16;
    [
      [coneRing1, (t * .5) % 1],
      [coneRing2, (t * .5 + .5) % 1]
    ].forEach(function (rp) {
      var ring = rp[0], rt = rp[1];
      ring.scale.setScalar(.27 + rt * 2.6);  /* radius grows along the cone */
      ring.position.set(0, .28, .3 + rt * 3.3);
      ring.material.opacity = k.cone * .35 * Math.sin(rt * Math.PI);
    });
    coneParts.material.opacity = k.cone * .85;
    if (k.cone > .02) {
      var pa = coneParts.geometry.attributes.position, seeds = coneParts.userData.seeds;
      for (var ci = 0; ci < seeds.length; ci++) {
        var ph = (seeds[ci] + t * .12 * (0.5 + seeds[ci])) % 1;
        var depth = (1 - ph) * 3.1 + .25;
        var rr = (depth / 3.3) * .85;
        var ang = seeds[ci] * 77 + t * (.15 + seeds[ci] * .2);
        pa.setXYZ(ci, Math.cos(ang) * rr * (0.3 + .7 * seeds[ci]), .28 + Math.sin(ang) * rr * (0.3 + .7 * seeds[ci]), .3 + depth);
      }
      pa.needsUpdate = true;
    }

    /* holograms */
    holo.userData.rects.forEach(function (r, idx) {
      var o = k.holo;
      r.userData.lineMat.opacity = o * .95;
      r.userData.fill.material.opacity = o * r.userData.fill.userData.maxOpacity;
      if (r.userData.tag) r.userData.tag.material.opacity = o;
      r.position.y += Math.sin(t * 1.4 + idx * 2) * .0012;
    });

    /* note & QR */
    notePlane.material.opacity = k.note;
    notePlane.visible = k.note > .01;
    if (notePlane.visible) {
      notePlane.position.y = .25 + Math.sin(t * 1.3) * .04 + (1 - k.note) * -.25;
      notePlane.lookAt(rig.camera.position);
      notePlane.rotateZ(Math.sin(t * .7) * .05);
    }
    qrPlane.material.opacity = k.qr;
    qrPlane.visible = k.qr > .01;
    if (qrPlane.visible) {
      qrPlane.position.y = .2 + Math.sin(t * 1.2) * .04 + (1 - k.qr) * -.25;
      qrPlane.lookAt(rig.camera.position);
      qrPlane.rotateZ(Math.sin(t * .9) * .04);
    }

    /* rear screen + glow + ripples */
    screenAccT += dt;
    if (screenAccT > .08 && (k.scr > .02 || k.expl > .05 || s > 3.2)) {
      screenAccT = 0;
      locketModel.screen.draw(t, Math.max(.15, k.scr));
    }
    screenGlow.material.opacity = k.scr * .5;
    ripples.forEach(function (rr2, idx2) {
      var rp2 = (t * .6 + idx2 / 3) % 1;
      rr2.scale.setScalar(.3 + rp2 * 2.2);
      rr2.material.opacity = k.scr * .4 * (1 - rp2);
    });

    /* lens glint breathing */
    if (lensGlint) lensGlint.material.opacity = .35 + Math.sin(t * 2.2) * .2;

    dustPts.userData.update(t);

    /* tweens */
    var now = performance.now();
    for (var ti = tweens.length - 1; ti >= 0; ti--) {
      var tw = tweens[ti], tp = (now - tw.t0) / tw.dur;
      if (tp >= 1) { tw.fn(1); tweens.splice(ti, 1); }
      else tw.fn(tp);
    }

    rig.render();
  }

  /* ============ lazy init ============ */
  var initIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && !built) {
        initIO.disconnect();
        try { build(); } catch (e) { canvas.style.display = 'none'; }
      }
    });
  }, { rootMargin: '900px' });
  initIO.observe(section);
  D.onTick(update);
})();
