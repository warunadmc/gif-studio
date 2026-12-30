// styles/origami.js — Reusable Origami Studio style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.ORIGAMI

window.ORIGAMI = (function () {
  const PALETTE = {
    bg: '#f2ece3',
    floor: '#e4dbd0',
    coral: '#e45a3e',
    indigo: '#2b2033',
    teal: '#2a8f88',
    amber: '#eab338',
    paper: '#fdfaf5',
  };

  function drawStudio(ctx, W, H_) {
    const g = ctx.createLinearGradient(0, 0, 0, H_);
    g.addColorStop(0, PALETTE.bg);
    g.addColorStop(0.72, PALETTE.bg);
    g.addColorStop(1, PALETTE.floor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H_);
  }

  function foldCard(ctx, x, y, w, h, { col = PALETTE.paper, shade = 'rgba(0,0,0,0.06)', rot = 0 } = {}) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.shadowColor = 'rgba(43, 32, 51, 0.22)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(-w / 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Diagonal origami facet crease
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(-w / 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function oText(ctx, str, x, y, size = 36, color = PALETTE.indigo, { align = 'center', weight = '800', family = '"Noto Sans Sinhala", "Inter", sans-serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawStudio, foldCard, oText };
})();

