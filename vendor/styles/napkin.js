// styles/napkin.js — Reusable Cocktail Napkin Sketch style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.NAPKIN

window.NAPKIN = (function () {
  const PALETTE = {
    table: '#3a281d',
    napkin: '#f6f4ec',
    crease: 'rgba(30, 28, 24, 0.14)',
    marker: '#141418',
    blue: '#1e4fa3',
    red: '#c83228',
  };

  function drawNapkin(ctx, W, H_) {
    ctx.fillStyle = PALETTE.table;
    ctx.fillRect(0, 0, W, H_);

    const nw = W * 0.90;
    const nh = H_ * 0.88;
    const nx = (W - nw) / 2;
    const ny = (H_ - nh) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = PALETTE.napkin;
    ctx.beginPath();
    ctx.roundRect(nx, ny, nw, nh, 10);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Embossed border & center fold crease
    ctx.strokeStyle = PALETTE.crease;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(nx + 24, ny + 24, nw - 48, nh - 48);
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(W / 2, ny + 12);
    ctx.lineTo(W / 2, ny + nh - 12);
    ctx.stroke();
    ctx.restore();
  }

  function nText(ctx, str, x, y, size = 36, color = PALETTE.marker, { align = 'center', weight = '700', family = '"Permanent Marker", "Noto Sans Sinhala", cursive' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawNapkin, nText };
})();

