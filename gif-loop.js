// gif-studio/gif-loop.js — Seamless Looping & Canvas Toolkit for Standalone GIFs
// Zero external dependencies; works standalone or alongside template/harness.js.
// Exposes: window.GIF_LOOP

window.GIF_LOOP = (function () {
  const TAU = Math.PI * 2;

  /** Normalized seamless loop phase in [0, 1). */
  function phase(t, dur) {
    const d = Math.max(1e-6, Number(dur) || 1);
    return (((t % d) + d) % d) / d;
  }

  /** Loop angle in radians [0, 2*PI*cycles). */
  function rad(t, dur, cycles = 1) {
    return phase(t, dur) * TAU * cycles;
  }

  /** Seamless sinusoidal oscillation in [-1, 1]. Integer cycles guarantee a perfect seam. */
  function osc(t, dur, cycles = 1, phaseOffset = 0) {
    return Math.sin(rad(t, dur, Math.round(cycles) || 1) + phaseOffset);
  }

  /** Seamless sinusoidal oscillation in [0, 1]. */
  function osc01(t, dur, cycles = 1, phaseOffset = 0) {
    return 0.5 + 0.5 * osc(t, dur, cycles, phaseOffset);
  }

  /** Smooth 0 -> 1 -> 0 boomerang curve across one full loop. */
  function pingPong(t, dur, cycles = 1) {
    return 0.5 - 0.5 * Math.cos(rad(t, dur, Math.round(cycles) || 1));
  }

  /** Periodic Gaussian-like pulse centered at `center` (0..1) that wraps cleanly across 0/1 seam. */
  function pulse(t, dur, center = 0.5, width = 0.18) {
    const u = phase(t, dur);
    let dist = Math.abs(u - center);
    if (dist > 0.5) dist = 1 - dist;
    const x = dist / Math.max(1e-4, width);
    return Math.exp(-x * x * 2.5);
  }

  /** Seamless orbital coordinates around (0, 0). */
  function orbit(t, dur, rx, ry = rx, cycles = 1, phaseOffset = 0) {
    const a = rad(t, dur, Math.round(cycles) || 1) + phaseOffset;
    return { x: Math.cos(a) * rx, y: Math.sin(a) * ry, angle: a };
  }

  /** Seamless conveyor/wave scroll offset in [0, span). */
  function scroll(t, dur, span, cycles = 1) {
    const u = (phase(t, dur) * (Math.round(cycles) || 1)) % 1;
    return u * span;
  }

  /** Deterministic PRNG (Mulberry32) so standalone GIFs never rely on Math.random. */
  function rng(seed = 1) {
    let a = (seed >>> 0) || 1;
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.range = (lo, hi) => lo + (hi - lo) * next();
    next.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * next());
    next.pick = (arr) => arr[Math.floor(next() * arr.length)];
    return next;
  }

  /**
   * Generate deterministic seamlessly looping particles (rising bubbles, snow, sparks).
   * Every particle travels an integer multiple of `H` per loop so t=0 and t=dur match identically.
   */
  function loopParticles(seed, count, t, dur, W, H_, opts = {}) {
    const r = rng(seed);
    const dir = opts.dir || "up"; // "up" | "down" | "right" | "left"
    const minR = opts.minR ?? 2.5;
    const maxR = opts.maxR ?? 7.5;
    const swayAmp = opts.sway ?? 14;
    const u = phase(t, dur);
    const out = [];
    for (let i = 0; i < count; i++) {
      const baseX = r.range(0, W);
      const baseY = r.range(0, H_);
      const radPx = r.range(minR, maxR);
      const speedCycles = r.int(1, 2); // integer wrap -> seamless!
      const swayCycles = r.int(1, 2);
      const ph = r.range(0, TAU);
      let x = baseX;
      let y = baseY;
      if (dir === "up") {
        y = ((baseY - u * H_ * speedCycles) % H_ + H_) % H_;
        x = baseX + Math.sin(u * TAU * swayCycles + ph) * swayAmp;
      } else if (dir === "down") {
        y = (baseY + u * H_ * speedCycles) % H_;
        x = baseX + Math.sin(u * TAU * swayCycles + ph) * swayAmp;
      } else if (dir === "right") {
        x = (baseX + u * W * speedCycles) % W;
        y = baseY + Math.sin(u * TAU * swayCycles + ph) * swayAmp;
      } else {
        x = ((baseX - u * W * speedCycles) % W + W) % W;
        y = baseY + Math.sin(u * TAU * swayCycles + ph) * swayAmp;
      }
      const alpha = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(u * TAU * swayCycles + ph));
      out.push({ x, y, r: radPx, alpha, index: i });
    }
    return out;
  }

  /** Parse URL overrides (?w=&h=&transparent=1&fps=) merged with scene defaults. */
  function getConfig(defaults = {}) {
    const params = typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
    const wParam = Number(params.get("w"));
    const hParam = Number(params.get("h"));
    const fpsParam = Number(params.get("fps"));
    const trParam = params.get("transparent");

    const width = wParam > 0 ? Math.round(wParam) : (defaults.width || 600);
    const height = hParam > 0 ? Math.round(hParam) : (defaults.height || 600);
    const duration = Number(defaults.duration) || 3.0;
    const fps = fpsParam > 0 ? Math.round(fpsParam) : (defaults.fps || 20);
    const transparent = trParam !== null
      ? (trParam === "1" || trParam === "true")
      : Boolean(defaults.transparent);

    return { width, height, duration, fps, transparent };
  }

  /**
   * Wire a <canvas> element and draw(ctx, W, H, t, cfg) function to window.seek(t),
   * window.DURATION, and window.GIF_CONFIG.
   */
  function mount(canvasOrId, drawFn, defaults = {}) {
    const canvas = typeof canvasOrId === "string"
      ? document.getElementById(canvasOrId)
      : canvasOrId;
    const cfg = getConfig(defaults);
    canvas.width = cfg.width;
    canvas.height = cfg.height;

    if (cfg.transparent) {
      document.documentElement.style.background = "transparent";
      document.body.style.background = "transparent";
    }

    const ctx = canvas.getContext("2d");
    window.GIF_CONFIG = cfg;
    window.DURATION = cfg.duration;

    window.seek = function (t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawFn(ctx, canvas.width, canvas.height, Number(t) || 0, cfg);
    };

    window.seek(0);
    return cfg;
  }

  return {
    TAU,
    phase,
    rad,
    osc,
    osc01,
    pingPong,
    pulse,
    orbit,
    scroll,
    rng,
    loopParticles,
    getConfig,
    mount,
  };
})();

