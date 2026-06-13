# दृष्टि · Project DRISHTI

**Vision, engineered at sixteen — for the seventy million India forgot.**

This is the official website of **Project DRISHTI**, built for **Manak Inspire 2026**
(Government of India). DRISHTI is a ₹8,000, fully-offline, Hindi-speaking assistive
ecosystem designed, engineered and coded by **Atul Malik**, 16, Class 11,
Holy Family Convent School, Gohana, Haryana.

- **KAI Locket** — a wearable AI pendant for the blind: scene description, currency
  recognition, UPI QR reading and live Hindi captions, in under 400 ms, no internet.
- **Smart Gloves** — flex-sensor gloves that turn Indian Sign Language into a spoken
  Hindi voice: 14 channels at 50 Hz, RandomForest classifier, 40+ signs, 82%+ accuracy.

## Running it

There is nothing to install and nothing to build.

```
double-click index.html
```

It opens and runs in any modern browser — **fully offline**. (For the crispest
experience use Chrome/Edge/Firefox on a laptop.) Optionally serve it:

```
python3 -m http.server 8000      # then open http://localhost:8000
```

## Using the site

| Control | What it does |
| --- | --- |
| **हिं / EN** (top right) | Switches the whole site between Hindi and English |
| **Detailed** (top right) | Unfolds the long version — bill of materials, power budget, comparison table, the 14-number feature vector, accuracy by sign |
| **▶ Demo** (top right) | Presentation mode: fullscreen, self-scrolling, loops. `Space` pauses, `Esc` exits |
| **Pick it up / Try it on** | Opens the hands-on 3D **Explorer** for each product |
| **In the Explorer** | Drag to rotate · scroll/pinch to zoom · tap a glowing point for component info · pull the exploded-view slider (locket) · play real signs like पानी (gloves) · Auto-spin · X-ray · Reset |
| **Scroll** | Drives both 3D product stories step by step |
| **KAI orb** (corner) | A little companion that watches the cursor and whispers context; click to mute |
| **ISL signs** | Click any sign → its live sensor portrait + spoken Hindi (where OS voices exist) |
| **Footer** | Draw with the cursor — your light is stored on this page (localStorage) |

## Structure

```
index.html              the whole story, one page
css/main.css            design system (ink · paper · saffron)
js/data.js              every word in both languages, hardware manifests, ISL signs, specs, BOM
js/core.js              engine: clock, cursor, i18n, reveals, proximity type
js/scenes/shared.js     three.js toolkit (env, labels, rig, keyframes, orbit control, x-ray)
js/scenes/models.js     reusable KAI + glove model builders shared by the story and the explorer
js/scenes/locket.js     the KAI Locket scroll story — chain, vision cone, exploded view
js/scenes/gloves.js     the Smart Gloves scroll story — live data, "पानी"
js/explorer.js          hands-on 3D viewer: grab-to-turn, hotspots, exploded slider, poses, x-ray
js/content.js           deep-dive blocks (use cases, BOM, power, comparison, accuracy) + detailed mode
js/companion.js         "KAI", the cursor-aware corner companion
js/effects.js           overture, hero field, veil, waveform, signs, journey, footer
js/demo.js              presentation mode
js/main.js              boot
js/vendor/three.min.js  Three.js r147 (MIT)
assets/fonts/           Tiro Devanagari Hindi · Noto Sans Devanagari · Space Grotesk (SIL OFL)
```

No trackers. No servers. No build step. Everything runs in the browser.

## Credits

Designed, engineered & coded by **Atul Malik** — Gohana, Haryana, India.
Three.js (MIT). Fonts under the SIL Open Font License (see `assets/fonts/LICENSE-OFL.txt`).

*Budget: ₹0 and sleepless nights.*
