// styles/flat-vector.js — Reusable Flat-Vector Science style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.FLAT_VECTOR

window.FLAT_VECTOR = (function () {
  const TAU = Math.PI * 2;
  const PALETTE = {
    sky0: '#090b2c',
    sky1: '#18134f',
    sky2: '#3a1a6c',
    ink: '#141846',
    teal: ['#a4fbef', '#3ccbdc', '#1d64b0'],
    orange: ['#ffcc7a', '#ff8d3f', '#d24a2a'],
    tan: ['#ffe9be', '#ecb676', '#b4723c'],
    yellow: '#ffd23f',
    pink: '#ff5d8f',
    green: '#38e08e',
    cyan: '#56e8ff',
    violet: '#8b5cff',
    white: '#ffffff',
  };

  function drawSpace(ctx, W, H_, t = 0, seed = 42) {
    const g = ctx.createLinearGradient(0, 0, 0, H_);
    g.addColorStop(0, PALETTE.sky0);
    g.addColorStop(0.55, PALETTE.sky1);
    g.addColorStop(1, PALETTE.sky2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H_);

    const r = H.rng(seed);
    for (let i = 0; i < 42; i++) {
      const sx = r.range(0, W);
      const sy = r.range(0, H_);
      const sr = r.range(1.2, 3.0);
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * r.range(1.2, 3.2) + i));
      ctx.fillStyle = H.rgba('#ffffff', pulse * 0.75);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();
    }
  }

  function glow(ctx, cx, cy, r, col, a = 0.4) {
    if (a <= 0 || r <= 0) return;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, H.rgba(col, a));
    g.addColorStop(0.35, H.rgba(col, a * 0.4));
    g.addColorStop(1, H.rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
  }

  function crescent(ctx, cx, cy, r, dx, dy, fill) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(cx - r - 2, cy - r - 2, 2 * r + 4, 2 * r + 4);
    ctx.arc(cx + dx, cy + dy, r * 1.02, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill('evenodd');
    ctx.restore();
  }

  function ball(ctx, cx, cy, r, colTriplet = PALETTE.teal) {
    if (r <= 0.3) return;
    const la = -2.25;
    const lx = Math.cos(la);
    const ly = Math.sin(la);
    const g = ctx.createLinearGradient(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r);
    g.addColorStop(0, colTriplet[0]);
    g.addColorStop(0.45, colTriplet[1]);
    g.addColorStop(1, H.rgba(H.mix(colTriplet[1], colTriplet[2], 0.6)));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    crescent(ctx, cx, cy, r, lx * r * 0.3, ly * r * 0.3, H.rgba(colTriplet[2], 0.5));
    crescent(ctx, cx, cy, r, lx * r * 0.66, ly * r * 0.66, H.rgba(colTriplet[2], 0.22));
  }

  function spark(ctx, cx, cy, r, col = PALETTE.yellow, a = 1) {
    if (a <= 0 || r <= 0) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fill();
    ctx.restore();
  }

  function vText(ctx, str, x, y, size = 44, col = PALETTE.white, { align = 'center', weight = '800', family = '"Noto Sans Sinhala", "Nunito", "Fredoka", sans-serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = col;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawSpace, glow, ball, spark, vText };
})();

