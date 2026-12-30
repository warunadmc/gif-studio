# GIF Studio

**Offline-first, deterministic HTML5 Canvas → GIF & Animated WebP Studio.**

Build seamlessly looping animated GIFs, transparent WhatsApp/Telegram animated stickers, UI micro-explainers, and social diagrams using simple JavaScript scenes, **24 built-in visual styles**, an interactive browser **scrubber preview**, and a multi-worker **headless Chromium + 2-pass FFmpeg palette** renderer.

---

## Key Features

- **Simple Idea + Dimensions → Seamless Loop:** Author pure `draw(ctx, W, H, t, cfg)` animations using `gif-loop.js` periodic helpers (`phase`, `osc`, `pingPong`, `orbit`, `scroll`, `loopParticles`) so loops wrap cleanly with zero stutter.
- **Interactive Scrubber Preview (`preview.html`):** Infinite loop playback, timeline scrubber, frame-by-frame stepping (`←` / `→`, `Space`), live dimension presets, **transparent checkerboard** toggle, clip start/end trimming, worker count selector, and a one-click **Copy Render Command** bar.
- **Crisp 2-Pass FFmpeg Palette Engine (`render-gif.js`):** Captures lossless PNG frames → builds an optimal per-GIF 256-color palette (`palettegen`) → encodes with Lanczos scaling & configurable dithering (`paletteuse`) for sharp edges and compact file sizes.
- **Transparent Stickers & Animated WebP:** Pass `--transparent` and/or `--format=webp` (`libwebp_anim`) for crisp alpha-channel stickers and lightweight web animations.
- **Parallel Multi-Worker Capture (`--workers=N`):** Spawns up to 8 headless Chromium workers with dynamic work-stealing for fast rendering.
- **24 Built-in Procedural Visual Styles (`vendor/styles/`):** Ready offline — from Kurzgesagt-style `flat-vector` and `paper-cutout` to `watercolor`, `graphite`, `cartoon-3d`, `stickman-ink`, `ricks-clips`, `win95`, and more.
- **AI Agent Workflow Included (`skill/SKILL.md`):** Drop in an idea + dimensions to generate a ready-to-scrub GIF job automatically.

---

## Quick Start

> **Prerequisites:** Node.js `18+`, `ffmpeg` (with `libwebp`), and Chromium / Google Chrome. See [INSTALL.md](./INSTALL.md) for OS-specific setup.

```bash
git clone <your-repo-url> gif-studio
cd gif-studio
npm install
```

### 1. Preview & Scrub the Starter Demo
Start a local static server:
```bash
npm run preview
# or: npx serve . -l 8000
```
Open in your browser:
```text
http://localhost:8000/preview.html?job=demo-pulse
```

### 2. Render to `.gif` or Animated `.webp`
```bash
# Default 600x600 2-pass palette GIF (uses 4 parallel workers)
npm run demo

# Transparent 512x512 animated WebP sticker
npm run demo:sticker

# Custom dimensions, FPS, color count, and workers
node render-gif.js jobs/demo-pulse/demo-pulse.html output/custom.gif --size=480x480 --fps=15 --colors=128 --workers=4

# Optional: clip a time slice from any compatible HTML animation (exposing window.seek(t))
node render-gif.js path/to/scene.html output/clip.gif --start=10 --end=14 --preset=teaser --workers=4
```

---

## Built-in Size Presets (`--preset=`)

| Preset | Dimensions | Default FPS | Transparent | Best For |
| :--- | :--- | :---: | :---: | :--- |
| `square` | `600×600` | `20` | No | Social posts, Slack, Discord |
| `sticker` | `512×512` | `20` | **Yes** | WhatsApp / Telegram stickers, transparent overlays |
| `wide` | `800×450` | `16` | No | Blogs, GitHub READMEs, Community posts |
| `teaser` | `720×405` | `15` | No | Short preview clips |
| `portrait` | `540×960` | `15` | No | Mobile / Stories / Shorts loops |

---

## CLI Reference (`render-gif.js`)

```bash
node render-gif.js <scene.html> [output.gif|output.webp] [options]
```

| Flag | Description | Default |
| :--- | :--- | :--- |
| `--preset=<name>` | Use built-in size/FPS preset (`square`, `sticker`, `wide`, `teaser`, `portrait`) | Scene default |
| `--size=WxH` | Override output width & height (e.g. `--size=512x512`) | Scene canvas size |
| `--fps=N` | Output frames per second (`1..60`) | Scene FPS or `18` |
| `--start=S` | Clip start time in seconds | `0` |
| `--end=E` | Clip end time in seconds | `window.DURATION` |
| `--dur=D` | Clip duration in seconds (overrides `--end`) | — |
| `--transparent` | Preserve alpha transparency (`omitBackground` + alpha palette) | Scene default |
| `--opaque` | Force solid background even if scene defaults to transparent | — |
| `--format=gif\|webp` | Output format (auto-detected from output extension) | `gif` |
| `--colors=N` | Max GIF palette colors (`16..256`) | `256` |
| `--dither=<algo>` | `sierra2_4a`, `bayer`, `floyd_steinberg`, or `none` | `sierra2_4a` |
| `--loop=N` | `0` = infinite loop, `1` = play once | `0` |
| `--quality=N` | Animated WebP quality (`10..100`) | `85` |
| `--workers=N` | Parallel Chromium capture workers (`1..8`) | `1` |
| `--subs=on\|off` | Subtitle flag forwarded when clipping subtitle-enabled HTML scenes | — |

---

## Included Visual Styles (`vendor/styles/`)

All 24 procedural styles are bundled offline inside `vendor/styles/`:

`ballpoint` · `cartoon-3d` · `chalkboard` · `e-ink` · `editorial-chart` · `flat-vector` · `gouache` · `graphite` · `isometric` · `isotype` · `letterpress` · `napkin` · `origami` · `paper-cutout` · `papercraft` · `patent` · `ricks-clips` · `stickman-ink` · `sticky-note` · `swiss` · `transit-map` · `watercolor` · `whiteboard` · `win95`

---

## Authoring a New Seamless GIF (`GIF_LOOP` API)

Create a folder `jobs/<name>/` containing `<name>.html` and `<name>-scene.js`:

```js
(function () {
  const L = window.GIF_LOOP;
  const DUR = 3.0;

  function draw(ctx, W, H, t, cfg) {
    const u = L.phase(t, DUR);           // 0..1 seamless wrap
    const sway = L.osc(t, DUR, 1);       // -1..1 exact periodic sine
    const bounce = L.pingPong(t, DUR);   // 0..1..0 boomerang
    const orb = L.orbit(t, DUR, 120, 60);// { x, y, angle }

    if (!cfg.transparent) {
      ctx.fillStyle = "#0b1433";
      ctx.fillRect(0, 0, W, H);
    }
    // Render your scene using W, H, u, sway, bounce, orb...
  }

  L.mount("c", draw, {
    width: 600,
    height: 600,
    duration: DUR,
    fps: 20,
    transparent: false,
  });
})();
```

See [`jobs/demo-pulse/`](./jobs/demo-pulse/) for a complete working example.

---

## Project Structure

```text
gif-studio/
├── render-gif.js            # Multi-worker headless Chromium -> FFmpeg GIF/WebP CLI
├── gif-loop.js              # Seamless looping math & canvas mount helper
├── preview.html             # Interactive browser scrubber & command builder
├── jobs/                    # Your GIF scenes (each in jobs/<name>/)
│   └── demo-pulse/          # Starter flat-vector looping demo
├── output/                  # Rendered .gif / .webp exports (gitignored)
├── vendor/                  # Offline bundled styles (24) & drawing/motion helpers
│   ├── styles/
│   └── template/
├── skill/SKILL.md           # 4-step AI agent workflow for generating new GIFs
├── INSTALL.md               # Platform setup & troubleshooting guide
├── CONTRIBUTING.md          # Contribution guidelines
├── THIRD_PARTY_LICENSES.md  # Full third-party license & attribution ledger
└── LICENSE                  # MIT License (GIF Studio core)
```

---

## Acknowledgments & Credits

- **Initial Visual Style Inspiration:** Most of the initial visual style concepts in `vendor/styles/` were inspired by the **[Futurepedia AI Style Atlas](https://www.futurepedia.io/resources/ai-style-atlas/view)**.
- **Open-Source & Third-Party Libraries:** Built with [Puppeteer Core](https://pptr.dev/), [FFmpeg](https://ffmpeg.org/), [Three.js](https://threejs.org/), [Rough.js](https://roughjs.com/), [Lucide Icons](https://lucide.dev/), [Open Peeps](https://www.openpeeps.com/), [OpenMoji](https://openmoji.org/), [meshoptimizer](https://github.com/zeux/meshoptimizer), [iart.ai Motion Skills](https://github.com/iart-ai/motion-skills), [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) loader support, `claude-animated-shorts` / `cartoon-short-kit`, and [GSAP](https://gsap.com/).

See [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md) for the complete license breakdown and compliance notes.

---

## License

GIF Studio's original code is released under the **MIT License** — see [LICENSE](./LICENSE). Vendored components under `vendor/` remain under their respective licenses — see [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md).
