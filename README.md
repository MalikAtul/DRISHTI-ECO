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
| **▶ Demo** (top right) | Presentation mode: fullscreen, self-scrolling, loops. `Space` pauses, `Esc` exits |
| **Scroll** | Drives both 3D product stories step by step |
| **ISL signs** | Click any sign → its live sensor portrait + spoken Hindi (where OS voices exist) |
| **Footer** | Draw with the cursor — your light is stored on this page (localStorage) |

## Structure

```
index.html              the whole story, one page
css/main.css            design system (ink · paper · saffron)
js/data.js              every word in both languages, hardware manifests, 44 ISL signs
js/core.js              engine: clock, cursor, i18n, reveals, proximity type
js/scenes/shared.js     three.js toolkit (env, labels, rig, keyframes)
js/scenes/locket.js     the KAI Locket — modelled part by part, exploded view included
js/scenes/gloves.js     the Smart Gloves — articulated fingers, live data, "पानी"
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
