// styles/transit-map.js — Reusable Transit Map (Metro Diagram) style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.TRANSIT

window.TRANSIT = (function () {
  const PALETTE = {
    bg: '#F7F5EF',
    ink: '#1B1F3B',
    red: '#E32017',
    blue: '#003688',
    green: '#00782A',
    yellow: '#FFD300',
    river: '#BFDDEB',
  };

  function drawMap(ctx, W, H_) {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, W, H_);

    // Subtle curved river band
    ctx.save();
    ctx.strokeStyle = PALETTE.river;
    ctx.lineWidth = H_ > W ? 36 : 44;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, H_ * 0.78);
    ctx.quadraticCurveTo(W * 0.45, H_ * 0.68, W, H_ * 0.84);
    ctx.stroke();
    ctx.restore();
  }

  function line(ctx, pts, { color = PALETTE.red, width = 12, prog = 1 } = {}) {
    if (prog <= 0 || pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  function station(ctx, x, y, label = '', { r = 16, ring = PALETTE.ink, labelY = 34 } = {}) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ring;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (label) {
      ctx.font = `700 22px "Inter", "Noto Sans Sinhala", sans-serif`;
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + labelY);
    }
    ctx.restore();
  }

  function tText(ctx, str, x, y, size = 36, color = PALETTE.ink, { align = 'center', weight = '800', family = '"Inter", "Noto Sans Sinhala", sans-serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawMap, line, station, tText };
})();

