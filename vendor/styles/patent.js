// styles/patent.js — Reusable Patent Drawing style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.PATENT

window.PATENT = (function () {
  const PALETTE = {
    paper: '#f2ead7',
    ink: '#1f1d1a',
    inkSoft: 'rgba(31, 29, 26, 0.55)',
    red: '#b62d26',
  };

  function drawSheet(ctx, W, H_, figLabel = 'FIG. 1', seed = 19) {
    H.paper(ctx, W, H_, PALETTE.paper, seed, 0.045);

    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H_ - 48);
    ctx.lineWidth = 1;
    ctx.strokeRect(32, 32, W - 64, H_ - 64);

    ctx.font = '700 22px "Georgia", serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.fillText('U.S. PATENT SHEET', 48, 60);
    ctx.textAlign = 'right';
    ctx.fillText(figLabel, W - 48, 60);
    ctx.restore();
  }

  function inkStroke(ctx, pts, w = 2.0, prog = 1, dash = null) {
    if (prog <= 0 || pts.length < 2) return;
    const n = prog < 1 ? Math.max(2, Math.ceil(pts.length * H.clamp(prog))) : pts.length;
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.restore();
  }

  function hatchRect(ctx, x, y, w, h, gap = 8) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.strokeStyle = PALETTE.inkSoft;
    ctx.lineWidth = 1;
    for (let d = -h; d < w + h; d += gap) {
      ctx.beginPath();
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d - h, y + h);
      ctx.stroke();
    }
    ctx.restore();
  }

  function leader(ctx, x0, y0, x1, y1, num) {
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.font = '700 22px "Georgia", serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = x1 >= x0 ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), x1 + (x1 >= x0 ? 6 : -6), y1);
    ctx.restore();
  }

  function pText(ctx, str, x, y, size = 34, col = PALETTE.ink, { align = 'center', weight = '700', family = '"Noto Serif Sinhala", "Georgia", serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = col;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawSheet, inkStroke, hatchRect, leader, pText };
})();

