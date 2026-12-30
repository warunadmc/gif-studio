// styles/whiteboard.js — Reusable Whiteboard Explainer style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.WHITEBOARD

window.WHITEBOARD = (function () {
  const BOARD = [236, 240, 239];
  const PALETTE = {
    board: '#ecf0ef',
    frame: '#cfd6d5',
    ink: '#1e2430',
    blue: '#1c5d99',
    red: '#c0392b',
    green: '#277a4b',
    orange: '#d35400',
  };
  const MN = H.makeNoise(4242);

  function drawBoard(ctx, W, H_, t = 0) {
    ctx.save();
    ctx.fillStyle = PALETTE.board;
    ctx.fillRect(0, 0, W, H_);

    // Soft ceiling-light sheen that drifts gently
    const sx = W * (0.35 + 0.04 * Math.sin(t * 0.4));
    const sy = H_ * 0.28;
    const g = ctx.createRadialGradient(sx, sy, 40, sx, sy, Math.max(W, H_) * 0.65);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(218,224,223,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H_);

    // Subtle metallic tray border
    ctx.strokeStyle = PALETTE.frame;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H_ - 10);
    ctx.restore();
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

  function wobble(pts, seed = 1, amp = 1.6, freq = 0.011) {
    const nz = H.makeNoise(seed);
    const N = normals(pts);
    let L = 0;
    return pts.map((p, i) => {
      if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      const o =
        nz.n2(L * freq + seed * 1.37, seed * 0.71) * amp +
        nz.n2(L * freq * 6 + seed, seed + 3.3) * amp * 0.25;
      return [p[0] + N[i][0] * o, p[1] + N[i][1] * o];
    });
  }

  function ell(cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, grow = 0) {
    const n = Math.max(12, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 2.5));
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = a0 + (a1 - a0) * u;
      const g = 1 + grow * u;
      out.push([cx + Math.cos(a) * rx * g, cy + Math.sin(a) * ry * g]);
    }
    return out;
  }

  function bez(p0, p1, p2, p3, steps = 50) {
    const out = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const m = 1 - t;
      out.push([
        m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
        m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
    return out;
  }

  function tracePath(ctx, P) {
    ctx.beginPath();
    P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  }

  function marker(ctx, pts, col = PALETTE.ink, w = 6, seed = 1, prog = 1) {
    if (prog <= 0 || pts.length < 2) return;
    const P = prog < 1 ? pts.slice(0, Math.max(2, Math.ceil(pts.length * H.clamp(prog)))) : pts;
    const r = H.rng(seed);
    const rgb = H.hex(col);
    const N = normals(P);

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = H.rgba(rgb, 0.32);
    ctx.lineWidth = w;
    tracePath(ctx, P);
    ctx.stroke();

    ctx.lineCap = 'butt';
    const CH = 10;
    for (let i = 0; i < P.length - 1; i += CH) {
      const a = 0.16 + 0.22 * (0.5 + 0.5 * MN.n2(i * 0.03 + seed * 3.1, seed * 0.37));
      ctx.strokeStyle = H.rgba(rgb, a);
      ctx.lineWidth = w * 0.96;
      ctx.beginPath();
      ctx.moveTo(P[i][0], P[i][1]);
      for (let j = i + 1; j <= Math.min(P.length - 1, i + CH); j++) ctx.lineTo(P[j][0], P[j][1]);
      ctx.stroke();
    }

    const n = 5;
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1) - 0.5;
      const edge = Math.abs(u) * 2;
      const a = (0.08 + 0.48 * Math.pow(edge, 2.2)) * (0.65 + r() * 0.7);
      ctx.strokeStyle = H.rgba(rgb, a);
      ctx.lineWidth = (w / n) * 1.5;
      const off = u * w * 0.84;
      ctx.beginPath();
      P.forEach((p, i) => {
        const x = p[0] + N[i][0] * off;
        const y = p[1] + N[i][1] * off;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
    }

    // Ink pool at start & end
    [P[0], prog >= 1 ? P[P.length - 1] : null].forEach((p, j) => {
      if (!p) return;
      const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], w * 0.62);
      g.addColorStop(0, H.rgba(rgb, j ? 0.25 : 0.42));
      g.addColorStop(1, H.rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p[0], p[1], w * 0.62, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function mText(ctx, str, x, y, size, col = PALETTE.ink, { align = 'center', reveal = 1, weight = '700', family = '"Noto Sans Sinhala", "Permanent Marker", "Kalam", sans-serif', rot = 0 } = {}) {
    if (reveal <= 0 || !str) return;
    const rgb = H.hex(col);
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.globalAlpha *= H.clamp(reveal);
    ctx.fillStyle = H.rgba(rgb, 0.88);
    ctx.fillText(str, 0, 0);
    ctx.strokeStyle = H.rgba(rgb, 0.55);
    ctx.lineWidth = Math.max(1, size * 0.025);
    ctx.strokeText(str, 0, 0);
    ctx.restore();
  }

  return { BOARD, PALETTE, drawBoard, wobble, ell, bez, marker, mText };
})();

