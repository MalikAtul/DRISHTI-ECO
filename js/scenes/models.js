/* ============================================================
   दृष्टि · PROJECT DRISHTI — scenes/models.js
   Reusable, hand-built 3D models shared by the scroll stories
   and the hands-on Explorer:
     t3.buildLocket()  → KAI Locket body, 9 parts, live screen
     t3.buildGloves()  → both gloves, sensors, boards, the word
   Each returns refs + helpers (setExplode, applyHand, hotspots)
   so the same geometry drives both the cinematic scroll and the
   grab-and-turn explorer — no drift between the two.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};
  if (!window.THREE || !D.t3) return;
  var T = window.THREE, t3 = D.t3;

  /* ===================================================================
     KAI LOCKET
     =================================================================== */
  t3.buildLocket = function () {
    var env = t3.envMap();
    var M = {
      body:   t3.shellMaterial(0x0e1116, { metalness: .42, roughness: .44, clearcoat: .7, ccRough: .22, envI: .5 }),
      saff:   new T.MeshStandardMaterial({ color: 0xb8722b, metalness: .85, roughness: .28, envMap: env, envMapIntensity: .85 }),
      dark:   new T.MeshStandardMaterial({ color: 0x161a21, metalness: .8, roughness: .4, envMap: env, envMapIntensity: .45 }),
      glass:  new T.MeshStandardMaterial({ color: 0x0a1018, metalness: 1, roughness: .07, envMap: env, envMapIntensity: 1.1 }),
      steel:  new T.MeshStandardMaterial({ color: 0x8d96a0, metalness: .9, roughness: .32, envMap: env, envMapIntensity: .7 }),
      copper: new T.MeshStandardMaterial({ color: 0xc97b3a, metalness: .9, roughness: .35, envMap: env, envMapIntensity: .7 })
    };
    var locket = new T.Group();
    var parts = [];

    function pcbTexture(base, silk, label, seed) {
      return t3.canvasTexture(256, 128, function (ctx, w, h) {
        ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
        var rnd = D.seeded(seed || label || 'pcb');
        ctx.strokeStyle = silk; ctx.lineWidth = 2; ctx.globalAlpha = .5;
        for (var i = 0; i < 10; i++) {
          ctx.beginPath();
          var x = rnd() * w, y = rnd() * h;
          ctx.moveTo(x, y);
          ctx.lineTo(x + (rnd() - .5) * 90, y);
          ctx.lineTo(x + (rnd() - .5) * 90, y + (rnd() - .5) * 60);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#d8b75a';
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
      g.add(new T.Mesh(new T.BoxGeometry(w, h, .022),
        new T.MeshStandardMaterial({ map: tex, roughness: .55, metalness: .25 })));
      (chips || []).forEach(function (c) {
        var chip = new T.Mesh(new T.BoxGeometry(c[2], c[3], c[4] || .03),
          new T.MeshStandardMaterial({ color: c[5] || 0x101114, roughness: .35, metalness: .6 }));
        chip.position.set(c[0], c[1], .025);
        g.add(chip);
      });
      return g;
    }
    function rrShape(w, h, r) {
      var s = new T.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }

    /* ---- shells with real openings ---- */
    var shellShapeF = rrShape(1.7, 1.5, .52);
    var eye = new T.Path(); eye.absarc(0, .28, .27, 0, Math.PI * 2, true); shellShapeF.holes.push(eye);
    var shellShapeB = rrShape(1.7, 1.5, .52);
    var win = (function () {
      var p = new T.Path(), ww = .86, wh = .64, wr = .1, wx = -ww / 2, wy = -.02 - wh / 2;
      p.moveTo(wx + wr, wy);
      p.lineTo(wx + ww - wr, wy); p.quadraticCurveTo(wx + ww, wy, wx + ww, wy + wr);
      p.lineTo(wx + ww, wy + wh - wr); p.quadraticCurveTo(wx + ww, wy + wh, wx + ww - wr, wy + wh);
      p.lineTo(wx + wr, wy + wh); p.quadraticCurveTo(wx, wy + wh, wx, wy + wh - wr);
      p.lineTo(wx, wy + wr); p.quadraticCurveTo(wx, wy, wx + wr, wy);
      return p;
    })();
    shellShapeB.holes.push(win);
    function shellGeo(shape) {
      var g = new T.ExtrudeGeometry(shape, { depth: .16, bevelEnabled: true, bevelThickness: .055, bevelSize: .055, bevelSegments: 5, curveSegments: 26 });
      g.center(); return g;
    }
    var shellF = new T.Mesh(shellGeo(shellShapeF), M.body); shellF.position.z = .135; locket.add(shellF);
    var shellB = new T.Mesh(shellGeo(shellShapeB), M.body); shellB.position.z = -.135; locket.add(shellB);

    /* perimeter accent seam (premium parting line) */
    var seam = new T.Mesh(new T.ExtrudeGeometry(rrShape(1.72, 1.52, .53), { depth: .012, bevelEnabled: false, curveSegments: 26 }),
      new T.MeshStandardMaterial({ color: 0x05070a, roughness: .9, metalness: .2 }));
    seam.geometry.center(); locket.add(seam);

    /* lens bezel */
    var bezel = new T.Mesh(new T.TorusGeometry(.27, .034, 18, 48), M.saff);
    bezel.position.set(0, .28, .135); shellF.add(bezel);

    /* speaker grille */
    var grilleTex = t3.canvasTexture(128, 128, function (ctx) {
      ctx.fillStyle = '#12151a'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#05070a';
      for (var r = 0; r < 5; r++) { var n = 1 + r * 6; for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2; ctx.beginPath(); ctx.arc(64 + Math.cos(a) * r * 11, 64 + Math.sin(a) * r * 11, 3.4, 0, Math.PI * 2); ctx.fill(); } }
    });
    var grille = new T.Mesh(new T.CircleGeometry(.165, 36), new T.MeshStandardMaterial({ map: grilleTex, roughness: .8, metalness: .3 }));
    grille.position.set(-.36, -.33, .137); shellF.add(grille);
    var grilleRim = new T.Mesh(new T.TorusGeometry(.168, .012, 10, 40), M.dark);
    grilleRim.position.copy(grille.position); shellF.add(grilleRim);

    /* mic + button + USB + power LED */
    var mic = new T.Mesh(new T.CircleGeometry(.022, 16), new T.MeshBasicMaterial({ color: 0x000000 }));
    mic.position.set(.38, .52, .137); shellF.add(mic);
    var micRing = new T.Mesh(new T.TorusGeometry(.03, .007, 8, 24), M.dark); micRing.position.copy(mic.position); shellF.add(micRing);
    var micGlow = t3.glow('rgba(255,158,44,1)', .5, 0); micGlow.position.set(.38, .52, .18); shellF.add(micGlow);
    var btn = new T.Mesh(new T.CapsuleGeometry(.035, .12, 6, 12), M.saff); btn.rotation.z = Math.PI / 2; btn.position.set(.86, .22, 0); locket.add(btn);
    var usb = new T.Mesh(new T.BoxGeometry(.2, .05, .07), M.dark); usb.position.set(0, -.76, 0); locket.add(usb);
    var pwrLed = new T.Mesh(new T.SphereGeometry(.016, 10, 10), new T.MeshBasicMaterial({ color: 0x79d97c })); pwrLed.position.set(-.72, -.3, .14); shellF.add(pwrLed);
    var pwrGlow = t3.glow('rgba(121,217,124,1)', .22, .8); pwrGlow.position.copy(pwrLed.position); shellF.add(pwrGlow);

    /* etched दृष्टि */
    var etchTex = t3.canvasTexture(256, 96, function (ctx) {
      ctx.clearRect(0, 0, 256, 96);
      ctx.font = '400 44px "Tiro Devanagari Hindi", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,170,80,.5)'; ctx.fillText('दृष्टि', 128, 44);
    });
    var etch = new T.Mesh(new T.PlaneGeometry(.5, .19), new T.MeshBasicMaterial({ map: etchTex, transparent: true, depthWrite: false, opacity: .8 }));
    etch.position.set(.3, -.36, .139); shellF.add(etch);

    var bail = new T.Mesh(new T.TorusGeometry(.085, .024, 12, 28), M.dark); bail.position.set(0, .84, 0); locket.add(bail);

    /* ---- nine internal parts ---- */
    function addPart(id, group, pos) {
      group.position.fromArray(pos);
      group.userData.home = new T.Vector3().fromArray(pos);
      var def = null;
      for (var i = 0; i < D.KAI_PARTS.length; i++) if (D.KAI_PARTS[i].id === id) def = D.KAI_PARTS[i];
      group.userData.dir = new T.Vector3().fromArray(def ? def.dir : [0, 0, 1]);
      group.userData.def = def;
      locket.add(group); parts.push(group); return group;
    }
    var cam = new T.Group();
    cam.add(board(.34, .34, '#10401b', '#1d6b30', '', [[0, -.1, .1, .08, .03]]));
    var barrel = new T.Mesh(new T.CylinderGeometry(.22, .24, .17, 32), M.dark); barrel.rotation.x = Math.PI / 2; barrel.position.z = .12; cam.add(barrel);
    cam.add((function () { var r = new T.Mesh(new T.TorusGeometry(.155, .018, 12, 36), M.dark); r.position.z = .205; return r; })());
    var glassEl = new T.Mesh(new T.SphereGeometry(.15, 32, 20), M.glass); glassEl.scale.set(1, 1, .42); glassEl.position.z = .185; cam.add(glassEl);
    var aperture = new T.Mesh(new T.CircleGeometry(.085, 24), new T.MeshBasicMaterial({ color: 0x05070d })); aperture.position.z = .195; cam.add(aperture);
    var lensGlint = new T.Mesh(new T.CircleGeometry(.05, 20), new T.MeshBasicMaterial({ color: 0x6f86ff, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false }));
    lensGlint.position.set(.045, .04, .2); cam.add(lensGlint);
    cam.add((function () { var l = new T.Mesh(new T.SphereGeometry(.018, 10, 10), new T.MeshBasicMaterial({ color: 0x8fe8ff })); l.position.set(.2, .2, .19); return l; })());
    addPart('camera', cam, [0, .28, .09]);

    addPart('pizero', board(1.16, .54, '#0f3d18', '#1d6b30', 'Pi Zero 2WH',
      [[-.18, 0, .26, .26, .035, 0x14161a], [.32, 0, .2, .14, .03, 0x2a2e36], [-.45, .14, .12, .1, .025, 0x101114]]), [0, -.14, .04]);
    addPart('mic', board(.22, .17, '#2a1b3d', '#5b3f86', '', [[0, 0, .07, .05, .02, 0x9aa3ad]]), [.38, .5, .02]);

    /* ILI9341 with the live screen */
    var scr = new T.Group();
    scr.add(board(1.06, .8, '#5a1212', '#a33', 'ILI9341', []));
    var screenCanvas = D.makeCanvas(320, 240), screenCtx = screenCanvas.getContext('2d');
    var screenTex = new T.CanvasTexture(screenCanvas); screenTex.encoding = T.sRGBEncoding;
    var scrFace = new T.Mesh(new T.PlaneGeometry(.9, .68), new T.MeshBasicMaterial({ map: screenTex }));
    scrFace.rotation.y = Math.PI; scrFace.position.z = -.02; scr.add(scrFace);
    var scrGlass = new T.Mesh(new T.PlaneGeometry(.96, .73), M.glass.clone()); scrGlass.rotation.y = Math.PI; scrGlass.position.z = -.028; scrGlass.material.transparent = true; scrGlass.material.opacity = .22; scr.add(scrGlass);
    var screenGlow = t3.glow('rgba(143,232,255,1)', 1.6, 0); screenGlow.position.z = -.5; scr.add(screenGlow);
    addPart('screen', scr, [0, -.02, -.12]);

    addPart('amp', board(.26, .18, '#5a1212', '#a33', '', [[0, 0, .09, .09, .02]]), [-.5, -.05, .02]);
    var bone = new T.Group();
    var puck = new T.Mesh(new T.CylinderGeometry(.13, .13, .07, 28), M.steel); puck.rotation.x = Math.PI / 2; bone.add(puck);
    var puckTop = new T.Mesh(new T.CylinderGeometry(.09, .09, .02, 24), M.dark); puckTop.rotation.x = Math.PI / 2; puckTop.position.z = .045; bone.add(puckTop);
    addPart('bone', bone, [-.36, -.33, .12]);
    addPart('tp4056', board(.34, .2, '#0d2a52', '#2a64b8', 'TP4056', [[-.1, 0, .08, .06, .02], [.1, 0, .05, .05, .015, 0xd8b75a]]), [-.2, -.52, -.04]);
    var boost = new T.Group(); boost.add(board(.3, .18, '#2a1b3d', '#5b3f86', 'MT3608', []));
    var coil = new T.Mesh(new T.CylinderGeometry(.05, .05, .045, 18), M.copper); coil.rotation.x = Math.PI / 2; coil.position.set(.06, 0, .035); boost.add(coil);
    addPart('boost', boost, [.22, -.52, -.04]);
    var lipoTex = t3.canvasTexture(256, 128, function (ctx, w, h) {
      ctx.fillStyle = '#b9bec6'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,.16)'; for (var i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, i * 16); ctx.lineTo(w, i * 16 + 6); ctx.stroke(); }
      ctx.fillStyle = '#3c424c'; ctx.fillRect(26, 38, 204, 52);
      ctx.fillStyle = '#e8e4da'; ctx.font = '600 25px "Space Grotesk", sans-serif'; ctx.fillText('LiPo 2000 mAh', 38, 72);
    });
    var lipo = new T.Group();
    lipo.add(new T.Mesh(t3.roundedBox(.56, .4, .1, .07), new T.MeshStandardMaterial({ map: lipoTex, roughness: .5, metalness: .55 })));
    addPart('lipo', lipo, [0, .5, -.07]);

    /* ---- live rear screen painter ---- */
    var screen = { canvas: screenCanvas, ctx: screenCtx, tex: screenTex, glow: screenGlow, line: '', chars: 0 };
    screen.setLine = function (txt) { screen.line = txt || ''; screen.chars = 0; };
    screen.draw = function (t, boost) {
      var ctx = screenCtx, w = 320, h = 240;
      ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(143,232,255,.14)'; ctx.fillRect(0, 0, w, 34);
      ctx.fillStyle = '#79d97c'; ctx.beginPath(); ctx.arc(18, 17, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8fe8ff'; ctx.font = '600 15px "Space Grotesk", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('KAI · LIVE CAPTIONS', 32, 18);
      if (screen.chars < screen.line.length) screen.chars += .8;
      var text = screen.line.slice(0, Math.floor(screen.chars));
      ctx.font = '500 26px "Noto Sans Devanagari", sans-serif'; ctx.fillStyle = '#d9f5ff';
      var words = text.split(' '), line = '', y = 92, lh = 38;
      for (var i = 0; i < words.length; i++) {
        var probe = line ? line + ' ' + words[i] : words[i];
        if (ctx.measureText(probe).width > w - 40) { ctx.fillText(line, 20, y); line = words[i]; y += lh; } else line = probe;
      }
      ctx.fillText(line + (Math.floor(t * 2) % 2 ? '▍' : ''), 20, y);
      ctx.strokeStyle = 'rgba(143,232,255,.65)'; ctx.lineWidth = 2; ctx.beginPath();
      for (var x = 0; x <= w; x += 4) {
        var amp = 12 * boost * (.4 + .6 * Math.sin(x * .07 + t * 7) * Math.sin(x * .013 + t * 2.3));
        var yy = 205 + amp * Math.sin(x * .3 + t * 14);
        x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.16)'; for (var sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
      screenTex.needsUpdate = true;
    };

    /* ---- explode (core: shells + parts, no labels) ---- */
    function setExplode(ex) {
      shellF.position.z = .135 + ex * 1.35; shellF.position.y = ex * .25; shellF.rotation.y = ex * .35;
      shellB.position.z = -.135 - ex * 1.45; shellB.position.y = ex * .15; shellB.rotation.y = -ex * .3;
      seam.material.opacity = 1; seam.visible = ex < .02;
      for (var i = 0; i < parts.length; i++) {
        var g = parts[i];
        g.position.copy(g.userData.home).addScaledVector(g.userData.dir, ex * 1.15);
        g.rotation.z = ex * .15 * (i % 2 ? 1 : -1);
      }
    }
    seam.material.transparent = true;

    /* idle life used by the explorer */
    function idle(t) {
      lensGlint.material.opacity = .35 + Math.sin(t * 2.2) * .2;
      pwrGlow.scale.setScalar(.2 + Math.sin(t * 3) * .06);
    }

    return {
      group: locket, parts: parts, shellF: shellF, shellB: shellB,
      lensGlint: lensGlint, micGlow: micGlow, screen: screen,
      setExplode: setExplode, idle: idle
    };
  };

  /* ===================================================================
     SMART GLOVES
     =================================================================== */
  /* finger curls [index, middle, ring, pinky, thumb] + wrist roll */
  t3.GLOVE_POSES = D.GLOVE_POSES = {
    rest:    { R: [.32, .34, .32, .36, .42], L: [.32, .34, .32, .36, .42], rock: 0 },
    pani:    { R: [.10, .16, 1.28, 1.38, .58], L: [.48, .52, .50, .55, .50], rock: 1 },
    namaste: { R: [.12, .10, .10, .14, .20], L: [.12, .10, .10, .14, .20], rock: 0 },
    haan:    { R: [1.25, 1.30, 1.30, 1.32, 1.05], L: [1.25, 1.30, 1.30, 1.32, 1.05], rock: .4 },
    madad:   { R: [.16, .16, .16, .18, .95], L: [.95, .95, .95, .95, .30], rock: .2 }
  };

  t3.buildGloves = function () {
    var env = t3.envMap();
    var group = new T.Group();

    function fabricMaterial() {
      var bump = t3.canvasTexture(128, 128, function (ctx) {
        ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 128, 128);
        for (var y2 = 0; y2 < 32; y2++) for (var x2 = 0; x2 < 32; x2++) {
          ctx.fillStyle = ((x2 + y2) % 2) ? '#9a9a9a' : '#6a6a6a';
          ctx.beginPath(); ctx.ellipse(x2 * 4 + 2, y2 * 4 + 2, 1.9, 1.3, ((x2 + y2) % 2) * .8, 0, Math.PI * 2); ctx.fill();
        }
      });
      bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(3, 3);
      return new T.MeshStandardMaterial({ color: 0x14181f, roughness: .93, metalness: .04, bumpMap: bump, bumpScale: .012 });
    }
    function smallBoard(w, h, color, chipColor) {
      var g = new T.Group();
      g.add(new T.Mesh(new T.BoxGeometry(w, h, .03), new T.MeshStandardMaterial({ color: color, roughness: .55, metalness: .25 })));
      var chip = new T.Mesh(new T.BoxGeometry(w * .42, h * .5, .022), new T.MeshStandardMaterial({ color: chipColor || 0x101114, roughness: .35, metalness: .6 }));
      chip.position.z = .026; g.add(chip); return g;
    }
    var fab = fabricMaterial();
    var knuckleMat = new T.MeshStandardMaterial({ color: 0x0d0f14, roughness: .8, metalness: .2 });

    function makeHand(side) {
      var hand = new T.Group();
      var H = { group: hand, fingers: [], strips: [], pulses: [], rings: [], side: side, hotspots: [] };
      hand.add(new T.Mesh(t3.roundedBox(.88, 1.0, .3, .26), fab));            /* palm */
      var cuff = new T.Mesh(new T.CylinderGeometry(.40, .44, .34, 24), fab); cuff.position.y = -.62; hand.add(cuff);
      var stitch = new T.Mesh(new T.TorusGeometry(.41, .014, 8, 36), new T.MeshStandardMaterial({ color: 0xb8722b, roughness: .5, metalness: .5 })); stitch.rotation.x = Math.PI / 2; stitch.position.y = -.47; hand.add(stitch);
      var batt = new T.Mesh(t3.roundedBox(.3, .2, .09, .04), new T.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .8, roughness: .35, envMap: env })); batt.position.set(0, -.62, .4); hand.add(batt);
      var strap = new T.Mesh(new T.BoxGeometry(.34, .26, .015), new T.MeshStandardMaterial({ color: 0x14161c, roughness: .8 })); strap.position.set(0, -.62, .455); hand.add(strap);
      H.battAnchor = batt;

      var xs = [-.3, -.105, .09, .285], lens = [.62, .70, .64, .50];
      for (var f = 0; f < 4; f++) {
        var fGroup = new T.Group();
        fGroup.position.set(side > 0 ? xs[f] : -xs[f], .46, .02); hand.add(fGroup);
        var segLens = [lens[f] * .46, lens[f] * .32, lens[f] * .26], radii = [.085, .076, .068];
        var parent = fGroup, segs = [], strips = [];
        for (var sgi = 0; sgi < 3; sgi++) {
          var joint = new T.Group(); joint.position.y = sgi === 0 ? 0 : segLens[sgi - 1]; parent.add(joint);
          var capsule = new T.Mesh(new T.CapsuleGeometry(radii[sgi], segLens[sgi], 5, 12), fab); capsule.position.y = segLens[sgi] / 2; joint.add(capsule);
          if (sgi > 0) { var kn = new T.Mesh(new T.TorusGeometry(radii[sgi] + .004, .012, 7, 16), knuckleMat); kn.rotation.x = Math.PI / 2; joint.add(kn); }
          if (sgi < 2) {
            var strip = new T.Mesh(new T.BoxGeometry(.052, segLens[sgi] * .94, .014),
              new T.MeshStandardMaterial({ color: 0x47280a, emissive: 0xff8c1a, emissiveIntensity: .3, roughness: .4 }));
            strip.position.set(0, segLens[sgi] / 2, radii[sgi] + .002); joint.add(strip); strips.push(strip);
          }
          segs.push(joint); parent = joint;
        }
        var pad = new T.Mesh(new T.BoxGeometry(.06, .05, .016), new T.MeshStandardMaterial({ color: 0xd8b75a, metalness: .85, roughness: .3, envMap: env }));
        pad.position.set(0, .03, radii[0] + .004); segs[0].add(pad);
        H.fingers.push({ root: fGroup, segs: segs, strips: strips, x: fGroup.position.x });
        H.strips = H.strips.concat(strips);
        if (f === 1) H.flexAnchor = segs[0];        /* hotspot anchor */
      }
      /* thumb */
      var thumb = new T.Group(); thumb.position.set(side * -.5, -.05, .06); thumb.rotation.z = side * .85; hand.add(thumb);
      var tSegs = [], tParent = thumb, tLens = [.3, .26];
      for (var tg = 0; tg < 2; tg++) {
        var tj = new T.Group(); tj.position.y = tg === 0 ? 0 : tLens[0]; tParent.add(tj);
        var tc = new T.Mesh(new T.CapsuleGeometry(.095 - tg * .012, tLens[tg], 5, 12), fab); tc.position.y = tLens[tg] / 2; tj.add(tc);
        tSegs.push(tj); tParent = tj;
      }
      H.thumb = tSegs;
      /* back plate + screws */
      var plateTex = t3.canvasTexture(256, 200, function (ctx, w2, h2) {
        ctx.fillStyle = '#0d1d12'; ctx.fillRect(0, 0, w2, h2);
        ctx.strokeStyle = 'rgba(70,160,90,.5)'; ctx.lineWidth = 2; var rnd = D.seeded('plate' + side);
        for (var i = 0; i < 12; i++) { ctx.beginPath(); var x3 = rnd() * w2, y3 = rnd() * h2; ctx.moveTo(x3, y3); ctx.lineTo(x3 + (rnd() - .5) * 80, y3); ctx.lineTo(x3 + (rnd() - .5) * 80, y3 + (rnd() - .5) * 50); ctx.stroke(); }
        ctx.fillStyle = 'rgba(235,240,235,.85)'; ctx.font = '600 16px "Space Grotesk", sans-serif'; ctx.fillText('DRISHTI GLOVE v3', 14, 26);
        ctx.font = '500 12px "Space Grotesk", sans-serif'; ctx.fillStyle = 'rgba(235,240,235,.5)'; ctx.fillText(side > 0 ? 'RIGHT · ATUL MALIK' : 'LEFT · GOHANA', 14, 44);
      });
      var plate = new T.Mesh(new T.BoxGeometry(.62, .5, .05), new T.MeshStandardMaterial({ map: plateTex, roughness: .6, metalness: .2 })); plate.position.set(0, .08, .19); hand.add(plate);
      for (var sc = 0; sc < 4; sc++) { var screw = new T.Mesh(new T.CylinderGeometry(.016, .016, .02, 10), new T.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .9, roughness: .3, envMap: env })); screw.rotation.x = Math.PI / 2; screw.position.set((sc % 2 ? .27 : -.27), .08 + (sc < 2 ? .21 : -.21), .22); hand.add(screw); }
      /* ESP32 + antenna */
      var esp = new T.Group(); esp.add(smallBoard(.3, .22, 0x10261a));
      var shield = new T.Mesh(new T.BoxGeometry(.2, .14, .04), new T.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .92, roughness: .25, envMap: env })); shield.position.set(0, -.02, .04); esp.add(shield);
      var antTex = t3.canvasTexture(64, 24, function (ctx) { ctx.fillStyle = '#0d1d12'; ctx.fillRect(0, 0, 64, 24); ctx.strokeStyle = '#d8b75a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, 18); for (var i = 0; i < 6; i++) ctx.lineTo(8 + i * 10, i % 2 ? 18 : 6); ctx.stroke(); });
      var ant = new T.Mesh(new T.PlaneGeometry(.26, .09), new T.MeshBasicMaterial({ map: antTex })); ant.position.set(0, .09, .045); esp.add(ant);
      var espLed = new T.Mesh(new T.SphereGeometry(.012, 8, 8), new T.MeshBasicMaterial({ color: 0x8fe8ff })); espLed.position.set(.11, -.06, .05); esp.add(espLed); H.espLed = espLed;
      esp.position.set(side * -.12, .2, .23); hand.add(esp); H.antenna = esp; H.espAnchor = esp;
      var ads = smallBoard(.18, .13, 0x2a1b3d); ads.position.set(side * .17, .18, .225); hand.add(ads); H.ads = ads; H.adsAnchor = ads;
      var mpu = smallBoard(.16, .14, 0x0d2a52); mpu.position.set(side * .14, -.06, .225); hand.add(mpu); H.mpuAnchor = mpu;
      /* wires + pulses */
      var wireMat = new T.MeshStandardMaterial({ color: 0x1a1d24, roughness: .65, metalness: .1 });
      for (var wf = 0; wf < 4; wf++) {
        var fx = H.fingers[wf].x;
        var curve = new T.CatmullRomCurve3([
          new T.Vector3(fx, .50, .13), new T.Vector3(fx * .85, .42, .25),
          new T.Vector3(D.lerp(fx, side * .17, .6), .33, .27), new T.Vector3(side * .17, .26, .24)
        ]);
        hand.add(new T.Mesh(new T.TubeGeometry(curve, 16, .011, 6, false), wireMat));
        for (var pu = 0; pu < 2; pu++) {
          var dot = new T.Mesh(new T.SphereGeometry(.022, 8, 8), new T.MeshBasicMaterial({ color: 0xffb054, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
          hand.add(dot); H.pulses.push({ mesh: dot, curve: curve, off: pu * .5 + wf * .13 });
        }
      }
      for (var ar = 0; ar < 2; ar++) { var ring = new T.Mesh(new T.TorusGeometry(.12, .006, 8, 36), new T.MeshBasicMaterial({ color: 0xffb054, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); ring.position.copy(esp.position).add(new T.Vector3(0, .1, .08)); hand.add(ring); H.rings.push(ring); }
      return H;
    }

    var right = makeHand(1); right.group.position.set(1.05, -.1, 0); right.group.rotation.set(-.12, -.18, 0); group.add(right.group);
    var left = makeHand(-1); left.group.position.set(-1.05, -.12, 0); left.group.rotation.set(-.12, .18, 0); group.add(left.group);
    var hands = [left, right];

    /* shared speaker */
    var speaker = new T.Group();
    speaker.add(new T.Mesh(new T.CylinderGeometry(.22, .26, .14, 28), new T.MeshStandardMaterial({ color: 0x14161c, roughness: .5, metalness: .6, envMap: env })));
    var spkTex = t3.canvasTexture(128, 128, function (ctx) { ctx.fillStyle = '#0a0c10'; ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1f232b'; for (var r2 = 1; r2 < 6; r2++) for (var i = 0; i < r2 * 8; i++) { var a = i / (r2 * 8) * Math.PI * 2; ctx.beginPath(); ctx.arc(64 + Math.cos(a) * r2 * 10, 64 + Math.sin(a) * r2 * 10, 2.6, 0, Math.PI * 2); ctx.fill(); } });
    var spkTop = new T.Mesh(new T.CircleGeometry(.2, 28), new T.MeshStandardMaterial({ map: spkTex, roughness: .7 })); spkTop.rotation.x = -Math.PI / 2; spkTop.position.y = .072; speaker.add(spkTop);
    var spkRing = new T.Mesh(new T.TorusGeometry(.21, .015, 10, 36), new T.MeshStandardMaterial({ color: 0xb8722b, metalness: .85, roughness: .3, envMap: env })); spkRing.rotation.x = Math.PI / 2; spkRing.position.y = .072; speaker.add(spkRing);
    speaker.position.set(0, -1.18, .65); group.add(speaker);
    var speakerRings = [];
    for (var sr = 0; sr < 3; sr++) { var srm = new T.Mesh(new T.TorusGeometry(.3, .008, 8, 48), new T.MeshBasicMaterial({ color: 0xffc88a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); srm.rotation.x = -Math.PI / 2; srm.position.copy(speaker.position).add(new T.Vector3(0, .1, 0)); group.add(srm); speakerRings.push(srm); }

    /* the word पानी */
    var word = { pts: null, sprite: null, glow: null, n: 0, targets: [], starts: [], seeds: [] };
    (function () {
      var c = D.makeCanvas(360, 170), ctx = c.getContext('2d');
      ctx.font = '400 120px "Tiro Devanagari Hindi", "Noto Sans Devanagari", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
      ctx.fillText('पानी', 180, 88);
      var img = ctx.getImageData(0, 0, 360, 170).data, targets = [];
      for (var y2 = 0; y2 < 170; y2 += 4) for (var x2 = 0; x2 < 360; x2 += 4) if (img[(y2 * 360 + x2) * 4 + 3] > 120) targets.push([(x2 - 180) / 150, (88 - y2) / 150 + 1.42, .15]);
      var n = targets.length, g = new T.BufferGeometry(), pos = new Float32Array(n * 3);
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      var pts = new T.Points(g, new T.PointsMaterial({ color: 0xffc88a, size: .028, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      word.pts = pts; word.n = n; word.targets = targets;
      for (var i = 0; i < n; i++) { var sd = Math.random(); word.seeds.push(sd); var hx = (i % 2 ? 1 : -1) * 1.05; word.starts.push([hx + (Math.random() - .5) * .3, .45 + (Math.random() - .5) * .2, .45]); }
      group.add(pts);
      word.glow = t3.glow('rgba(255,170,80,1)', 3.4, 0); word.glow.position.set(0, 1.42, 0); group.add(word.glow);
      D.fontsReady.then(function () {
        word.sprite = t3.label([{ text: 'पानी', size: 150, color: '#ffe2bd', font: '"Tiro Devanagari Hindi","Noto Sans Devanagari"', weight: 400 }], { bg: false, opacity: 0, scale: 1.5 });
        word.sprite.position.set(0, 1.42, .15); group.add(word.sprite);
      });
    })();
    /* drive the antenna → letterform assembly; amt 0..1 */
    word.update = function (amt, t) {
      word.pts.material.opacity = amt <= 0 ? 0 : (amt < .9 ? .95 : .95 * (1 - (amt - .9) / .1) + .15);
      if (amt > 0) {
        var pa = word.pts.geometry.attributes.position;
        for (var w3 = 0; w3 < word.n; w3++) {
          var sd = word.seeds[w3], e2 = t3.smooth(D.clamp(amt * 1.45 - sd * .45, 0, 1));
          var st = word.starts[w3], tgt = word.targets[w3];
          var mx = (st[0] + tgt[0]) / 2 + (sd - .5) * 1.6, my = 1.1 + sd * 1.1, mz2 = .6 + (sd - .5) * .8, u = 1 - e2;
          var jig = (1 - Math.abs(e2 * 2 - 1)) * .03;
          pa.setXYZ(w3,
            u * u * st[0] + 2 * u * e2 * mx + e2 * e2 * tgt[0] + Math.sin(t * 6 + w3) * jig,
            u * u * st[1] + 2 * u * e2 * my + e2 * e2 * tgt[1] + Math.cos(t * 5.4 + w3 * 1.7) * jig,
            u * u * st[2] + 2 * u * e2 * mz2 + e2 * e2 * tgt[2]);
        }
        pa.needsUpdate = true;
      }
      if (word.sprite) word.sprite.material.opacity = D.clamp((amt - .86) * 9, 0, 1);
      word.glow.material.opacity = D.clamp((amt - .5) * 1.2, 0, 1) * .5;
      word.glow.scale.setScalar(3 + Math.sin(t * 2.4) * .25);
    };

    function applyHand(H, curls, spread, t, phase) {
      for (var f = 0; f < 4; f++) {
        var c = Math.max(0, curls[f] + spread * Math.sin(t * 3 + f * .9 + phase) * .22);
        var Fg = H.fingers[f];
        Fg.segs[0].rotation.x = -c * .55; Fg.segs[1].rotation.x = -c * .8; Fg.segs[2].rotation.x = -c * .6;
        for (var s2 = 0; s2 < Fg.strips.length; s2++) Fg.strips[s2].material.emissiveIntensity = .25 + c * 1.15 + (H.sensBoost || 0) * .55;
        Fg.curl = c;
      }
      H.thumb[0].rotation.x = -curls[4] * .5; H.thumb[1].rotation.x = -curls[4] * .7;
    }

    return {
      group: group, hands: hands, speaker: speaker, speakerRings: speakerRings, word: word,
      applyHand: applyHand, poses: t3.GLOVE_POSES
    };
  };
})();
