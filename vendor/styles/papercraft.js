// styles/papercraft.js — Reusable Papercraft Models style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.PAPERCRAFT

window.PAPERCRAFT = (function () {
  const PALETTE = {
    mat: '#2b594b',
    matGrid: 'rgba(220, 245, 232, 0.16)',
    card: '#f5f0e4',
    cardEdge: '#d8cfb8',
    blue: '#2f6db3',
    orange: '#ee6b2d',
    yellow: '#f4b630',
    red: '#d83a2e',
    green: '#2e9a57',
    ink: '#22252d',
  };

  function drawMat(ctx, W, H_) {
    ctx.fillStyle = PALETTE.mat;
    ctx.fillRect(0, 0, W, H_);

    // Self-healing cutting mat grid
    const step = 48;
    ctx.save();
    ctx.strokeStyle = PALETTE.matGrid;
    ctx.lineWidth = 1;
    for (let x = step; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H_);
      ctx.stroke();
    }
    for (let y = step; y < H_; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function card(ctx, x, y, w, h, { col = PALETTE.card, fold = true, shadow = true, rot = 0 } = {}) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (shadow) {
      ctx.shadowColor = 'rgba(10, 20, 16, 0.35)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 6;
      ctx.shadowOffsetY = 10;
    }
    ctx.fillStyle = col;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = PALETTE.cardEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    if (fold) {
      ctx.strokeStyle = 'rgba(34, 37, 45, 0.14)';
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 8, 0);
      ctx.lineTo(w / 2 - 8, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function pText(ctx, str, x, y, size = 36, col = PALETTE.ink, { align = 'center', weight = '800', family = '"Noto Sans Sinhala", "Inter", sans-serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = col;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawMat, card, pText };
})();

