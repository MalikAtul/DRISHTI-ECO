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
  var hands = [], speaker = null, speakerRings = [], dustPts = null, gloveModel = null;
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

  /* ============ build ============ */
  function build() {
    built = true;
    rig = new t3.Rig(canvas, 38);
    var scene = rig.scene;
    t3.studio(scene);
    /* both gloves + boards + wires + speaker + the word come from the shared builder */
    gloveModel = t3.buildGloves();
    scene.add(gloveModel.group);
    hands = gloveModel.hands;
    speaker = gloveModel.speaker; speakerRings = gloveModel.speakerRings;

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
    gloveModel.applyHand(R, curlsR, k.spread, t, 0);
    gloveModel.applyHand(L, curlsL, k.spread, t, 1.3);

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
    gloveModel.word.update(k.word, t);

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
