---
name: gif-studio
description: Standalone 4-step workflow for building seamlessly looping animated GIFs and transparent animated WebP stickers inside gif-studio/ with interactive scrubber preview and multi-worker 2-pass FFmpeg palette rendering.
---

# GIF Studio — Standalone Animated GIF & Sticker Workflow

Keep every standalone GIF self-contained inside `jobs/<name>/` (lowercase slug, e.g. `jobs/coffee-steam/`).
**Never** inline libraries from `vendor/` or `gif-loop.js` — always load them via relative `<script src="...">` tags (`../../vendor/template/...`, `../../vendor/styles/...`, `../../gif-loop.js`).

---

## Step 1: Collect Simple Inputs (Ask Only What's Missing)
Verify these basics before building:
1. **Idea / Subject** (what the GIF shows or animates)
2. **Dimensions** (e.g. `512x512` sticker, `600x600` square, `800x450` wide, `540x960` portrait, or custom `WxH`)
3. **Optional defaults** (assume sensible defaults unless specified):
   - **Loop duration:** `2.5s – 4.0s` (default `3.0s`)
   - **FPS:** `18 – 20` (smooth yet compact file size)
   - **Background:** opaque (or `transparent` for stickers/overlays)
   - **Format:** `.gif` (2-pass palette) or `.webp` (animated sticker/web)
   - *(Alternative mode: if the user asks to clip an existing compatible HTML scene, jump straight to `preview.html?src=<path>` and `render-gif.js --start= --end=`.)*

---

## Step 2: Recommend Visual Style
Recommend the **single best-fitting style** from the 24 styles in `vendor/styles/` (e.g., `flat-vector` for tech/UI/science badges, `toon` / `ricks-clips` for expressive character reactions, `paper-cutout` for editorial diagrams, `stickman-ink` / `graphite` / `watercolor` for hand-drawn loops, `win95` for retro tech memes, `cartoon-3d` for miniature 3D turntable objects) and let the user confirm or swap.

---

## Step 3: Build Seamless Loop Job (`jobs/<name>/`)
Create two clean files:
1. **`jobs/<name>/<name>.html`**
   - Load `../../gif-loop.js`, `../../vendor/template/harness.js` (plus any needed vendored packs: `icons.js`, `openmoji.js`, `toon.js`, `open-peeps.js`, `shapes.js`, `gsap.min.js` + `gsap-motion.js`), the chosen style from `../../vendor/styles/<style>.js`, and `<name>-scene.js`.
2. **`jobs/<name>/<name>-scene.js`**
   - Mount using `GIF_LOOP.mount("c", draw, { width, height, duration, fps, transparent })`.
   - **Seamless Loop Rule (Critical!):** Every single motion, rotation, opacity wave, scroll, and particle MUST use periodic math from `GIF_LOOP` (`phase`, `osc`, `osc01`, `pingPong`, `pulse`, `orbit`, `scroll`, `loopParticles`) with **integer cycle counts** so `t = 0` and `t = duration` produce the exact same frame with zero jump!
   - **Responsive Layout:** Compute sizes relative to `S = Math.min(W, H)` and `cx = W / 2, cy = H / 2` so changing `?w=&h=` in the previewer never breaks framing.
   - **Transparency Support:** Guard background fills with `if (!cfg.transparent) { ... }` so the user can toggle transparent mode live in `preview.html` or pass `--transparent` to `render-gif.js`.
   - **Deterministic:** Never call `Math.random()`; use `GIF_LOOP.rng(seed)` or `H.rng(seed)`.

---

## Step 4: Verify, Preview with Scrubber & Deliver Render Command
1. Run a quick Chromium smoke check verifying **0 JS/console errors** and visually inspect frames at `t = 0`, `t = duration * 0.5`, and `t = duration - 1/fps` (confirming clean seam continuity!).
2. Give the user the interactive **Scrubber Preview URL**:
   - `http://localhost:8000/preview.html?job=<name>`
3. Give the exact **Render Command** (once they approve in the scrubber):
   ```bash
   # Crisp 2-pass palette GIF (multi-worker)
   node render-gif.js jobs/<name>/<name>.html --workers=4

   # Transparent sticker or WebP export
   node render-gif.js jobs/<name>/<name>.html --transparent --format=webp --workers=4
   ```
   Do **not** render the final large file until the user approves (unless they explicitly asked to render right away).
