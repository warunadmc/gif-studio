// styles/swiss.js — Reusable International Typographic (Swiss Grid) style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.SWISS

window.SWISS = (function () {
  const PALETTE = {
    paper: '#f1efe9',
    black: '#141414',
    red: '#e2231a',
    muted: '#5e5d58',
    grid: 'rgba(20, 20, 20, 0.12)',
  };

  function drawGrid(ctx, W, H_, cols = 12) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(0, 0, W, H_);
    ctx.save();
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    const padX = W * 0.05;
    const step = (W - padX * 2) / cols;
    for (let i = 0; i <= cols; i++) {
      const x = padX + i * step;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H_);
      ctx.stroke();
    }
    ctx.restore();
  }

  function block(ctx, x, y, w, h, { col = PALETTE.black, bar = PALETTE.red } = {}) {
    ctx.save();
    ctx.fillStyle = col;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    if (bar) {
      ctx.fillStyle = bar;
      ctx.fillRect(x - w / 2, y - h / 2, 10, h);
    }
    ctx.restore();
  }

  function sText(ctx, str, x, y, size = 40, color = PALETTE.black, { align = 'center', weight = '800', family = '"Inter", "Noto Sans Sinhala", sans-serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawGrid, block, sText };
})();

