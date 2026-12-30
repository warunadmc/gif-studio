# Third-Party Licenses & Acknowledgments

GIF Studio's core engine (`render-gif.js`, `gif-loop.js`, `preview.html`, `skill/`, and starter scenes) is licensed under the **MIT License** (see [LICENSE](./LICENSE)).

This repository also bundles optional visual styles and helper libraries under `vendor/` for 100% offline rendering. Each component retains its own license and attribution below.

---

## Visual Style Design Inspiration

### Futurepedia AI Style Atlas
- **Source:** [https://www.futurepedia.io/resources/ai-style-atlas/view](https://www.futurepedia.io/resources/ai-style-atlas/view)
- **Acknowledgment:** Most of the initial visual style concepts, palettes, and aesthetic directions implemented procedurally in `vendor/styles/` (including watercolor wash, graphite sketchbook, whiteboard, isometric pastel, ISOTYPE pictograms, Win95 desktop, chalkboard, flat-vector science, gouache poster, papercraft, patent drawing, sticky-note wall, letterpress, ballpoint notebook, editorial chart, e-ink wash, Swiss typographic, napkin sketch, origami, and transit map) were inspired by the **Futurepedia AI Style Atlas**. All rendering engines in `vendor/styles/*.js` are procedural HTML5 Canvas implementations.

---

## Vendored Libraries & Asset Packs (`vendor/`)

| Component / Path | Project / Author | License | Notes / Requirements |
| :--- | :--- | :--- | :--- |
| `vendor/template/three.min.js`<br>`vendor/template/GLTFLoader.js` | [Three.js Authors](https://threejs.org/) | **MIT License** | Retain copyright & license notice. |
| `vendor/template/meshopt_decoder.js` | [meshoptimizer](https://github.com/zeux/meshoptimizer) by Arseny Kapoulkine | **MIT License** | Retain copyright & license notice. |
| `vendor/template/rough.min.js` | [Rough.js](https://roughjs.com/) by Preet Shihn | **MIT License** | Retain copyright & license notice. |
| `vendor/template/icons.js` | [Lucide Icons](https://lucide.dev/) (subset of 135 24×24 SVG paths) | **ISC License** (portions MIT, Feather) | Retain ISC/MIT license notice. |
| `vendor/template/open-peeps.js` | [Open Peeps](https://www.openpeeps.com/) by Pablo Stanley | **CC0 1.0 Universal (Public Domain)** | Free for commercial and personal use; attribution appreciated. |
| `vendor/template/kenney.js` | Inspired by [Kenney](https://kenney.nl/) vector sprite style | **CC0 1.0 Universal** | Procedural canvas sprites free for commercial & personal use. |
| `vendor/template/openmoji.js` | [OpenMoji](https://openmoji.org/) (subset of 39 emoji SVG paths) | **CC BY-SA 4.0** | **Attribution & ShareAlike required** if you use or redistribute `openmoji.js` or derived artwork: *"All emojis designed by OpenMoji – the open-source emoji and icon project. License: CC BY-SA 4.0"*. Delete `vendor/template/openmoji.js` if you require strictly MIT/CC0-only assets. |
| `vendor/template/toon.js`<br>`vendor/template/paint-textures.js`<br>`vendor/template/motion.js`<br>`vendor/styles/cartoon-3d.js` | Built on [claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) & `cartoon-short-kit` | **MIT License** | Retain MIT attribution. |
| `vendor/template/rocketbox.js` | Integration loader for [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox) (Gonzalez-Franco et al., *Frontiers in Virtual Reality*, 2020) | **MIT License** (Copyright © 2020 Microsoft) | Avatar `.glb` files are not bundled in this repo; download separately from Microsoft Rocketbox under MIT if needed. |
| `vendor/template/gsap-motion.js` | Motion timing & choreography helpers built on [iart.ai Motion Skills](https://github.com/iart-ai/motion-skills) | **MIT License** | Retain MIT attribution to iart.ai. |
| `vendor/template/gsap.min.js`<br>`vendor/template/gsap/*.min.js` | [GSAP 3.15](https://gsap.com/) by GreenSock / Webflow | **Webflow / GreenSock Standard "No Charge" License** *(Not MIT)* | **Important:** GSAP and its plugins are governed by the [GSAP Standard License](https://gsap.com/standard-license/). Free for most commercial and non-commercial projects, but **not open-source MIT** and subject to GreenSock's terms regarding redistribution in paid/multi-user products. Remove `vendor/template/gsap*` if you require an OSI-only repository, or install via `npm` subject to GSAP's license. |

---

## Runtime & External System Tools (Not Bundled)

| Tool | License | Notes |
| :--- | :--- | :--- |
| [puppeteer-core](https://pptr.dev/) (`npm` dependency) | **Apache-2.0 License** | Installed via `npm install`. |
| [FFmpeg](https://ffmpeg.org/) (system binary) | **LGPL v2.1+ / GPL** (depending on build) | Invoked as an external CLI process (`ffmpeg`); not bundled in this repository. |
| [Chromium](https://www.chromium.org/) / Google Chrome (system binary) | **BSD-style** (Chromium) | Invoked externally via `puppeteer-core`. |

---

## Using Only Permissive (MIT / ISC / CC0) Components
If you want a strictly permissive bundle without CC BY-SA or GSAP's custom license:
1. Delete `vendor/template/openmoji.js` (CC BY-SA 4.0).
2. Delete `vendor/template/gsap.min.js`, `vendor/template/gsap/`, and `vendor/template/gsap-motion.js` (GreenSock Standard License).

All core GIF Studio features (`render-gif.js`, `gif-loop.js`, `preview.html`, and all 24 styles in `vendor/styles/`) work completely without those files.

