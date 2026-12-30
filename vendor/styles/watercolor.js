// ===== WATERCOLOR STYLE ENGINE (styles/watercolor.js) =====
// Deterministic seeded helpers, paper grain, soft washes, and hand-drawn ink strokes.

const Watercolor = (() => {
  // Deterministic PRNG (Mulberry32) so frames never flicker across renders
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Palette tuned for warm, high-contrast explainer slides
  const PALETTE = {
    paper:   '#FBF6EC',
    ink:     '#2A2D43',
    inkSoft: '#4B506B',
    blue:    '#6E98C8',
    teal:    '#68B0AB',
    coral:   '#E58B7B',
    amber:   '#E6B86A',
    sage:    '#93B78A',
    plum:    '#9C7FA8',
    washBg:  '#EFE6D5',
  };

  // Convert hex color to rgba()
  function rgba(hex, alpha = 1) {
    const h = hex.replace('#', '');
    const n = parseInt(h, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  // Subtle offscreen paper texture (cache once per canvas size)
  let _paperCanvas = null;
  function drawPaper(ctx, w, h, seed = 42) {
    if (!_paperCanvas || _paperCanvas.width !== w || _paperCanvas.height !== h) {
      _paperCanvas = document.createElement('canvas');
      _paperCanvas.width = w;
      _paperCanvas.height = h;
      const pctx = _paperCanvas.getContext('2d');
      pctx.fillStyle = PALETTE.paper;
      pctx.fillRect(0, 0, w, h);

      const rand = mulberry32(seed);
      // Fine paper grain speckles
      for (let i = 0; i < Math.floor((w * h) / 220); i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 0.5 + rand() * 1.4;
        const dark = rand() > 0.5;
        pctx.fillStyle = dark ? 'rgba(90,75,55,0.035)' : 'rgba(255,255,255,0.06)';
        pctx.beginPath();
        pctx.arc(x, y, r, 0, Math.PI * 2);
        pctx.fill();
      }
      // Faint watercolor edge vignette
      const grad = pctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
      grad.addColorStop(0, 'rgba(235,222,200,0)');
      grad.addColorStop(1, 'rgba(180,158,128,0.16)');
      pctx.fillStyle = grad;
      pctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(_paperCanvas, 0, 0);
  }

  // Build a wobbly closed polygon from base points
  function wobblePoints(pts, jitter = 3.2, seed = 1) {
    const rand = mulberry32(seed);
    return pts.map(([x, y]) => [
      x + (rand() - 0.5) * 2 * jitter,
      y + (rand() - 0.5) * 2 * jitter,
    ]);
  }

  // Trace a smooth closed quadratic loop through points
  function traceSmoothClosed(ctx, pts) {
    if (!pts.length) return;
    ctx.beginPath();
    const len = pts.length;
    const mid0x = (pts[len - 1][0] + pts[0][0]) / 2;
    const mid0y = (pts[len - 1][1] + pts[0][1]) / 2;
    ctx.moveTo(mid0x, mid0y);
    for (let i = 0; i < len; i++) {
      const p = pts[i];
      const next = pts[(i + 1) % len];
      const mx = (p[0] + next[0]) / 2;
      const my = (p[1] + next[1]) / 2;
      ctx.quadraticCurveTo(p[0], p[1], mx, my);
    }
    ctx.closePath();
  }

  // Soft multi-layer watercolor wash inside any polygon
  function washPoly(ctx, pts, color, opts = {}) {
    const { alpha = 0.28, passes = 4, jitter = 4.5, seed = 10, edgeStroke = true } = opts;
    ctx.save();
    for (let i = 0; i < passes; i++) {
      const wPts = wobblePoints(pts, jitter, seed + i * 31);
      traceSmoothClosed(ctx, wPts);
      ctx.fillStyle = rgba(color, alpha / (passes * 0.65));
      ctx.fill();
      if (edgeStroke && i === passes - 1) {
        ctx.strokeStyle = rgba(color, alpha * 0.7);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Organic watercolor blob (great for backgrounds, clouds, highlights)
  function washBlob(ctx, cx, cy, rx, ry, color, opts = {}) {
    const { points = 12, jitter = 6, seed = 7, alpha = 0.24, passes = 4 } = opts;
    const base = [];
    for (let i = 0; i < points; i++) {
      const a = (Math.PI * 2 * i) / points;
      base.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    washPoly(ctx, base, color, { alpha, passes, jitter, seed, edgeStroke: true });
  }

  // Hand-drawn wobbly ink line between two points
  function inkLine(ctx, x1, y1, x2, y2, opts = {}) {
    const { color = PALETTE.ink, width = 2.4, jitter = 1.6, segments = 6, seed = 3, alpha = 0.9 } = opts;
    const rand = mulberry32(seed);
    ctx.save();
    ctx.strokeStyle = rgba(color, alpha);
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const x = x1 + (x2 - x1) * t + (rand() - 0.5) * jitter * 2;
      const y = y1 + (y2 - y1) * t + (rand() - 0.5) * jitter * 2;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  // Hand-drawn ink rectangle with soft watercolor fill
  function washRect(ctx, x, y, w, h, color, opts = {}) {
    const { seed = 11, jitter = 2.5, alpha = 0.26, stroke = true, strokeColor = PALETTE.ink } = opts;
    const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    washPoly(ctx, pts, color, { seed, jitter, alpha, passes: 3, edgeStroke: false });
    if (stroke) {
      inkLine(ctx, x, y, x + w, y, { color: strokeColor, seed: seed + 1, jitter: 1.3 });
      inkLine(ctx, x + w, y, x + w, y + h, { color: strokeColor, seed: seed + 2, jitter: 1.3 });
      inkLine(ctx, x + w, y + h, x, y + h, { color: strokeColor, seed: seed + 3, jitter: 1.3 });
      inkLine(ctx, x, y + h, x, y, { color: strokeColor, seed: seed + 4, jitter: 1.3 });
    }
  }

  // Hand-drawn ink circle with watercolor wash (e.g. modular clock face)
  function washCircle(ctx, cx, cy, r, color, opts = {}) {
    const { seed = 21, alpha = 0.24, stroke = true, strokeColor = PALETTE.ink, lineWidth = 2.4 } = opts;
    washBlob(ctx, cx, cy, r, r, color, { points: 16, jitter: r * 0.04, seed, alpha, passes: 3 });
    if (stroke) {
      const rand = mulberry32(seed + 99);
      ctx.save();
      ctx.strokeStyle = rgba(strokeColor, 0.9);
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const a = (Math.PI * 2 * i) / 36;
        const dr = (rand() - 0.5) * 2.2;
        const px = cx + Math.cos(a) * (r + dr);
        const py = cy + Math.sin(a) * (r + dr);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Clean subtitle / callout label matching the watercolor aesthetic
  function label(ctx, text, x, y, opts = {}) {
    const { size = 26, color = PALETTE.ink, align = 'center', weight = 600, font = 'Georgia, serif' } = opts;
    ctx.save();
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  return {
    PALETTE,
    mulberry32,
    rgba,
    drawPaper,
    washPoly,
    washBlob,
    washRect,
    washCircle,
    inkLine,
    label,
  };
})();