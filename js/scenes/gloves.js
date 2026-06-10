/* ============================================================
   दृष्टि · PROJECT DRISHTI — scenes/gloves.js
   The Smart Gloves, built finger by finger:
   articulated hands in knit fabric, flex-sensor strips that
   glow as they bend, ESP32 + ADS1115 + MPU6050 boards with
   real wires, data pulses flowing finger → chip → air, and
   the word "पानी" materialising from the stream.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};
  if (!window.THREE || !D.t3) return;
  var T = window.THREE, t3 = D.t3;

  var section = document.getElementById('gloves');
  var canvas = document.getElementById('gloves-canvas');
  if (!section || !canvas) return;

  var rig = null, built = false, pe = 0, hud = null;
  var hands = [], wordPts = null, wordSprite = null, wordGlow = null,
      speaker = null, speakerRings = [], dustPts = null;
  var teleFlexEls = [], teleGyroEls = [], teleAcc = 0;
  var K = [
    { cam: [0.0, 0.25, 5.3], look: [0.0, 0.15, 0], pose: 0, sens: .25, spread: 0, flow: 0, word: 0, ring: 0 },
    { cam: [0.9, 0.60, 4.1], look: [0.0, 0.20, 0], pose: 0, sens: 1.0, spread: 1, flow: 0, word: 0, ring: 0 },
    { cam: [1.7, 0.40, 3.3], look: [0.8, 0.25, 0], pose: 1, sens: 1.0, spread: 0, flow: 0, word: 0, ring: 0 },
    { cam: [0.4, 0.85, 4.5], look: [0.0, 0.30, 0], pose: 1, sens: .9, spread: 0, flow: 1, word: 0, ring: 0 },
    { cam: [0.0, 0.95, 4.9], look: [0.0, 0.60, 0], pose: 1, sens: .9, spread: 0, flow: .9, word: .55, ring: 0 },
    { cam: [0.0, 0.60, 5.7], look: [0.0, 0.55, 0], pose: .2, sens: .6, spread: 0, flow: .3, word: 1, ring: 1 }
  ];
  var sampled = {};
  /* finger curls per pose [index, middle, ring, pinky, thumb] */
  var POSE_REST = { R: [.32, .34, .32, .36, .42], L: [.32, .34, .32, .36, .42], rockR: 0 };
  var POSE_PANI = { R: [.10, .16, 1.28, 1.38, .58], L: [.48, .52, .50, .55, .50], rockR: 1 };

  /* ============ fabric & boards ============ */
  function fabricMaterial() {
    var bump = t3.canvasTexture(128, 128, function (ctx) {
      ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 128, 128);
      for (var y2 = 0; y2 < 32; y2++) for (var x2 = 0; x2 < 32; x2++) {
        ctx.fillStyle = ((x2 + y2) % 2) ? '#9a9a9a' : '#6a6a6a';
        ctx.beginPath();
        ctx.ellipse(x2 * 4 + 2, y2 * 4 + 2, 1.9, 1.3, ((x2 + y2) % 2) * .8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    bump.wrapS = bump.wrapT = T.RepeatWrapping;
    bump.repeat.set(3, 3);
    return new T.MeshStandardMaterial({ color: 0x14181f, roughness: .93, metalness: .04, bumpMap: bump, bumpScale: .012 });
  }

  function smallBoard(w, h, color, chipColor) {
    var g = new T.Group();
    var b = new T.Mesh(new T.BoxGeometry(w, h, .03),
      new T.MeshStandardMaterial({ color: color, roughness: .55, metalness: .25 }));
    g.add(b);
    var chip = new T.Mesh(new T.BoxGeometry(w * .42, h * .5, .022),
      new T.MeshStandardMaterial({ color: chipColor || 0x101114, roughness: .35, metalness: .6 }));
    chip.position.z = .026; g.add(chip);
    return g;
  }

  /* ============ one parametric glove ============ */
  function makeHand(side, env, fab) {
    var hand = new T.Group();
    var H = { group: hand, fingers: [], strips: [], pulses: [], rings: [], side: side };

    /* palm */
    var palm = new T.Mesh(t3.roundedBox(.88, 1.0, .3, .26), fab);
    hand.add(palm);

    /* cuff + battery */
    var cuff = new T.Mesh(new T.CylinderGeometry(.40, .44, .34, 24), fab);
    cuff.position.y = -.62; hand.add(cuff);
    var stitch = new T.Mesh(new T.TorusGeometry(.41, .014, 8, 36),
      new T.MeshStandardMaterial({ color: 0xb8722b, roughness: .5, metalness: .5 }));
    stitch.rotation.x = Math.PI / 2; stitch.position.y = -.47; hand.add(stitch);
    var batt = new T.Mesh(t3.roundedBox(.3, .2, .09, .04),
      new T.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .8, roughness: .35, envMap: env }));
    batt.position.set(0, -.62, .4); hand.add(batt);
    var strap = new T.Mesh(new T.BoxGeometry(.34, .26, .015),
      new T.MeshStandardMaterial({ color: 0x14161c, roughness: .8 }));
    strap.position.set(0, -.62, .455); hand.add(strap);

    /* fingers: index → pinky */
    var xs = [-.3, -.105, .09, .285];
    var lens = [.62, .70, .64, .50];
    for (var f = 0; f < 4; f++) {
      var fGroup = new T.Group();
      fGroup.position.set(side > 0 ? xs[f] : -xs[f], .46, .02);
      hand.add(fGroup);
      var segLens = [lens[f] * .46, lens[f] * .32, lens[f] * .26];
      var radii = [.085, .076, .068];
      var parent = fGroup, segs = [], strips = [];
      for (var sgi = 0; sgi < 3; sgi++) {
        var joint = new T.Group();
        joint.position.y = sgi === 0 ? 0 : segLens[sgi - 1];
        parent.add(joint);
        var capsule = new T.Mesh(new T.CapsuleGeometry(radii[sgi], segLens[sgi], 5, 12), fab);
        capsule.position.y = segLens[sgi] / 2;
        joint.add(capsule);
        if (sgi < 2) {  /* flex sensor strip rides the back of the finger */
          var strip = new T.Mesh(new T.BoxGeometry(.052, segLens[sgi] * .94, .014),
            new T.MeshStandardMaterial({ color: 0x47280a, emissive: 0xff8c1a, emissiveIntensity: .3, roughness: .4 }));
          strip.position.set(0, segLens[sgi] / 2, radii[sgi] + .002);
          joint.add(strip);
          strips.push(strip);
        }
        segs.push(joint);
        parent = joint;
      }
      /* contact pad at the base of the sensor */
      var pad = new T.Mesh(new T.BoxGeometry(.06, .05, .016),
        new T.MeshStandardMaterial({ color: 0xd8b75a, metalness: .85, roughness: .3, envMap: env }));
      pad.position.set(0, .03, radii[0] + .004);
      segs[0].add(pad);
      H.fingers.push({ root: fGroup, segs: segs, strips: strips, x: fGroup.position.x });
      H.strips = H.strips.concat(strips);
    }

    /* thumb (no sensor — it shapes, the four fingers speak) */
    var thumb = new T.Group();
    thumb.position.set(side * -.5, -.05, .06);
    thumb.rotation.z = side * .85;
    hand.add(thumb);
    var tSegs = [];
    var tParent = thumb, tLens = [.3, .26];
    for (var tg = 0; tg < 2; tg++) {
      var tj = new T.Group();
      tj.position.y = tg === 0 ? 0 : tLens[0];
      tParent.add(tj);
      var tc = new T.Mesh(new T.CapsuleGeometry(.095 - tg * .012, tLens[tg], 5, 12), fab);
      tc.position.y = tLens[tg] / 2;
      tj.add(tc);
      tSegs.push(tj); tParent = tj;
    }
    H.thumb = tSegs;

    /* back-of-hand PCB plate */
    var plateTex = t3.canvasTexture(256, 200, function (ctx, w2, h2) {
      ctx.fillStyle = '#0d1d12'; ctx.fillRect(0, 0, w2, h2);
      ctx.strokeStyle = 'rgba(70,160,90,.5)'; ctx.lineWidth = 2;
      var rnd = D.seeded('plate' + side);
      for (var i = 0; i < 12; i++) {
        ctx.beginPath();
        var x3 = rnd() * w2, y3 = rnd() * h2;
        ctx.moveTo(x3, y3); ctx.lineTo(x3 + (rnd() - .5) * 80, y3); ctx.lineTo(x3 + (rnd() - .5) * 80, y3 + (rnd() - .5) * 50);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(235,240,235,.85)';
      ctx.font = '600 16px "Space Grotesk", sans-serif';
      ctx.fillText('DRISHTI GLOVE v3', 14, 26);
      ctx.font = '500 12px "Space Grotesk", sans-serif';
      ctx.fillStyle = 'rgba(235,240,235,.5)';
      ctx.fillText(side > 0 ? 'RIGHT · ATUL MALIK' : 'LEFT · GOHANA', 14, 44);
    });
    var plate = new T.Mesh(new T.BoxGeometry(.62, .5, .05),
      new T.MeshStandardMaterial({ map: plateTex, roughness: .6, metalness: .2 }));
    plate.position.set(0, .08, .19);
    hand.add(plate);
    /* screws */
    for (var sc = 0; sc < 4; sc++) {
      var screw = new T.Mesh(new T.CylinderGeometry(.016, .016, .02, 10),
        new T.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .9, roughness: .3, envMap: env }));
      screw.rotation.x = Math.PI / 2;
      screw.position.set((sc % 2 ? .27 : -.27), .08 + (sc < 2 ? .21 : -.21), .22);
      hand.add(screw);
    }
    /* ESP32 with shield + antenna */
    var esp = new T.Group();
    var espBase = smallBoard(.3, .22, 0x10261a);
    esp.add(espBase);
    var shield = new T.Mesh(new T.BoxGeometry(.2, .14, .04),
      new T.MeshStandardMaterial({ color: 0x9aa3ad, metalness: .92, roughness: .25, envMap: env }));
    shield.position.set(0, -.02, .04); esp.add(shield);
    var antTex = t3.canvasTexture(64, 24, function (ctx) {
      ctx.fillStyle = '#0d1d12'; ctx.fillRect(0, 0, 64, 24);
      ctx.strokeStyle = '#d8b75a'; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(4, 18);
      for (var i = 0; i < 6; i++) { ctx.lineTo(8 + i * 10, i % 2 ? 18 : 6); }
      ctx.stroke();
    });
    var ant = new T.Mesh(new T.PlaneGeometry(.26, .09),
      new T.MeshBasicMaterial({ map: antTex }));
    ant.position.set(0, .09, .045); esp.add(ant);
    esp.position.set(side * -.12, .2, .23);
    hand.add(esp);
    H.antenna = esp;
    /* ADS1115 + MPU6050 */
    var ads = smallBoard(.18, .13, 0x2a1b3d);
    ads.position.set(side * .17, .18, .225); hand.add(ads);
    H.ads = ads;
    var mpu = smallBoard(.16, .14, 0x0d2a52);
    mpu.position.set(side * .14, -.06, .225); hand.add(mpu);

    /* wires: finger pad → ADS1115 (tube per finger) */
    var wireMat = new T.MeshStandardMaterial({ color: 0x1a1d24, roughness: .65, metalness: .1 });
    for (var wf = 0; wf < 4; wf++) {
      var fx = H.fingers[wf].x;
      var curve = new T.CatmullRomCurve3([
        new T.Vector3(fx, .50, .13),
        new T.Vector3(fx * .85, .42, .25),
        new T.Vector3(D.lerp(fx, side * .17, .6), .33, .27),
        new T.Vector3(side * .17, .26, .24)
      ]);
      var tube = new T.Mesh(new T.TubeGeometry(curve, 16, .011, 6, false), wireMat);
      hand.add(tube);
      /* two pulses per wire */
      for (var pu = 0; pu < 2; pu++) {
        var dot = new T.Mesh(new T.SphereGeometry(.022, 8, 8),
          new T.MeshBasicMaterial({ color: 0xffb054, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
        hand.add(dot);
        H.pulses.push({ mesh: dot, curve: curve, off: pu * .5 + wf * .13 });
      }
    }
    /* antenna burst rings */
    for (var ar = 0; ar < 2; ar++) {
      var ring = new T.Mesh(new T.TorusGeometry(.12, .006, 8, 36),
        new T.MeshBasicMaterial({ color: 0xffb054, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      ring.position.copy(esp.position).add(new T.Vector3(0, .1, .08));
      hand.add(ring);
      H.rings.push(ring);
    }
    return H;
  }

  /* ============ the word that appears in the air ============ */
  function buildWord(scene) {
    /* sample "पानी" into particle targets */
    var c = D.makeCanvas(360, 170), ctx = c.getContext('2d');
    ctx.font = '400 120px "Tiro Devanagari Hindi", "Noto Sans Devanagari", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('पानी', 180, 88);
    var img = ctx.getImageData(0, 0, 360, 170).data;
    var targets = [];
    for (var y2 = 0; y2 < 170; y2 += 4) for (var x2 = 0; x2 < 360; x2 += 4) {
      if (img[(y2 * 360 + x2) * 4 + 3] > 120) {
        targets.push([(x2 - 180) / 150, (88 - y2) / 150 + 1.42, .15]);
      }
    }
    var n = targets.length;
    var g = new T.BufferGeometry();
    var pos = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    var mat = new T.PointsMaterial({ color: 0xffc88a, size: .028, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
    wordPts = new T.Points(g, mat);
    var P = wordPts.userData;
    P.n = n; P.targets = targets;
    P.starts = []; P.seeds = [];
    for (var i = 0; i < n; i++) {
      var sd = Math.random();
      P.seeds.push(sd);
      var hx = (i % 2 ? 1 : -1) * 1.05;            /* born at the two antennas */
      P.starts.push([hx + (Math.random() - .5) * .3, .45 + (Math.random() - .5) * .2, .45]);
    }
    scene.add(wordPts);

    wordGlow = t3.glow('rgba(255,170,80,1)', 3.4, 0);
    wordGlow.position.set(0, 1.42, 0);
    scene.add(wordGlow);
    D.fontsReady.then(function () {
      wordSprite = t3.label([{ text: 'पानी', size: 150, color: '#ffe2bd', font: '"Tiro Devanagari Hindi","Noto Sans Devanagari"', weight: 400 }], { bg: false, opacity: 0, scale: 1.5 });
      wordSprite.position.set(0, 1.42, .15);
      scene.add(wordSprite);
    });
  }

  /* ============ build ============ */
  function build() {
    built = true;
    rig = new t3.Rig(canvas, 38);
    var scene = rig.scene;
    t3.studio(scene);
    var env = t3.envMap();
    var fab = fabricMaterial();

    var right = makeHand(1, env, fab);
    right.group.position.set(1.05, -.1, 0);
    right.group.rotation.set(-.12, -.18, 0);
    scene.add(right.group);
    var left = makeHand(-1, env, fab);
    left.group.position.set(-1.05, -.12, 0);
    left.group.rotation.set(-.12, .18, 0);
    scene.add(left.group);
    hands = [left, right];

    /* shared speaker between the hands */
    speaker = new T.Group();
    var spkBody = new T.Mesh(new T.CylinderGeometry(.22, .26, .14, 28),
      new T.MeshStandardMaterial({ color: 0x14161c, roughness: .5, metalness: .6, envMap: env }));
    speaker.add(spkBody);
    var spkTex = t3.canvasTexture(128, 128, function (ctx) {
      ctx.fillStyle = '#0a0c10'; ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1f232b';
      for (var r2 = 1; r2 < 6; r2++) for (var i = 0; i < r2 * 8; i++) {
        var a = i / (r2 * 8) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(64 + Math.cos(a) * r2 * 10, 64 + Math.sin(a) * r2 * 10, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    });
    var spkTop = new T.Mesh(new T.CircleGeometry(.2, 28), new T.MeshStandardMaterial({ map: spkTex, roughness: .7 }));
    spkTop.rotation.x = -Math.PI / 2; spkTop.position.y = .072; speaker.add(spkTop);
    var spkRing = new T.Mesh(new T.TorusGeometry(.21, .015, 10, 36),
      new T.MeshStandardMaterial({ color: 0xb8722b, metalness: .85, roughness: .3, envMap: env }));
    spkRing.rotation.x = Math.PI / 2; spkRing.position.y = .072; speaker.add(spkRing);
    speaker.position.set(0, -1.18, .65);
    scene.add(speaker);
    for (var sr = 0; sr < 3; sr++) {
      var srm = new T.Mesh(new T.TorusGeometry(.3, .008, 8, 48),
        new T.MeshBasicMaterial({ color: 0xffc88a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      srm.rotation.x = -Math.PI / 2;
      srm.position.copy(speaker.position).add(new T.Vector3(0, .1, 0));
      scene.add(srm);
      speakerRings.push(srm);
    }

    buildWord(scene);

    var shadowL = t3.softShadow(3.2, .5); shadowL.position.set(-1.05, -1.55, 0); scene.add(shadowL);
    var shadowR = t3.softShadow(3.2, .5); shadowR.position.set(1.05, -1.55, 0); scene.add(shadowR);
    dustPts = t3.dust(180, 9, 0xffc88a);
    scene.add(dustPts);

    /* telemetry DOM */
    var tf = document.getElementById('tele-flex');
    if (tf) for (var i = 0; i < 8; i++) { var b = document.createElement('i'); tf.appendChild(b); teleFlexEls.push(b); }
    var tgEl = document.getElementById('tele-gyro');
    if (tgEl) {
      var names = ['Lx', 'Ly', 'Lz', 'Rx', 'Ry', 'Rz'];
      for (var gI = 0; gI < 6; gI++) {
        var sp = document.createElement('span');
        sp.innerHTML = names[gI] + ' <b>0</b>°/s';
        tgEl.appendChild(sp);
        teleGyroEls.push(sp.querySelector('b'));
      }
    }

    hud = new t3.HudDriver(document.getElementById('gloves-hud'), document.getElementById('gloves-dots'), 6, onStep);
    hud.set(0);
  }

  /* ============ step events ============ */
  function onStep(i) {
    var tele = document.getElementById('telemetry');
    if (tele) tele.classList.toggle('on', i >= 1 && i <= 4);
    if (i === 4) {
      setBar('clf-1', 94.2, 900); setBar('clf-2', 3.1, 900); setBar('clf-3', 1.6, 900);
    } else {
      setBar('clf-1', 0, 0); setBar('clf-2', 0, 0); setBar('clf-3', 0, 0);
    }
    var pani = document.getElementById('type-pani');
    if (i === 5) D.typeInto(pani, D.t('type.pani'), 10);
    else D.untype(pani);
  }
  function setBar(id, val, dur) {
    var bar = document.getElementById(id), label = document.getElementById(id + 'v');
    if (!bar) return;
    bar.style.transitionDuration = dur + 'ms';
    bar.style.width = val + '%';
    if (label) {
      if (!dur) { label.textContent = '0%'; return; }
      var t0 = performance.now();
      (function stepFn(now) {
        var p = D.clamp((now - t0) / dur, 0, 1);
        label.textContent = (val * (1 - Math.pow(1 - p, 3))).toFixed(1) + '%';
        if (p < 1) requestAnimationFrame(stepFn);
      })(t0);
    }
  }

  /* ============ pose application ============ */
  function applyHand(H, curls, spread, t, phase) {
    for (var f = 0; f < 4; f++) {
      var c = curls[f] + spread * Math.sin(t * 3 + f * .9 + phase) * .22;
      c = Math.max(0, c);
      var Fg = H.fingers[f];
      Fg.segs[0].rotation.x = -c * .55;
      Fg.segs[1].rotation.x = -c * .8;
      Fg.segs[2].rotation.x = -c * .6;
      /* sensors glow with bend */
      for (var s2 = 0; s2 < Fg.strips.length; s2++) {
        Fg.strips[s2].material.emissiveIntensity = .25 + c * 1.15 + H.sensBoost * .55;
      }
      Fg.curl = c;
    }
    var tc = curls[4];
    H.thumb[0].rotation.x = -tc * .5;
    H.thumb[1].rotation.x = -tc * .7;
  }

  /* ============ update ============ */
  var lastInView = false;
  function update(t, dt) {
    if (!built) return;
    if (!D.inView(section, 120)) { lastInView = false; return; }
    if (!lastInView) { rig.resize(); lastInView = true; }

    var p = D.pinProgress(section);
    pe = D.lerp(pe, p, 1 - Math.pow(.002, dt));
    var s = pe * 5;
    var k = t3.sample(K, s, sampled);
    if (hud) hud.set(D.clamp(Math.round(s), 0, 5));

    rig.camera.position.set(k.cam[0], k.cam[1], k.cam[2]);
    rig.camera.lookAt(k.look[0], k.look[1], k.look[2]);

    /* poses */
    var L = hands[0], R = hands[1];
    L.sensBoost = k.sens; R.sensBoost = k.sens;
    var curlsR = [], curlsL = [];
    for (var i = 0; i < 5; i++) {
      curlsR.push(D.lerp(POSE_REST.R[i], POSE_PANI.R[i], k.pose));
      curlsL.push(D.lerp(POSE_REST.L[i], POSE_PANI.L[i], k.pose));
    }
    applyHand(R, curlsR, k.spread, t, 0);
    applyHand(L, curlsL, k.spread, t, 1.3);

    /* the पानी rocking motion of the right hand */
    var rock = Math.sin(t * 2.6) * .14 * k.pose * POSE_PANI.rockR;
    R.group.rotation.z = rock - .02;
    R.group.rotation.y = -.18 + Math.sin(t * .7) * .04;
    R.group.position.y = -.1 + Math.sin(t * 1.1) * .03;
    L.group.rotation.y = .18 + Math.cos(t * .8) * .04;
    L.group.position.y = -.12 + Math.cos(t * 1.2) * .03;

    /* mouse parallax on the whole scene */
    rig.scene.rotation.y = D.mouse.nx * .03;
    rig.scene.rotation.x = D.mouse.ny * .015;

    /* data pulses along wires */
    hands.forEach(function (H) {
      for (var pi2 = 0; pi2 < H.pulses.length; pi2++) {
        var P2 = H.pulses[pi2];
        var pt2 = (t * .55 + P2.off) % 1;
        P2.curve.getPointAt(pt2, P2.mesh.position);
        P2.mesh.material.opacity = k.flow * (0.4 + .6 * Math.sin(pt2 * Math.PI));
        P2.mesh.scale.setScalar(1 + Math.sin(pt2 * Math.PI) * .5);
      }
      for (var ri2 = 0; ri2 < H.rings.length; ri2++) {
        var rp2 = (t * .8 + ri2 * .5) % 1;
        var ring2 = H.rings[ri2];
        ring2.scale.setScalar(.4 + rp2 * 3.2);
        ring2.material.opacity = k.flow * .5 * (1 - rp2);
      }
    });

    /* word particles: antenna → letterform */
    if (wordPts) {
      var P3 = wordPts.userData;
      wordPts.material.opacity = k.word <= 0 ? 0 : (k.word < .9 ? .95 : .95 * (1 - (k.word - .9) / .1) + .15);
      if (k.word > 0) {
        var pa = wordPts.geometry.attributes.position;
        for (var w3 = 0; w3 < P3.n; w3++) {
          var sd = P3.seeds[w3];
          var ti = D.clamp(k.word * 1.45 - sd * .45, 0, 1);
          var e2 = t3.smooth(ti);
          var st = P3.starts[w3], tgt = P3.targets[w3];
          var mx = (st[0] + tgt[0]) / 2 + (sd - .5) * 1.6;
          var my = 1.1 + sd * 1.1;
          var mz2 = .6 + (sd - .5) * .8;
          var u = 1 - e2;
          var px2 = u * u * st[0] + 2 * u * e2 * mx + e2 * e2 * tgt[0];
          var py2 = u * u * st[1] + 2 * u * e2 * my + e2 * e2 * tgt[1];
          var pz2 = u * u * st[2] + 2 * u * e2 * mz2 + e2 * e2 * tgt[2];
          var jig = (1 - Math.abs(e2 * 2 - 1)) * .03;
          pa.setXYZ(w3,
            px2 + Math.sin(t * 6 + w3) * jig,
            py2 + Math.cos(t * 5.4 + w3 * 1.7) * jig,
            pz2);
        }
        pa.needsUpdate = true;
      }
      if (wordSprite) wordSprite.material.opacity = D.clamp((k.word - .86) * 9, 0, 1);
      wordGlow.material.opacity = D.clamp((k.word - .5) * 1.2, 0, 1) * .5;
      wordGlow.scale.setScalar(3 + Math.sin(t * 2.4) * .25);
    }

    /* speaker rings */
    speakerRings.forEach(function (srm, si) {
      var sp2 = (t * .7 + si / 3) % 1;
      srm.scale.setScalar(.4 + sp2 * 4);
      srm.position.y = speaker.position.y + .1 + sp2 * .9;
      srm.material.opacity = k.ring * .5 * (1 - sp2);
    });
    speaker.rotation.y = t * .25;

    /* telemetry numbers at ~25 fps */
    teleAcc += dt;
    if (teleAcc > .04 && teleFlexEls.length) {
      teleAcc = 0;
      for (var tf2 = 0; tf2 < 8; tf2++) {
        var Hh = tf2 < 4 ? hands[0] : hands[1];
        var fc = Hh.fingers[tf2 % 4].curl || .3;
        var hPct = D.clamp(fc / 1.5 * 88 + Math.random() * 9, 4, 100);
        teleFlexEls[tf2].style.height = hPct.toFixed(0) + '%';
      }
      for (var tg2 = 0; tg2 < 6; tg2++) {
        var base = tg2 === 5 ? rock * 380 : 0;
        teleGyroEls[tg2].textContent = (base + (Math.random() - .5) * 14).toFixed(0);
      }
    }

    dustPts.userData.update(t);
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
