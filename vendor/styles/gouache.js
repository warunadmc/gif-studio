// styles/gouache.js — Reusable Gouache Travel Poster style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.GOUACHE

window.GOUACHE = (function () {
  const PALETTE = {
    navy: '#1e3442',
    teal: '#2f7f83',
    orange: '#e0612b',
    mustard: '#f2b440',
    cream: '#f3e7cc',
    rose: '#eaa58a',
  };

  function drawPosterBg(ctx, W, H_) {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(0, 0, W, H_);
    // Mid-century poster border frame
    ctx.save();
    ctx.strokeStyle = PALETTE.navy;
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, W - 36, H_ - 36);
    ctx.restore();
  }

  function ridge(ctx, W, H_, yBase, amp, col, seed = 1) {
    const nz = H.makeNoise(seed);
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, H_);
    for (let x = 0; x <= W; x += 18) {
      const y = yBase + nz.fbm2(x * 0.004, seed * 0.3, 3) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H_);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function starburst(ctx, cx, cy, r, col = PALETTE.orange, points = 12) {
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = (i * Math.PI) / points;
      const rr = i % 2 === 0 ? r : r * 0.52;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function gText(ctx, str, x, y, size = 46, col = PALETTE.navy, { align = 'center', weight = '800', family = '"Noto Sans Sinhala", "Inter", sans-serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = col;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawPosterBg, ridge, starburst, gText };
})();

