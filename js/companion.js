/* ============================================================
   दृष्टि · PROJECT DRISHTI — companion.js
   "KAI", a tiny living companion in the corner. A single eye
   that watches the cursor, blinks, and whispers a short line of
   context as you move through the story. It steps aside while
   you are exploring a 3D model or running the demo.
   ============================================================ */
(function () {
  'use strict';
  var D = window.D = window.D || {};

  var root = document.getElementById('kai-buddy');
  var canvas = document.getElementById('buddy-canvas');
  var bubble = document.getElementById('buddy-bubble');

  /* contextual lines, in KAI's voice */
  var TIPS = {
    hero:        { en: 'Namaste. I am KAI. Scroll — I’ll walk you through it.', hi: 'नमस्ते। मैं KAI हूँ। नीचे चलिए — मैं साथ चलता हूँ।' },
    sight:       { en: 'Move your cursor over her words. That circle is all she can read.', hi: 'उसके शब्दों पर कर्सर घुमाइए। बस उतना ही वह पढ़ पाती है।' },
    sound:       { en: 'Point at the wave. Wherever you point falls silent — that is him.', hi: 'लहर पर इशारा कीजिए। जहाँ इशारा करें, वहाँ ख़ामोशी — वही वह है।' },
    divide:      { en: '₹2,00,000 abroad. ₹8,000 here. Same dignity.', hi: 'विदेश में ₹2,00,000। यहाँ ₹8,000। वही सम्मान।' },
    'kai-life':  { en: 'A whole day, lived alone. Tap a card.', hi: 'पूरा दिन, अकेले जिया हुआ। किसी कार्ड को छुएँ।' },
    'kai-tech':  { en: 'Every rupee is listed. Nothing hidden.', hi: 'हर रुपया दर्ज है। कुछ छिपा नहीं।' },
    'gloves-life': { en: 'A voice that fits in a school bag.', hi: 'एक आवाज़, जो स्कूल बैग में आ जाए।' },
    'gloves-tech': { en: 'Fourteen numbers, fifty times a second.', hi: 'चौदह आँकड़े, सेकंड में पचास बार।' },
    together:    { en: 'Now imagine both, in one house. They meet today.', hi: 'अब दोनों सोचिए, एक घर में। वे आज मिलते हैं।' },
    numbers:     { en: 'Seventy million people. One sixteen-year-old.', hi: 'सात करोड़ लोग। एक सोलह साल का लड़का।' },
    architecture:{ en: 'No cloud. Everything thinks inside the room.', hi: 'कोई क्लाउड नहीं। सब कुछ कमरे के भीतर सोचता है।' },
    signs:       { en: 'Touch any sign — hear it speak.', hi: 'किसी भी इशारे को छुएँ — उसकी आवाज़ सुनिए।' },
    journey:     { en: 'School ✓ Block ✓ — next stop, the District.', hi: 'स्कूल ✓ ब्लॉक ✓ — अगला पड़ाव, ज़िला।' },
    creator:     { en: 'One person. A bedroom in Gohana. No lab.', hi: 'एक इंसान। गोहाना का एक कमरा। कोई लैब नहीं।' },
    footer:      { en: 'Draw here. Leave your light behind.', hi: 'यहाँ लिखिए। अपनी रोशनी छोड़ जाइए।' }
  };

  /* public — usable even if the orb isn't present */
  var sayTimer = null;
  D.buddySay = function (text, ms) {
    if (!bubble || !root || root.classList.contains('off')) return;
    bubble.textContent = text;
    bubble.classList.add('show');
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { bubble.classList.remove('show'); }, ms || 4000);
  };

  D.companion = {
    init: function () {
      if (!root || !canvas) return;
      if (D.isTouch) { root.classList.add('off'); return; }   /* keep mobile clean */
      var ctx = canvas.getContext('2d');
      var S = 120, blink = 0, nextBlink = 2 + Math.random() * 4, px = 0, py = 0;

      /* whisper a line when a section becomes the main one in view */
      var muted = false;
      try { muted = localStorage.getItem('drishti.buddy') === 'off'; } catch (e) {}
      if (muted) root.classList.add('quiet');
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio > .55) {
            var tip = TIPS[en.target.id];
            if (tip && !root.classList.contains('quiet')) D.buddySay(tip[D.lang] || tip.en, 4600);
          }
        });
      }, { threshold: [.55] });
      Object.keys(TIPS).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });

      /* click → toggle whisper, and greet */
      root.addEventListener('click', function () {
        var q = root.classList.toggle('quiet');
        try { localStorage.setItem('drishti.buddy', q ? 'off' : 'on'); } catch (e) {}
        if (!q) D.buddySay(D.lang === 'hi' ? 'मैं यहीं हूँ।' : 'I’m right here.', 2600);
        else { bubble.classList.remove('show'); }
      });

      D.onLang(function () { bubble.classList.remove('show'); });

      function hidden() {
        if (document.body.classList.contains('explorer-open') || document.body.classList.contains('demo-on')) return true;
        var ids = ['kai', 'gloves'];
        for (var i = 0; i < ids.length; i++) {
          var s = document.getElementById(ids[i]); if (!s) continue;
          var r = s.getBoundingClientRect();
          if (r.top <= innerHeight * .5 && r.bottom >= innerHeight * .5) return true;
        }
        return false;
      }

      D.onTick(function (t, dt) {
        if (!D.started && !document.body.classList.contains('started')) return;
        root.classList.toggle('hidden', hidden());
        if (root.classList.contains('hidden')) return;

        /* pupil eases toward the cursor */
        var rect = root.getBoundingClientRect();
        var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        var dx = D.clamp((D.mouse.x - cx) / 260, -1, 1), dy = D.clamp((D.mouse.y - cy) / 260, -1, 1);
        px += (dx - px) * D.clamp(dt * 6, 0, 1);
        py += (dy - py) * D.clamp(dt * 6, 0, 1);

        blink += dt;
        var open = 1;
        if (blink > nextBlink) { var b = (blink - nextBlink) / .14; if (b >= 1) { blink = 0; nextBlink = 2.5 + Math.random() * 4.5; } else open = Math.abs(b - .5) * 2; }

        ctx.clearRect(0, 0, S, S);
        var ccx = S / 2, ccy = S / 2;
        /* glow */
        var g = ctx.createRadialGradient(ccx, ccy, 4, ccx, ccy, 56);
        g.addColorStop(0, 'rgba(255,170,80,.5)'); g.addColorStop(.5, 'rgba(255,158,44,.16)'); g.addColorStop(1, 'rgba(255,158,44,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ccx, ccy, 56, 0, Math.PI * 2); ctx.fill();
        /* body */
        ctx.fillStyle = '#0a0c11'; ctx.strokeStyle = 'rgba(255,158,44,.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ccx, ccy, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        /* iris */
        ctx.save();
        ctx.translate(ccx + px * 11, ccy + py * 11);
        ctx.scale(1, Math.max(.06, open));
        var ig = ctx.createRadialGradient(0, 0, 1, 0, 0, 17);
        ig.addColorStop(0, '#ffd9a0'); ig.addColorStop(.55, '#ff9e2c'); ig.addColorStop(1, '#7a3d00');
        ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#06070a'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,210,.9)'; ctx.beginPath(); ctx.arc(5, -5, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      /* greet shortly after the overture lifts */
      setTimeout(function () {
        if (!root.classList.contains('quiet')) D.buddySay((TIPS.hero)[D.lang] || TIPS.hero.en, 5000);
      }, 1200);
    }
  };
})();
