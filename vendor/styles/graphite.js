// styles/graphite.js — Reusable Sketchbook Graphite style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.GRAPHITE

window.GRAPHITE = (function () {
  const PALETTE = {
    paper: '#f4efe4',
    paperEdge: '#e6decb',
    ink: '38,38,44',
    inkHex: '#26262c',
    soft: '95,92,88',
    red: '#a8383b',
    blue: '#2c5b84',
    green: '#3f704d',
  };

  let _paperCache = new Map();

  function makePaper(W, H_, seed = 23) {
    const key = `${W}x${H_}|${seed}`;
    if (_paperCache.has(key)) return _paperCache.get(key);

    const cv = H.layer(W, H_);
    const ctx = cv.getContext('2d');
    H.paper(ctx, W, H_, PALETTE.paper, seed, 0.055);

    // Subtle spiral sketchbook binding holes on the left edge
    const holeCount = Math.floor(H_ / 54);
    ctx.save();
    for (let i = 1; i < holeCount; i++) {
      const y = i * 54;
      ctx.fillStyle = 'rgba(60,55,48,0.22)';
      ctx.beginPath();
      ctx.arc(28, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110,105,98,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(16, y, 14, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    }
    // Faint vertical margin rule
    ctx.strokeStyle = 'rgba(168,56,59,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(68, 0);
    ctx.lineTo(68, H_);
    ctx.stroke();
    ctx.restore();

    if (_paperCache.size > 6) _paperCache.clear();
    _paperCache.set(key, cv);
    return cv;
  }

  function seg(pts, step = 4) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let j = 0; j < n; j++) {
        out.push([x0 + ((x1 - x0) * j) / n, y0 + ((y1 - y0) * j) / n]);
      }
    }
    if (pts.length) out.push(pts[pts.length - 1]);
    return out;
  }

  function normals(P) {
    return P.map((p, i) => {
      const a = P[Math.max(0, i - 1)];
      const b = P[Math.min(P.length - 1, i + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const d = Math.hypot(dx, dy) || 1;
      return [-dy / d, dx / d];
    });
  }

  function wob(pts, seed = 1, amp = 1.2, freq = 0.01) {
    const nz = H.makeNoise(seed);
    const N = normals(pts);
    let L = 0;
    return pts.map((p, i) => {
      if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const o =
        nz.n2(L * freq + seed * 1.37, seed * 0.71) * amp +
        nz.n2(L * freq * 7 + seed, seed + 3.3) * amp * 0.2;
      return [p[0] + N[i][0] * o, p[1] + N[i][1] * o];
    });
  }

  function ell(cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, grow = 0) {
    const n = Math.max(12, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 3));
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = a0 + (a1 - a0) * u;
      const g = 1 + grow * u;
      out.push([cx + Math.cos(a) * rx * g, cy + Math.sin(a) * ry * g]);
    }
    return out;
  }

  function bez(p0, p1, p2, p3, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const m = 1 - t;
      out.push([
        m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
        m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
    return out;
  }

  function pencil(ctx, pts, { width = 2.4, alpha = 0.85, prog = 1, seed = 1, color = PALETTE.ink, taperIn = 0.15, taperOut = 0.25 } = {}) {
    if (prog <= 0 || pts.length < 2) return;
    const nz = H.makeNoise(seed);
    const n = prog < 1 ? Math.max(2, Math.ceil(pts.length * H.clamp(prog))) : pts.length;
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    for (let i = 0; i < n - 1; i += 2) {
      const u = i / Math.max(1, n - 1);
      let p = Math.min(1, u / taperIn, (1 - u) / taperOut);
      p = 0.25 + 0.75 * Math.sqrt(Math.max(0, p));
      const fl = 0.8 + 0.4 * (0.5 + 0.5 * nz.n2(i * 0.07, seed * 0.13));
      ctx.strokeStyle = `rgba(${color},${Math.min(1, alpha * p * fl)})`;
      ctx.lineWidth = width * (0.55 + 0.45 * p);
      ctx.beginPath();
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      if (pts[i + 2]) ctx.lineTo(pts[i + 2][0], pts[i + 2][1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  function hatch(ctx, x, y, w, h, { spacing = 9, angle = -0.6, alpha = 0.25, prog = 1, seed = 7 } = {}) {
    if (prog <= 0) return;
    const r = H.rng(seed);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const diag = Math.hypot(w, h);
    const count = Math.floor((diag * 2) / spacing);
    const limit = Math.ceil(count * H.clamp(prog));
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = `rgba(${PALETTE.ink},${alpha})`;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < limit; i++) {
      const yy = -diag + i * spacing + (r() - 0.5) * 2;
      ctx.beginPath();
      ctx.moveTo(-diag, yy);
      ctx.lineTo(diag, yy + (r() - 0.5) * 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function smudge(ctx, x, y, rx, ry, alpha = 0.14) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, Math.min(rx, ry) * 0.1, x, y, Math.max(rx, ry));
    g.addColorStop(0, `rgba(${PALETTE.ink},${alpha})`);
    g.addColorStop(1, `rgba(${PALETTE.ink},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function gText(ctx, str, x, y, size, color = PALETTE.inkHex, { align = 'center', reveal = 1, weight = '700', family = '"Noto Serif Sinhala", "Caveat", serif', rot = 0 } = {}) {
    if (reveal <= 0 || !str) return;
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.globalAlpha *= H.clamp(reveal);
    ctx.fillStyle = color;
    ctx.fillText(str, 0, 0);
    ctx.restore();
  }

  return { PALETTE, makePaper, seg, wob, ell, bez, pencil, hatch, smudge, gText };
})();

