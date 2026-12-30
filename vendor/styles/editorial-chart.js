// styles/editorial-chart.js — Reusable Editorial Data Chart (FT/Economist) style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.EDITORIAL

window.EDITORIAL = (function () {
  const PALETTE = {
    bg: '#FFF1E5',
    card: '#F9E6D6',
    ink: '#33302E',
    muted: '#66605C',
    crimson: '#990F3D',
    teal: '#0D7680',
    navy: '#0F5499',
    grid: 'rgba(51, 48, 46, 0.16)',
  };

  function drawPaper(ctx, W, H_) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, W, H_);
    // Top editorial rule bar
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(W * 0.05, H_ * 0.05, W * 0.12, 6);
    ctx.fillStyle = PALETTE.grid;
    ctx.fillRect(W * 0.05, H_ * 0.05 + 10, W * 0.90, 1.5);
  }

  function card(ctx, x, y, w, h, { accent = PALETTE.crimson, fill = PALETTE.card } = {}) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(x - w / 2, y - h / 2, w, 4);
    ctx.restore();
  }

  function eText(ctx, str, x, y, size = 36, color = PALETTE.ink, { align = 'center', weight = '700', family = '"Noto Serif Sinhala", "Libre Baskerville", Georgia, serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawPaper, card, eText };
})();

