/* ============================================================
   दृष्टि · PROJECT DRISHTI — content.js
   Renders the data-driven deep-dive blocks (use cases, bill of
   materials, power budget, comparison, feature vector, accuracy)
   and runs Detailed mode — the toggle that unfolds the long,
   exhaustive version of the story.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};

  var KAI_POWER = [
    { en: 'Pi Zero 2WH', hi: 'Pi Zero 2WH', w: 1.2 },
    { en: 'Display', hi: 'डिस्प्ले', w: .6 },
    { en: 'Camera', hi: 'कैमरा', w: .5 },
    { en: 'Audio path', hi: 'ऑडियो', w: .4 },
    { en: 'Idle', hi: 'निष्क्रिय', w: .18 }
  ];
  var GLOVE_ACC = [
    { hi: 'पानी', en: 'water', a: 94 },
    { hi: 'हाँ', en: 'yes', a: 93 },
    { hi: 'नमस्ते', en: 'hello', a: 91 },
    { hi: 'धन्यवाद', en: 'thank you', a: 90 },
    { hi: 'खाना', en: 'food', a: 88 },
    { hi: 'मदद', en: 'help', a: 85 }
  ];

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function L(o) { return D.lang === 'hi' ? o.hi : o.en; }

  /* ---------- use-case cards ---------- */
  function renderUses(id, list) {
    var box = document.getElementById(id); if (!box) return;
    box.innerHTML = '';
    list.forEach(function (u, i) {
      var c = el('div', 'use-card rv');
      c.setAttribute('data-rv-d', String(i % 3));
      c.innerHTML = '<p class="uc-when">' + (D.lang === 'hi' ? u.when_hi : u.when_en) + '</p>' +
                    '<p class="uc-body">' + L(u) + '</p>';
      box.appendChild(c);
    });
  }

  /* ---------- bill of materials ---------- */
  function renderBom(id, totalId, rows) {
    var box = document.getElementById(id); if (!box) return;
    box.innerHTML = ''; var total = 0;
    rows.forEach(function (r) {
      total += r.price;
      var row = el('div', 'bom-row');
      row.innerHTML = '<span class="bom-name">' + L(r) + '</span><span class="bom-dots"></span><span class="bom-price">₹' + r.price.toLocaleString('en-IN') + '</span>';
      box.appendChild(row);
    });
    var tEl = document.getElementById(totalId);
    if (tEl) { tEl.setAttribute('data-count', String(total)); tEl.setAttribute('data-prefix', '₹'); tEl.setAttribute('data-comma', '1'); tEl.textContent = '₹' + total.toLocaleString('en-IN'); }
  }

  /* ---------- power bars ---------- */
  function renderPower() {
    var box = document.getElementById('kai-power'); if (!box) return;
    box.innerHTML = '';
    var max = 1.2;
    KAI_POWER.forEach(function (p) {
      var row = el('div', 'pb-row');
      row.innerHTML = '<span>' + L(p) + '</span><div class="pb-track"><b style="width:' + (p.w / max * 100).toFixed(0) + '%"></b></div><em>' + p.w.toFixed(1) + ' W</em>';
      box.appendChild(row);
    });
  }

  /* ---------- comparison table ---------- */
  function renderCompare() {
    var box = document.getElementById('kai-compare'); if (!box) return;
    box.innerHTML = '';
    box.appendChild(el('div', 'cmp-row cmp-head',
      '<span></span><span class="cmp-them">' + (D.lang === 'hi' ? 'आयातित' : 'Imported') + '</span><span class="cmp-us">दृष्टि</span>'));
    D.COMPARE.forEach(function (r) {
      box.appendChild(el('div', 'cmp-row',
        '<span class="cmp-f">' + (D.lang === 'hi' ? r.f_hi : r.f_en) + '</span>' +
        '<span class="cmp-them">' + (D.lang === 'hi' ? r.them_hi : r.them_en) + '</span>' +
        '<span class="cmp-us">' + (D.lang === 'hi' ? r.us_hi : r.us_en) + '</span>'));
    });
  }

  /* ---------- 14-number feature vector ---------- */
  function renderVector() {
    var box = document.getElementById('glove-vector'); if (!box) return;
    box.innerHTML = '';
    var rnd = D.seeded('feature-vector-pani');
    var labels = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'Lx', 'Ly', 'Lz', 'Rx', 'Ry', 'Rz'];
    for (var i = 0; i < 14; i++) {
      var cell = el('div', 'vec-cell' + (i >= 8 ? ' mot' : ''));
      var h = 22 + rnd() * 74;
      cell.innerHTML = '<b style="height:' + h.toFixed(0) + '%"></b><em>' + labels[i] + '</em>';
      box.appendChild(cell);
    }
  }

  /* ---------- accuracy bars (animate in view) ---------- */
  function renderAcc() {
    var box = document.getElementById('glove-acc'); if (!box) return;
    box.innerHTML = '';
    GLOVE_ACC.forEach(function (s) {
      var row = el('div', 'acc-row');
      row.innerHTML = '<span class="acc-name">' + s.hi + ' <i>' + s.en + '</i></span><div class="acc-track"><b data-acc="' + s.a + '"></b></div><em>' + s.a + '%</em>';
      box.appendChild(row);
    });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        e.target.querySelectorAll('b[data-acc]').forEach(function (b, i) {
          setTimeout(function () { b.style.width = b.getAttribute('data-acc') + '%'; }, 120 + i * 90);
        });
      });
    }, { threshold: .4 });
    io.observe(box);
  }

  function renderAll() {
    renderUses('kai-uses', D.KAI_USES);
    renderUses('gloves-uses', D.GLOVE_USES);
    renderBom('kai-bom', 'kai-bom-total', D.KAI_BOM);
    renderBom('gloves-bom', 'gloves-bom-total', D.GLOVE_BOM);
    renderPower(); renderCompare(); renderVector(); renderAcc();
  }

  /* ---------- detailed mode ---------- */
  function setDetailed(on, announce) {
    document.body.classList.toggle('detailed', on);
    var btn = document.getElementById('detail-toggle');
    if (btn) btn.classList.toggle('on', on);
    try { localStorage.setItem('drishti.detailed', on ? '1' : '0'); } catch (e) {}
    /* layout changed → let scroll/demo re-measure */
    dispatchEvent(new Event('resize'));
    if (announce && D.buddySay) D.buddySay(D.t(on ? 'detail.hintOn' : 'detail.hintOff'), 4200);
  }

  D.content = {
    init: function () {
      renderAll();
      D.onLang(renderAll);
      var detailed = false;
      try { detailed = localStorage.getItem('drishti.detailed') === '1'; } catch (e) {}
      setDetailed(detailed, false);
      var btn = document.getElementById('detail-toggle');
      if (btn) btn.addEventListener('click', function () { setDetailed(!document.body.classList.contains('detailed'), true); });
      /* "show the engineering" buttons turn detailed on and glide there */
      document.querySelectorAll('.reveal-deep').forEach(function (b) {
        b.addEventListener('click', function () {
          setDetailed(true, false);
          var target = document.getElementById(b.getAttribute('data-deep'));
          if (target) setTimeout(function () { window.scrollTo({ top: target.offsetTop, behavior: D.reduced ? 'auto' : 'smooth' }); }, 60);
        });
      });
    }
  };
})();
