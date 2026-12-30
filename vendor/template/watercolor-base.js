// Reusable Watercolor Wash drawing engine (extracted & generalized for any explainer topic)
window.WC = (function () {
  const PAPER = [251, 248, 240];
  const PALETTE = {
    INDIGO: [44, 52, 112],
    ALIZ: [190, 40, 60],
    SAP: [70, 130, 60],
    CERU: [60, 120, 190],
    SIENNA: [170, 90, 50],
    OCHRE: [222, 184, 118],
    PENCIL: 'rgba(70,68,72,0.45)',
  };

  const lerp = (a, b, u) => a + (b - a) * u;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ez = (u) => H.ease.inOut(cl(u));
  const win = (t, a, b) => cl((t - a) / (b - a));
  const P = (x, y, v = 1) => ({ x, y, v });

  function deform(pts, r, depth, amt) {
    let p = pts;
    for (let d = 0; d < depth; d++) {
      const out = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        out.push(a);
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const v = (a.v + b.v) * 0.5;
        const s = len * amt * v;
        out.push({ x: (a.x + b.x) / 2 + r.gauss() * s, y: (a.y + b.y) / 2 + r.gauss() * s, v: v * (0.7 + r() * 0.6) });
      }
      p = out;
    }
    return p;
  }

  function poly(c, pts) {
    c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
    c.closePath();
  }

  function circlePts(cx, cy, rx, ry, n, r, vv = 1, a0 = 0, a1 = Math.PI * 2) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push(P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, vv * (0.6 + r() * 0.8)));
    }
    return out;
  }

  function grid(W, H_, cell, r) {
    const gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H_ / cell) + 2, g = new Float32Array(gw * gh);
    for (let i = 0; i < g.length; i++) g[i] = r();
    return (x, y) => {
      const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
  }

  function rimPool(cv, pool = 2.2, blur = 4) {
    const w = cv.width, h = cv.height, c = cv.getContext('2d');
    const B = H.layer(w, h), b = B.getContext('2d');
    b.filter = `blur(${blur}px)`; b.drawImage(cv, 0, 0); b.filter = 'none';
    const A = c.getImageData(0, 0, w, h), d = A.data, e = b.getImageData(0, 0, w, h).data;
    for (let i = 3; i < d.length; i += 4) { const rim = d[i] - e[i]; if (rim > 0) d[i] = Math.min(255, d[i] + rim * pool); }
    c.putImageData(A, 0, 0);
    return cv;
  }

  function exWash(c, base, col, { layers = 26, alpha = 0.06, amt = 0.14, depth = 3, seed = 1, comp = 'source-over' } = {}) {
    const r = H.rng(seed);
    c.save(); c.globalCompositeOperation = comp; c.fillStyle = Array.isArray(col) ? H.rgba(col, 1) : col;
    for (let i = 0; i < layers; i++) { c.globalAlpha = alpha * (0.6 + r() * 0.8); poly(c, deform(base, r, depth, amt)); c.fill(); }
    c.restore();
  }

  const blob = (x, y, rx, ry, seed, n = 10, v = 1) => deform(circlePts(x, y, rx, ry, n, H.rng(seed), v), H.rng(seed + 1), 2, 0.25);

  function exBloom(c, x, y, r0, seed, a = 0.5) {
    exWash(c, blob(x, y, r0, r0 * 0.85, seed, 9, 1.4), '#000', { layers: 10, alpha: a / 5, amt: 0.35, depth: 2, seed: seed + 3, comp: 'destination-out' });
  }

  // Bake a cold-press paper sheet once (default 3400x720)
  function makePaper(W = 3400, H_ = 720, seed = 99) {
    const pw = H.layer(W, H_), px = pw.getContext('2d');
    const gr = H.rng(seed), fine = grid(W, H_, 2.2, gr), mid = grid(W, H_, 7, gr), big = grid(W, H_, 40, gr);
    const img = px.createImageData(W, H_), d = img.data;
    let prev = new Float32Array(W), cur = new Float32Array(W);
    for (let y = 0; y < H_; y++) {
      for (let x = 0; x < W; x++) cur[x] = fine(x, y) * 0.3 + mid(x, y) * 0.5 + big(x, y) * 0.2;
      for (let x = 0; x < W; x++) {
        const sh = 1 + ((x > 0 ? prev[x - 1] : prev[x]) - cur[x]) * 0.1 + (big(x, y) - 0.5) * 0.03, o = (y * W + x) * 4;
        d[o] = PAPER[0] * sh; d[o + 1] = PAPER[1] * sh; d[o + 2] = PAPER[2] * sh; d[o + 3] = 255;
      }
      const tmp = prev; prev = cur; cur = tmp;
    }
    px.putImageData(img, 0, 0);
    px.save(); px.globalCompositeOperation = 'multiply';
    const ev = px.createLinearGradient(0, 0, 0, H_);
    ev.addColorStop(0, 'rgba(232,214,182,0.55)'); ev.addColorStop(0.18, 'rgba(250,240,222,0.2)');
    ev.addColorStop(0.8, 'rgba(250,240,222,0.2)'); ev.addColorStop(1, 'rgba(228,208,172,0.6)');
    px.fillStyle = ev; px.fillRect(0, 0, W, H_); px.restore();
    return pw;
  }

  // Hand-lettered / brush text with pooled edges; cached per string.
  // Extra height (1.8x) ensures Sinhala pillam/vowel signs never clip.
  const textCache = new Map();
  function wcText(c, str, x, y, size, col, { align = 'left', reveal = 1, weight = '700', alpha = 1, family = '"Noto Serif Sinhala", "Caveat", serif' } = {}) {
    if (reveal <= 0 || !str) return;
    const key = `${str}|${size}|${col}|${weight}|${family}`;
    let cv = textCache.get(key);
    if (!cv) {
      const m = H.layer(4, 4).getContext('2d');
      m.font = `${weight} ${size}px ${family}`;
      const w = Math.ceil(m.measureText(str).width) + 40;
      const h = Math.ceil(size * 1.85);
      cv = H.layer(w, h);
      const tc = cv.getContext('2d');
      tc.font = `${weight} ${size}px ${family}`;
      tc.fillStyle = col;
      tc.textBaseline = 'alphabetic';
      tc.globalAlpha = 0.85; tc.fillText(str, 20, size * 1.25);
      tc.globalAlpha = 0.25; tc.fillText(str, 21.5, size * 1.25 + 1);
      rimPool(cv, 2.2, 2.2);
      cv.base = size * 1.25;
      if (textCache.size > 300) textCache.clear();
      textCache.set(key, cv);
    }
    const w = cv.width - 40, ox = align === 'center' ? -w / 2 : align === 'right' ? -w : 0;
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = alpha;
    const rw = Math.max(1, cv.width * cl(reveal));
    c.drawImage(cv, 0, 0, rw, cv.height, x + ox - 20, y - cv.base, rw, cv.height);
    c.restore();
  }

  function wcStroke(c, pts, w, col, prog = 1, { head = true, alpha = 0.75, taper = true } = {}) {
    if (prog <= 0) return;
    const L = [], R = [], n = pts.length;
    const N = Math.max(2, Math.ceil(n * cl(prog)));
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const u = i / (n - 1), ww = w * (taper ? 0.35 + 0.65 * Math.sin(Math.min(1, u * 1.15 + 0.1) * Math.PI * 0.95) : 0.8 + 0.2 * Math.sin(i * 0.7)) * 0.5;
      L.push([pts[i][0] - dy / l * ww, pts[i][1] + dx / l * ww]); R.push([pts[i][0] + dy / l * ww, pts[i][1] - dx / l * ww]);
    }
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = H.rgba(col, alpha); c.strokeStyle = H.rgba(col, 0.45); c.lineWidth = 1.2; c.lineJoin = 'round';
    c.beginPath(); L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fill(); c.stroke();
    if (head && prog >= 1) {
      const a = pts[n - 3] || pts[0], b = pts[n - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      c.lineCap = 'round'; c.strokeStyle = H.rgba(col, alpha); c.lineWidth = w * 0.55;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - Math.cos(ang + s * 0.5) * w * 2.6, b[1] - Math.sin(ang + s * 0.5) * w * 2.6); c.stroke(); }
    }
    c.restore();
  }

  function bez(p0, p1, p2, p3, n = 40) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = 1 - u;
      o.push([a * a * a * p0[0] + 3 * a * a * u * p1[0] + 3 * a * u * u * p2[0] + u * u * u * p3[0],
              a * a * a * p0[1] + 3 * a * a * u * p1[1] + 3 * a * u * u * p2[1] + u * u * u * p3[1]]);
    }
    return o;
  }

  function bloomIn(c, cv, x, y, p, w = cv.width, h = cv.height) {
    if (p <= 0) return;
    c.save(); c.globalCompositeOperation = 'multiply';
    if (p >= 1) { c.drawImage(cv, x, y, w, h); c.restore(); return; }
    const T = H.layer(Math.ceil(w), Math.ceil(h)), tc = T.getContext('2d');
    tc.drawImage(cv, 0, 0, w, h);
    tc.globalCompositeOperation = 'destination-in';
    const r = Math.hypot(w, h) * 0.55 * H.ease.out(p), g = tc.createRadialGradient(w / 2, h / 2, r * 0.6, w / 2, h / 2, r + 1);
    g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); tc.fillStyle = g; tc.fillRect(0, 0, w, h);
    c.globalAlpha = Math.min(1, p * 1.5); c.drawImage(T, x, y); c.restore();
  }

  function pencil(c, pts, prog = 1, a = 0.4, w = 1.1) {
    if (prog <= 0) return;
    const n = Math.max(2, Math.ceil(pts.length * cl(prog)));
    c.save(); c.strokeStyle = `rgba(70,68,72,${a})`; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); for (let i = 0; i < n; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]); c.stroke(); c.restore();
  }

  return { PAPER, PALETTE, lerp, cl, ez, win, P, deform, poly, circlePts, grid, rimPool, exWash, blob, exBloom, makePaper, wcText, wcStroke, bez, bloomIn, pencil };
})();
