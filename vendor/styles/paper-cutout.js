// styles/paper-cutout.js — Style #23: Handcrafted Editorial Paper Cut-Out Infographic Engine
// Restrained construction-paper palette (#F3EBDD cream, #243139 charcoal, #C56B50 terracotta,
// #E8B65C mustard, #8A9B7C sage, #7C9DA5 dusty blue, #FFF8EB pale cardstock),
// subtly imperfect hand-cut edges, exposed paper rims, directional warm layered shadows & diagrams.
// Exposes: window.PAPER_CUTOUT

window.PAPER_CUTOUT = (function () {
  const PALETTE = {
    cream: "#F3EBDD",
    charcoal: "#243139",
    terracotta: "#C56B50",
    mustard: "#E8B65C",
    sage: "#8A9B7C",
    dustyBlue: "#7C9DA5",
    cardstock: "#FFF8EB",
    mutedText: "#4B5A63",
    shadow: "rgba(36, 49, 57, 0.20)",
  };

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);

  const bgCache = new Map();
  const fiberCache = new Map();

  function getFiberPattern(ctx, seed = 41) {
    if (fiberCache.has(seed)) return fiberCache.get(seed);
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 160;
    const g = c.getContext("2d");
    const r = rng(seed);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(36,49,57,0.035)" : "rgba(255,248,235,0.075)";
      g.fillRect(r() * 160, r() * 160, 1 + r() * 2, 1 + r() * 1.5);
    }
    for (let i = 0; i < 24; i++) {
      const x = r() * 160, y = r() * 160, a = r() * Math.PI * 2, l = 4 + r() * 10;
      g.strokeStyle = "rgba(36,49,57,0.045)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    const pat = ctx.createPattern(c, "repeat");
    fiberCache.set(seed, pat);
    return pat;
  }

  function makeBg(W, H_, seed = 31) {
    const key = `${W}x${H_}x${seed}`;
    if (bgCache.has(key)) return bgCache.get(key);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H_;
    const g = c.getContext("2d");
    const r = rng(seed);
    g.fillStyle = PALETTE.cream;
    g.fillRect(0, 0, W, H_);

    // Gentle directional warm light wash (top-left light source)
    const gr = g.createLinearGradient(0, 0, W, H_);
    gr.addColorStop(0, "rgba(255,248,235,0.36)");
    gr.addColorStop(0.55, "rgba(243,235,221,0.0)");
    gr.addColorStop(1, "rgba(36,49,57,0.05)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H_);

    // Fine matte construction-paper texture
    const n = Math.floor((W * H_) / 480);
    for (let i = 0; i < n; i++) {
      g.fillStyle = r() > 0.45 ? "rgba(36,49,57,0.032)" : "rgba(255,248,235,0.28)";
      g.fillRect(r() * W, r() * H_, 1 + r() * 1.8, 1 + r() * 1.5);
    }
    bgCache.set(key, c);
    return c;
  }

  function drawPaperBg(ctx, W, H_, seed = 31) {
    ctx.drawImage(makeBg(W, H_, seed), 0, 0, W, H_);
  }

  // Hand-cut polygon with subtle scissor jitter, warm directional shadow, paper fiber & exposed top-left rim
  function cutPoly(ctx, pts, fill = PALETTE.cardstock, opts = {}) {
    if (!pts || pts.length < 3) return;
    const depth = opts.depth ?? 2; // 1..4 physical layer height
    const jitter = opts.jitter ?? 1.4;
    const r = rng(opts.seed ?? 13);

    const cut = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      cut.push([a[0] + (r() - 0.5) * jitter, a[1] + (r() - 0.5) * jitter]);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d > 52) {
        const n = Math.min(6, Math.floor(d / 44));
        for (let k = 1; k < n; k++) {
          const u = k / n;
          cut.push([lerp(a[0], b[0], u) + (r() - 0.5) * jitter, lerp(a[1], b[1], u) + (r() - 0.5) * jitter]);
        }
      }
    }

    const trace = (dx = 0, dy = 0) => {
      ctx.beginPath();
      cut.forEach(([px, py], i) => (i ? ctx.lineTo(px + dx, py + dy) : ctx.moveTo(px + dx, py + dy)));
      ctx.closePath();
    };

    ctx.save();
    // 1. Directional soft warm paper shadow (bottom-right)
    if (depth > 0) {
      ctx.save();
      ctx.shadowColor = opts.shadow || PALETTE.shadow;
      ctx.shadowBlur = 4 + depth * 5;
      ctx.shadowOffsetX = 2 + depth * 2.8;
      ctx.shadowOffsetY = 3 + depth * 3.6;
      trace();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    }

    // 2. Main matte paper fill + fine fiber overlay
    trace();
    ctx.fillStyle = fill;
    ctx.fill();

    ctx.save();
    trace();
    ctx.clip();
    const pat = getFiberPattern(ctx, (opts.seed ?? 13) % 7);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fill();
    }
    // Thin exposed pale paper edge on top-left lit rim
    trace(1.6, 1.6);
    ctx.strokeStyle = "rgba(255, 248, 235, 0.55)";
    ctx.lineWidth = 2.0;
    ctx.stroke();
    // Subtle dark edge thickness along bottom-right
    trace(-1.2, -1.2);
    ctx.strokeStyle = "rgba(36, 49, 57, 0.14)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // Editorial cut-paper card with optional lift/slide entrance (`prog: 0..1`) & fold crease
  function cutCard(ctx, x, y, w, h, fill = PALETTE.cardstock, opts = {}) {
    const p = easeOut(opts.prog ?? 1);
    if (p <= 0.01) return;
    const liftY = (1 - p) * (opts.slideY ?? 28);
    const rot = (opts.rot ?? 0) + (1 - p) * (opts.tiltIn ?? 0.03);
    const cx = x + w / 2, cy = y + h / 2 + liftY;
    ctx.save();
    ctx.globalAlpha = clamp(p * 1.4);
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const hw = w / 2, hh = h / 2;
    const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    cutPoly(ctx, pts, fill, { depth: (opts.depth ?? 2) * (0.4 + 0.6 * p), jitter: opts.jitter ?? 1.2, seed: opts.seed ?? 19 });

    // Optional top accent strip or center paper fold crease
    if (opts.tabColor) {
      cutPoly(ctx, [[-hw + 14, -hh - 10], [-hw + Math.min(w * 0.45, 160), -hh - 10], [-hw + Math.min(w * 0.45, 160) + 10, -hh + 8], [-hw + 14, -hh + 8]], opts.tabColor, { depth: 1, jitter: 0.8, seed: (opts.seed ?? 19) + 3 });
    }
    if (opts.fold) {
      ctx.strokeStyle = "rgba(36, 49, 57, 0.10)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -hh + 6);
      ctx.lineTo(0, hh - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Notched cut-paper ribbon banner
  function cutBanner(ctx, x, y, w, h, text, opts = {}) {
    const p = easeOut(opts.prog ?? 1);
    if (p <= 0.01) return;
    const fill = opts.fill || PALETTE.terracotta;
    const textCol = opts.color || PALETTE.cardstock;
    const notch = Math.min(22, h * 0.38);
    ctx.save();
    ctx.globalAlpha = clamp(p * 1.4);
    ctx.translate(x, y + (1 - p) * 18);
    const hw = (w * (0.75 + 0.25 * p)) / 2;
    const hh = h / 2;
    const pts = [
      [-hw, -hh], [hw, -hh], [hw - notch, 0], [hw, hh],
      [-hw, hh], [-hw + notch, 0],
    ];
    cutPoly(ctx, pts, fill, { depth: opts.depth ?? 2.5, jitter: 1.0, seed: opts.seed ?? 23 });
    if (text) {
      pText(ctx, text, 0, 1, opts.fontSize ?? Math.round(h * 0.44), textCol, { weight: 800 });
    }
    ctx.restore();
  }

  // Unfolding cut-paper process connector strip
  function cutConnector(ctx, pts, color = PALETTE.dustyBlue, prog = 1, opts = {}) {
    const p = clamp(prog);
    if (p <= 0.01 || !pts || pts.length < 2) return;
    const thick = opts.width ?? 10;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) {
      lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const target = lens[lens.length - 1] * p;
    const cur = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (lens[i] <= target) {
        cur.push(pts[i]);
      } else {
        const f = (target - lens[i - 1]) / Math.max(1e-4, lens[i] - lens[i - 1]);
        cur.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]);
        break;
      }
    }
    ctx.save();
    ctx.shadowColor = PALETTE.shadow;
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    ctx.strokeStyle = color;
    ctx.lineWidth = thick;
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";
    ctx.beginPath();
    cur.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.stroke();
    ctx.restore();
  }

  // Layered paper-cut bar chart rising cleanly out of a paper baseline slit
  function cutChart(ctx, x, y, w, h, bars, prog = 1, opts = {}) {
    const p = easeOut(prog);
    if (!bars || !bars.length) return;
    const paletteCycle = [PALETTE.terracotta, PALETTE.mustard, PALETTE.sage, PALETTE.dustyBlue];
    const maxVal = Math.max(...bars.map((b) => b.value), 1);
    const gap = Math.min(26, w * 0.06);
    const bw = (w - gap * (bars.length + 1)) / bars.length;

    ctx.save();
    // Paper slit baseline
    ctx.strokeStyle = PALETTE.charcoal;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();

    bars.forEach((b, i) => {
      const bp = easeOut(clamp((p - i * 0.1) / 0.7));
      const bh = Math.max(4, (b.value / maxVal) * (h - 42) * bp);
      const bx = x + gap + i * (bw + gap);
      const by = y + h - bh;
      const col = b.color || paletteCycle[i % paletteCycle.length];
      cutPoly(ctx, [[bx, by], [bx + bw, by], [bx + bw, y + h], [bx, y + h]], col, { depth: 2, jitter: 1.0, seed: 50 + i * 7 });
      if (bp > 0.4 && b.label) {
        pText(ctx, b.label, bx + bw / 2, y + h + 26, opts.labelSize ?? 22, PALETTE.charcoal, { weight: 700 });
      }
      if (bp > 0.7 && b.display) {
        pText(ctx, b.display, bx + bw / 2, by - 20, opts.valSize ?? 24, col, { weight: 800 });
      }
    });
    ctx.restore();
  }

  // Editorial typography integrated into paper composition
  function pText(ctx, text, x, y, size = 38, color = PALETTE.charcoal, opts = {}) {
    const reveal = clamp(opts.reveal ?? 1);
    if (reveal <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = easeOut(reveal);
    ctx.fillStyle = color;
    ctx.font = `${opts.weight || 800} ${size}px "Inter", "Noto Sans Sinhala", sans-serif`;
    ctx.textAlign = opts.align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + (1 - easeOut(reveal)) * 10);
    ctx.restore();
  }

  return {
    PALETTE,
    drawPaperBg,
    cutPoly,
    cutCard,
    cutBanner,
    cutConnector,
    cutChart,
    pText,
  };
})();

