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
      holo, notePlane, qrPlane, screenTex, screenGlow, parts = [],
      dustPts, coneParts, ripples = [], micGlow, lensGlint;
  var screenCtx, screenCanvas, screenLine = '', screenChars = 0;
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

  /* ============ materials ============ */
  function materials() {
    var env = t3.envMap();
    return {
      body:   new T.MeshStandardMaterial({ color: 0x0f1217, metalness: .62, roughness: .48, envMap: env, envMapIntensity: .5 }),
      saff:   new T.MeshStandardMaterial({ color: 0xb8722b, metalness: .85, roughness: .28, envMap: env, envMapIntensity: .85 }),
      dark:   new T.MeshStandardMaterial({ color: 0x161a21, metalness: .8, roughness: .4, envMap: env, envMapIntensity: .45 }),
      glass:  new T.MeshStandardMaterial({ color: 0x0a1018, metalness: 1, roughness: .07, envMap: env, envMapIntensity: 1.1 }),
      steel:  new T.MeshStandardMaterial({ color: 0x8d96a0, metalness: .9, roughness: .32, envMap: env, envMapIntensity: .7 }),
      copper: new T.MeshStandardMaterial({ color: 0xc97b3a, metalness: .9, roughness: .35, envMap: env, envMapIntensity: .7 })
    };
  }

  /* ============ PCB texture painter ============ */
  function pcbTexture(base, silk, label, seed) {
    return t3.canvasTexture(256, 128, function (ctx, w, h) {
      ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
      var rnd = D.seeded(seed || label || 'pcb');
      ctx.strokeStyle = silk; ctx.lineWidth = 2; ctx.globalAlpha = .5;
      for (var i = 0; i < 10; i++) {                       /* traces */
        ctx.beginPath();
        var x = rnd() * w, y = rnd() * h;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rnd() - .5) * 90, y);
        ctx.lineTo(x + (rnd() - .5) * 90, y + (rnd() - .5) * 60);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#d8b75a';                           /* pads */
      for (var p = 0; p < 14; p++) ctx.fillRect(8 + p * 17, h - 12, 9, 7);
      for (var q = 0; q < 14; q++) ctx.fillRect(8 + q * 17, 5, 9, 7);
      if (label) {
        ctx.fillStyle = 'rgba(242,237,227,.85)';
        ctx.font = '600 17px "Space Grotesk", sans-serif';
        ctx.fillText(label, 12, h / 2 + 6);
      }
    });
  }

  function board(w, h, texBase, silk, label, chips) {
    var g = new T.Group();
    var tex = pcbTexture(texBase, silk, label, label);
    var m = new T.Mesh(new T.BoxGeometry(w, h, .022),
      new T.MeshStandardMaterial({ map: tex, roughness: .55, metalness: .25 }));
    g.add(m);
    (chips || []).forEach(function (c) {
      var chip = new T.Mesh(new T.BoxGeometry(c[2], c[3], c[4] || .03),
        new T.MeshStandardMaterial({ color: c[5] || 0x101114, roughness: .35, metalness: .6 }));
      chip.position.set(c[0], c[1], .025);
      g.add(chip);
    });
    return g;
  }

  /* ============ build everything ============ */
  function build() {
    built = true;
    rig = new t3.Rig(canvas, 38);
    var scene = rig.scene;
    t3.studio(scene);
    var M = materials();

    swing = new T.Group(); swing.position.set(0, 2.7, 0); scene.add(swing);
    assembly = new T.Group(); assembly.position.set(0, -2.7, 0); swing.add(assembly);
    locket = new T.Group(); assembly.add(locket);

    /* ---- shell halves (rounded, with real openings) ---- */
    var shellShapeF = (function () {
      var s = new T.Shape();
      var w = 1.7, h = 1.5, r = .52, x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      var hole = new T.Path();
      hole.absarc(0, .28, .27, 0, Math.PI * 2, true);      /* the eye opening */
      s.holes.push(hole);
      return s;
    })();
    var shellShapeB = (function () {
      var s = new T.Shape();
      var w = 1.7, h = 1.5, r = .52, x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      var win = new T.Path();                              /* screen window */
      var ww = .86, wh = .64, wr = .1, wx = -ww / 2, wy = -.02 - wh / 2;
      win.moveTo(wx + wr, wy);
      win.lineTo(wx + ww - wr, wy); win.quadraticCurveTo(wx + ww, wy, wx + ww, wy + wr);
      win.lineTo(wx + ww, wy + wh - wr); win.quadraticCurveTo(wx + ww, wy + wh, wx + ww - wr, wy + wh);
      win.lineTo(wx + wr, wy + wh); win.quadraticCurveTo(wx, wy + wh, wx, wy + wh - wr);
      win.lineTo(wx, wy + wr); win.quadraticCurveTo(wx, wy, wx + wr, wy);
      s.holes.push(win);
      return s;
    })();
    function shellGeo(shape) {
      var g = new T.ExtrudeGeometry(shape, { depth: .16, bevelEnabled: true, bevelThickness: .055, bevelSize: .055, bevelSegments: 5, curveSegments: 26 });
      g.center();
      return g;
    }
    shellF = new T.Mesh(shellGeo(shellShapeF), M.body); shellF.position.z = .135; locket.add(shellF);
    shellB = new T.Mesh(shellGeo(shellShapeB), M.body); shellB.position.z = -.135; locket.add(shellB);

    /* ---- lens bezel on the front shell (shellF local: front face ≈ z .135) ---- */
    var bezel = new T.Mesh(new T.TorusGeometry(.27, .034, 18, 48), M.saff);
    bezel.position.set(0, .28, .135); shellF.add(bezel);

    /* ---- speaker grille (front, lower-left) ---- */
    var grilleTex = t3.canvasTexture(128, 128, function (ctx) {
      ctx.fillStyle = '#12151a'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#05070a';
      for (var r = 0; r < 5; r++) {
        var n = 1 + r * 6;
        for (var i = 0; i < n; i++) {
          var a = (i / n) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(64 + Math.cos(a) * r * 11, 64 + Math.sin(a) * r * 11, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    var grille = new T.Mesh(new T.CircleGeometry(.165, 36),
      new T.MeshStandardMaterial({ map: grilleTex, roughness: .8, metalness: .3 }));
    grille.position.set(-.36, -.33, .137); shellF.add(grille);
    var grilleRim = new T.Mesh(new T.TorusGeometry(.168, .012, 10, 40), M.dark);
    grilleRim.position.copy(grille.position); shellF.add(grilleRim);

    /* ---- mic port + button + USB ---- */
    var mic = new T.Mesh(new T.CircleGeometry(.022, 16), new T.MeshBasicMaterial({ color: 0x000000 }));
    mic.position.set(.38, .52, .137); shellF.add(mic);
    var micRing = new T.Mesh(new T.TorusGeometry(.03, .007, 8, 24), M.dark);
    micRing.position.copy(mic.position); shellF.add(micRing);
    micGlow = t3.glow('rgba(255,158,44,1)', .5, 0);
    micGlow.position.set(.38, .52, .18); shellF.add(micGlow);
    var btn = new T.Mesh(new T.CapsuleGeometry(.035, .12, 6, 12), M.saff);
    btn.rotation.z = Math.PI / 2; btn.position.set(.86, .22, 0); locket.add(btn);
    var usb = new T.Mesh(new T.BoxGeometry(.2, .05, .07), M.dark);
    usb.position.set(0, -.76, 0); locket.add(usb);

    /* ---- etched दृष्टि on the front ---- */
    var etchTex = t3.canvasTexture(256, 96, function (ctx) {
      ctx.clearRect(0, 0, 256, 96);
      ctx.font = '400 44px "Tiro Devanagari Hindi", serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,170,80,.5)';
      ctx.fillText('दृष्टि', 128, 44);
    });
    var etch = new T.Mesh(new T.PlaneGeometry(.5, .19),
      new T.MeshBasicMaterial({ map: etchTex, transparent: true, depthWrite: false, opacity: .8 }));
    etch.position.set(.3, -.36, .139); shellF.add(etch);

    /* ---- bail + chain (instanced links) ---- */
    var bail = new T.Mesh(new T.TorusGeometry(.085, .024, 12, 28), M.dark);
    bail.position.set(0, .84, 0); assembly.add(bail);
    function chainStrand(side) {
      var pts = [
        new T.Vector3(side * .04, .9, 0),
        new T.Vector3(side * .52, 1.55, -.18),
        new T.Vector3(side * 1.02, 2.32, -.38),
        new T.Vector3(side * 1.42, 3.15, -.55)
      ];
      var curve = new T.CatmullRomCurve3(pts);
      var n = 26;
      var linkGeo = new T.TorusGeometry(.05, .015, 8, 18);
      var inst = new T.InstancedMesh(linkGeo, M.dark, n);
      var mtx = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), scl = new T.Vector3(1, 1, 1);
      var frames = curve.computeFrenetFrames(n, false);
      for (var i = 0; i < n; i++) {
        var t = i / (n - 1);
        var p = curve.getPointAt(t);
        var tan = frames.tangents[i];
        q.setFromUnitVectors(up, tan);
        var roll = new T.Quaternion().setFromAxisAngle(tan, (i % 2) * Math.PI / 2 + .2);
        q.premultiply(roll);
        mtx.compose(p, q, scl);
        inst.setMatrixAt(i, mtx);
      }
      inst.instanceMatrix.needsUpdate = true;
      return inst;
    }
    assembly.add(chainStrand(1));
    assembly.add(chainStrand(-1));

    /* ---- internal components (the nine honest parts) ---- */
    function addPart(id, group, pos) {
      group.position.fromArray(pos);
      group.userData.home = new T.Vector3().fromArray(pos);
      var def = null;
      for (var i = 0; i < D.KAI_PARTS.length; i++) if (D.KAI_PARTS[i].id === id) def = D.KAI_PARTS[i];
      group.userData.dir = new T.Vector3().fromArray(def ? def.dir : [0, 0, 1]);
      group.userData.def = def;
      locket.add(group);
      parts.push(group);
      return group;
    }

    /* camera module — barrel reaches through the front opening */
    var cam = new T.Group();
    cam.add(board(.34, .34, '#10401b', '#1d6b30', '', [[0, -.1, .1, .08, .03]]));
    var barrel = new T.Mesh(new T.CylinderGeometry(.22, .24, .17, 32), M.dark);
    barrel.rotation.x = Math.PI / 2; barrel.position.z = .12; cam.add(barrel);
    var lensRing2 = new T.Mesh(new T.TorusGeometry(.155, .018, 12, 36), M.dark);
    lensRing2.position.z = .205; cam.add(lensRing2);
    var glassEl = new T.Mesh(new T.SphereGeometry(.15, 32, 20), M.glass);
    glassEl.scale.set(1, 1, .42); glassEl.position.z = .185; cam.add(glassEl);
    var aperture = new T.Mesh(new T.CircleGeometry(.085, 24),
      new T.MeshBasicMaterial({ color: 0x05070d }));
    aperture.position.z = .195; cam.add(aperture);
    lensGlint = new T.Mesh(new T.CircleGeometry(.05, 20),
      new T.MeshBasicMaterial({ color: 0x6f86ff, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false }));
    lensGlint.position.set(.045, .04, .2); cam.add(lensGlint);
    var led = new T.Mesh(new T.SphereGeometry(.018, 10, 10),
      new T.MeshBasicMaterial({ color: 0x8fe8ff }));
    led.position.set(.2, .2, .19); cam.add(led);
    addPart('camera', cam, [0, .28, .09]);

    /* Raspberry Pi Zero 2WH */
    var pz = board(1.16, .54, '#0f3d18', '#1d6b30', 'Pi Zero 2WH',
      [[-.18, 0, .26, .26, .035, 0x14161a], [.32, 0, .2, .14, .03, 0x2a2e36], [-.45, .14, .12, .1, .025, 0x101114]]);
    addPart('pizero', pz, [0, -.14, .04]);

    /* INMP441 mic board */
    var micB = board(.22, .17, '#2a1b3d', '#5b3f86', '', [[0, 0, .07, .05, .02, 0x9aa3ad]]);
    addPart('mic', micB, [.38, .5, .02]);

    /* ILI9341 display module (faces backwards) */
    var scr = new T.Group();
    scr.add(board(1.06, .8, '#5a1212', '#a33', 'ILI9341', []));
    screenCanvas = D.makeCanvas(320, 240);
    screenCtx = screenCanvas.getContext('2d');
    screenTex = new T.CanvasTexture(screenCanvas);
    var scrFace = new T.Mesh(new T.PlaneGeometry(.9, .68),
      new T.MeshBasicMaterial({ map: screenTex }));
    scrFace.rotation.y = Math.PI; scrFace.position.z = -.02; scr.add(scrFace);
    var scrGlass = new T.Mesh(new T.PlaneGeometry(.96, .73), M.glass);
    scrGlass.rotation.y = Math.PI; scrGlass.position.z = -.028; scrGlass.material = scrGlass.material.clone();
    scrGlass.material.transparent = true; scrGlass.material.opacity = .22; scr.add(scrGlass);
    screenGlow = t3.glow('rgba(143,232,255,1)', 1.6, 0);
    screenGlow.position.z = -.5; scr.add(screenGlow);
    addPart('screen', scr, [0, -.02, -.12]);

    /* PAM8403 amp */
    addPart('amp', board(.26, .18, '#5a1212', '#a33', '', [[0, 0, .09, .09, .02]]), [-.5, -.05, .02]);

    /* bone-conduction speaker */
    var bone = new T.Group();
    var puck = new T.Mesh(new T.CylinderGeometry(.13, .13, .07, 28), M.steel);
    puck.rotation.x = Math.PI / 2; bone.add(puck);
    var puckTop = new T.Mesh(new T.CylinderGeometry(.09, .09, .02, 24), M.dark);
    puckTop.rotation.x = Math.PI / 2; puckTop.position.z = .045; bone.add(puckTop);
    addPart('bone', bone, [-.36, -.33, .12]);

    /* TP4056 + MT3608 */
    addPart('tp4056', board(.34, .2, '#0d2a52', '#2a64b8', 'TP4056', [[-.1, 0, .08, .06, .02], [.1, 0, .05, .05, .015, 0xd8b75a]]), [-.2, -.52, -.04]);
    var boost = new T.Group();
    boost.add(board(.3, .18, '#2a1b3d', '#5b3f86', 'MT3608', []));
    var coil = new T.Mesh(new T.CylinderGeometry(.05, .05, .045, 18), M.copper);
    coil.rotation.x = Math.PI / 2; coil.position.set(.06, 0, .035); boost.add(coil);
    addPart('boost', boost, [.22, -.52, -.04]);

    /* LiPo pouch */
    var lipoTex = t3.canvasTexture(256, 128, function (ctx, w, h) {
      ctx.fillStyle = '#b9bec6'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,.16)';
      for (var i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, i * 16); ctx.lineTo(w, i * 16 + 6); ctx.stroke(); }
      ctx.fillStyle = '#3c424c'; ctx.fillRect(26, 38, 204, 52);
      ctx.fillStyle = '#e8e4da'; ctx.font = '600 25px "Space Grotesk", sans-serif';
      ctx.fillText('LiPo 2000 mAh', 38, 72);
    });
    var lipo = new T.Group();
    var pouch = new T.Mesh(t3.roundedBox(.56, .4, .1, .07),
      new T.MeshStandardMaterial({ map: lipoTex, roughness: .5, metalness: .55 }));
    lipo.add(pouch);
    addPart('lipo', lipo, [0, .5, -.07]);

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
      screenLine = D.t('type.caption'); screenChars = 0;
    } else D.untype(els.cap);
  }

  /* ============ live rear screen ============ */
  function drawScreen(t, boost) {
    var ctx = screenCtx, w = 320, h = 240;
    ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, w, h);
    /* header */
    ctx.fillStyle = 'rgba(143,232,255,.14)'; ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#79d97c'; ctx.beginPath(); ctx.arc(18, 17, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fe8ff'; ctx.font = '600 15px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('KAI · LIVE CAPTIONS', 32, 18);
    /* caption text (types in) */
    if (screenChars < screenLine.length) screenChars += .8;
    var text = screenLine.slice(0, Math.floor(screenChars));
    ctx.font = '500 26px "Noto Sans Devanagari", sans-serif';
    ctx.fillStyle = '#d9f5ff';
    var words = text.split(' '), line = '', y = 92, lh = 38;
    for (var i = 0; i < words.length; i++) {
      var probe = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(probe).width > w - 40) { ctx.fillText(line, 20, y); line = words[i]; y += lh; }
      else line = probe;
    }
    ctx.fillText(line + (Math.floor(t * 2) % 2 ? '▍' : ''), 20, y);
    /* waveform */
    ctx.strokeStyle = 'rgba(143,232,255,.65)'; ctx.lineWidth = 2; ctx.beginPath();
    for (var x = 0; x <= w; x += 4) {
      var amp = 12 * boost * (0.4 + 0.6 * Math.sin(x * .07 + t * 7) * Math.sin(x * .013 + t * 2.3));
      var yy = 205 + amp * Math.sin(x * .3 + t * 14);
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.stroke();
    /* scanlines */
    ctx.fillStyle = 'rgba(0,0,0,.16)';
    for (var sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
    screenTex.needsUpdate = true;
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
    shellF.position.z = .135 + ex * 1.35;
    shellF.position.y = ex * .25;
    shellF.rotation.y = ex * .35;
    shellB.position.z = -.135 - ex * 1.45;
    shellB.position.y = ex * .15;
    shellB.rotation.y = -ex * .3;
    for (var i = 0; i < parts.length; i++) {
      var g = parts[i], u = g.userData;
      g.position.copy(u.home).addScaledVector(u.dir, ex * 1.15);
      g.rotation.z = ex * .15 * (i % 2 ? 1 : -1);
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
      drawScreen(t, Math.max(.15, k.scr));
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
