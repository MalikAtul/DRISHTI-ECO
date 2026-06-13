/* ============================================================
   दृष्टि · PROJECT DRISHTI — explorer.js
   A hands-on 3D viewer for both products. Grab to turn, scroll
   or pinch to zoom, tap glowing points to learn each part,
   pull the exploded-view slider, or play the gloves through
   real signs. One WebGL context, models swapped on open.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};
  if (!window.THREE || !D.t3) return;
  var T = window.THREE, t3 = D.t3;

  var overlay = document.getElementById('explorer');
  var canvas = document.getElementById('explorer-canvas');
  if (!overlay || !canvas) return;
  var hotLayer = document.getElementById('xp-hotspots');
  var panel = document.getElementById('xp-panel');
  var nameEl = document.getElementById('xp-name');
  var subEl = document.getElementById('xp-sub');
  var toolsEl = document.getElementById('xp-tools');
  var hintEl = document.getElementById('xp-hint');

  var rig = null, orbit = null, group = null, dust = null, isOpen = false, kind = null;
  var locketModel = null, gloveModel = null, currentModel = null;
  var hotspots = [], xray = false, explode = 0, screenAcc = 0;
  var pose = { target: 'rest', curR: null, curL: null, wordAmt: 0 };

  /* ---------- rig ---------- */
  function ensureRig() {
    if (rig) return;
    rig = new t3.Rig(canvas, 42);
    t3.studio(rig.scene);
    dust = t3.dust(160, 11, 0xffd9a0); rig.scene.add(dust);
    var sh = t3.softShadow(5, .4); sh.position.y = -1.95; rig.scene.add(sh);
    orbit = new t3.Orbit(rig, { r: 6, minR: 3, maxR: 13, phi: Math.PI / 2.1 });
    group = new T.Group(); rig.scene.add(group);
  }
  function disposeGroup() {
    if (!group) return;
    group.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        var m = o.material.length ? o.material : [o.material];
        m.forEach(function (mm) { if (mm.map) mm.map.dispose(); mm.dispose(); });
      }
    });
    while (group.children.length) group.remove(group.children[0]);
  }

  /* ---------- hotspots ---------- */
  function buildHotspots(list) {
    hotLayer.innerHTML = ''; hotspots = [];
    list.forEach(function (h, i) {
      var el = document.createElement('button');
      el.className = 'xp-hot';
      el.innerHTML = '<i></i><span></span>';
      el.addEventListener('click', function (e) { e.stopPropagation(); select(i); });
      hotLayer.appendChild(el);
      h.el = el; h.wv = new T.Vector3();
      hotspots.push(h);
    });
    renderHotLabels();
  }
  function renderHotLabels() {
    hotspots.forEach(function (h) { h.el.querySelector('span').textContent = D.lang === 'hi' ? h.name_hi : h.name_en; });
  }
  function select(i) {
    hotspots.forEach(function (x, j) { x.el.classList.toggle('active', i === j); });
    var h = hotspots[i];
    panel.classList.add('open');
    var role = D.lang === 'hi' ? h.role_hi : h.role_en;
    panel.innerHTML =
      '<button class="xp-pclose" aria-label="close">×</button>' +
      '<p class="xp-pname">' + (D.lang === 'hi' ? h.name_hi : h.name_en) + '</p>' +
      (role ? '<p class="xp-prole">' + role + '</p>' : '') +
      '<p class="xp-pspec">' + (D.lang === 'hi' ? h.spec_hi : h.spec_en) + '</p>';
    panel.querySelector('.xp-pclose').addEventListener('click', closePanel);
  }
  function closePanel() { panel.classList.remove('open'); hotspots.forEach(function (x) { x.el.classList.remove('active'); }); }
  function updateHotspots() {
    var rb = canvas.getBoundingClientRect();
    for (var i = 0; i < hotspots.length; i++) {
      var h = hotspots[i];
      h.anchor.getWorldPosition(h.wv);
      var pr = t3.project(rig, h.wv);
      if (pr.behind) { h.el.style.opacity = '0'; h.el.style.pointerEvents = 'none'; continue; }
      h.el.style.opacity = ''; h.el.style.pointerEvents = '';
      h.el.style.left = pr.x + 'px'; h.el.style.top = pr.y + 'px';
    }
  }

  /* ---------- tools ---------- */
  function btn(label, cls, fn) {
    var b = document.createElement('button'); b.className = 'xp-tool ' + (cls || '');
    b.textContent = label; b.addEventListener('click', fn); return b;
  }
  function toggle(label, cls, fn) {
    var b = btn(label, cls, function () { b.classList.toggle('on'); fn(b.classList.contains('on')); });
    return b;
  }
  function buildTools() {
    toolsEl.innerHTML = '';
    var spin = toggle(D.t('xp.spin'), 'spin', function (on) { orbit.autoRotate = on; });
    toolsEl.appendChild(spin);
    toolsEl.appendChild(btn(D.t('xp.reset'), 'reset', function () { orbit.reset(); }));
    toolsEl.appendChild(toggle(D.t('xp.xray'), 'xray', function (on) { xray = on; t3.xray(currentModel.group, on); }));

    if (kind === 'locket') {
      var wrap = document.createElement('label'); wrap.className = 'xp-slider';
      wrap.innerHTML = '<span>' + D.t('xp.explode') + '</span>';
      var range = document.createElement('input');
      range.type = 'range'; range.min = '0'; range.max = '100'; range.value = String(Math.round(explode * 100));
      range.addEventListener('input', function () { explode = (+range.value) / 100; });
      wrap.appendChild(range); toolsEl.appendChild(wrap);
    } else {
      var row = document.createElement('div'); row.className = 'xp-poses';
      D.GLOVE_POSE_LIST.forEach(function (p) {
        var pb = btn(D.lang === 'hi' ? p.hi : p.en, 'pose' + (p.key === pose.target ? ' on' : ''), function () {
          pose.target = p.key;
          row.querySelectorAll('.pose').forEach(function (x) { x.classList.remove('on'); });
          pb.classList.add('on');
        });
        pb.setAttribute('data-pose', p.key);
        row.appendChild(pb);
      });
      toolsEl.appendChild(row);
    }
  }

  /* ---------- open / close ---------- */
  function open(which) {
    ensureRig();
    disposeGroup();
    closePanel();
    kind = which;
    xray = false; explode = 0;
    overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('explorer-open');
    if (hintEl) hintEl.textContent = D.t(D.isTouch ? 'xp.hintTouch' : 'xp.hint');

    if (which === 'locket') {
      locketModel = t3.buildLocket(); currentModel = locketModel;
      group.add(locketModel.group);
      locketModel.screen.setLine(D.t('type.scene'));
      var list = locketModel.parts.map(function (p) {
        var d = p.userData.def, sp = D.KAI_SPECS[d.id] || {};
        return { anchor: p, name_en: d.en, name_hi: d.hi, role_en: d.role_en, role_hi: d.hi + ' · ' + d.role_en, spec_en: sp.en || '', spec_hi: sp.hi || '' };
      });
      buildHotspots(list);
      orbit.frame(5.4, .5, Math.PI / 2.15); orbit.setTarget(0, 0, 0);
      nameEl.textContent = 'KAI'; subEl.textContent = D.lang === 'hi' ? 'दृष्टि का लॉकेट' : 'the locket you wear';
    } else {
      gloveModel = t3.buildGloves(); currentModel = gloveModel;
      group.add(gloveModel.group);
      pose.target = 'rest'; pose.wordAmt = 0;
      pose.curR = D.GLOVE_POSES.rest.R.slice(); pose.curL = D.GLOVE_POSES.rest.L.slice();
      var H = gloveModel.hands[1];
      var refs = { flexAnchor: H.flexAnchor, espAnchor: H.espAnchor, adsAnchor: H.adsAnchor, mpuAnchor: H.mpuAnchor, battAnchor: H.battAnchor, speaker: gloveModel.speaker };
      var glist = D.GLOVE_HOTSPOTS.map(function (h) {
        return { anchor: refs[h.anchor] || gloveModel.speaker, name_en: h.en, name_hi: h.hi, role_en: '', role_hi: '', spec_en: h.spec_en, spec_hi: h.spec_hi };
      });
      buildHotspots(glist);
      orbit.frame(6.6, .35, Math.PI / 2.2); orbit.setTarget(0, .05, 0);
      nameEl.textContent = D.lang === 'hi' ? 'स्मार्ट दस्ताने' : 'Smart Gloves';
      subEl.textContent = D.lang === 'hi' ? 'हाथों की आवाज़' : 'a voice for the hands';
    }
    buildTools();
    isOpen = true;
    setTimeout(function () { rig.resize(); }, 30);
  }
  function close() {
    isOpen = false;
    overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('explorer-open');
    closePanel();
  }

  /* ---------- glove animation ---------- */
  function animateGloves(t, dt) {
    var tgt = D.GLOVE_POSES[pose.target] || D.GLOVE_POSES.rest;
    var k = D.clamp(dt * 3, 0, 1);
    for (var i = 0; i < 5; i++) {
      pose.curR[i] += (tgt.R[i] - pose.curR[i]) * k;
      pose.curL[i] += (tgt.L[i] - pose.curL[i]) * k;
    }
    var L = gloveModel.hands[0], R = gloveModel.hands[1];
    L.sensBoost = .55; R.sensBoost = .55;
    gloveModel.applyHand(R, pose.curR, .1, t, 0);
    gloveModel.applyHand(L, pose.curL, .1, t, 1.3);
    var rock = Math.sin(t * 2.4) * .12 * (tgt.rock || 0);
    R.group.rotation.z = rock - .02; R.group.rotation.y = -.18 + Math.sin(t * .6) * .03;
    L.group.rotation.y = .18 + Math.cos(t * .7) * .03;
    gloveModel.hands.forEach(function (Hh) {
      for (var p2 = 0; p2 < Hh.pulses.length; p2++) {
        var P = Hh.pulses[p2], pt = (t * .55 + P.off) % 1;
        P.curve.getPointAt(pt, P.mesh.position);
        P.mesh.material.opacity = .45 * (.4 + .6 * Math.sin(pt * Math.PI));
        P.mesh.scale.setScalar(1 + Math.sin(pt * Math.PI) * .5);
      }
      for (var r2 = 0; r2 < Hh.rings.length; r2++) {
        var rp = (t * .8 + r2 * .5) % 1, ring = Hh.rings[r2];
        ring.scale.setScalar(.4 + rp * 3.2); ring.material.opacity = .4 * (1 - rp);
      }
      if (Hh.espLed) Hh.espLed.material.color.setHex((Math.floor(t * 3) % 2) ? 0x8fe8ff : 0x16323a);
    });
    pose.wordAmt += ((pose.target === 'pani' ? 1 : 0) - pose.wordAmt) * D.clamp(dt * 1.4, 0, 1);
    gloveModel.word.update(pose.wordAmt, t);
    gloveModel.speakerRings.forEach(function (srm, si) {
      var sp = (t * .7 + si / 3) % 1;
      srm.scale.setScalar(.4 + sp * 4); srm.position.y = gloveModel.speaker.position.y + .1 + sp * .9;
      srm.material.opacity = pose.wordAmt * .5 * (1 - sp);
    });
    gloveModel.speaker.rotation.y = t * .25;
  }

  /* ---------- frame ---------- */
  function tick(t, dt) {
    if (!isOpen) return;
    orbit.update(dt);
    if (dust) dust.userData.update(t);
    if (kind === 'locket') {
      locketModel.setExplode(explode);
      locketModel.idle(t);
      screenAcc += dt;
      if (screenAcc > .08) { screenAcc = 0; locketModel.screen.draw(t, .85); }
    } else {
      animateGloves(t, dt);
    }
    updateHotspots();
    rig.render();
  }

  /* ---------- wire-up ---------- */
  document.getElementById('xp-close').addEventListener('click', close);
  overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target === hotLayer) closePanel(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close(); });
  addEventListener('resize', function () { if (isOpen) { rig.resize(); updateHotspots(); } });
  D.onLang(function () {
    if (!isOpen) return;
    renderHotLabels(); buildTools();
    if (hintEl) hintEl.textContent = D.t(D.isTouch ? 'xp.hintTouch' : 'xp.hint');
    if (kind === 'locket') { nameEl.textContent = 'KAI'; subEl.textContent = D.lang === 'hi' ? 'दृष्टि का लॉकेट' : 'the locket you wear'; }
    else { nameEl.textContent = D.lang === 'hi' ? 'स्मार्ट दस्ताने' : 'Smart Gloves'; subEl.textContent = D.lang === 'hi' ? 'हाथों की आवाज़' : 'a voice for the hands'; }
  });
  D.onTick(tick);

  D.explorer = { open: open, close: close, isOpen: function () { return isOpen; } };

  /* launch buttons placed anywhere with [data-explore] */
  function bindLaunchers() {
    var bs = document.querySelectorAll('[data-explore]');
    for (var i = 0; i < bs.length; i++) {
      (function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-explore')); }); })(bs[i]);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindLaunchers);
  else bindLaunchers();
})();
