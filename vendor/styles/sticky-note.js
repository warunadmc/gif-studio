// styles/sticky-note.js — Reusable Sticky-Note Wall style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.STICKY_NOTE

window.STICKY_NOTE = (function () {
  const PALETTE = {
    cork: '#b88856',
    corkDark: '#9a6e42',
    yellow: '#fff176',
    pink: '#ffab91',
    blue: '#81d4fa',
    green: '#c5e1a5',
    ink: '#1b1f29',
    redYarn: '#c3202a',
  };

  let _corkCache = new Map();

  function drawCork(ctx, W, H_, seed = 31) {
    const key = `${W}x${H_}|${seed}`;
    if (!_corkCache.has(key)) {
      const cv = H.layer(W, H_);
      const c = cv.getContext('2d');
      H.paper(c, W, H_, PALETTE.cork, seed, 0.08);
      if (_corkCache.size > 6) _corkCache.clear();
      _corkCache.set(key, cv);
    }
    ctx.drawImage(_corkCache.get(key), 0, 0);
  }

  function note(ctx, x, y, w, h, { col = PALETTE.yellow, rot = -0.03, pinCol = PALETTE.redYarn } = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    ctx.shadowColor = 'rgba(30, 15, 5, 0.35)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2 - 6);
    ctx.quadraticCurveTo(0, h / 2 + 4, -w / 2, h / 2 - 4);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Top adhesive strip tint
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(-w / 2, -h / 2, w, h * 0.16);

    // Push pin
    if (pinCol) {
      ctx.fillStyle = pinCol;
      ctx.beginPath();
      ctx.arc(0, -h / 2 + 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-2, -h / 2 + 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function yarn(ctx, x0, y0, x1, y1, prog = 1) {
    if (prog <= 0) return;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2 + 45;
    ctx.save();
    ctx.strokeStyle = PALETTE.redYarn;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    const steps = 24;
    const limit = Math.ceil(steps * H.clamp(prog));
    for (let i = 1; i <= limit; i++) {
      const u = i / steps;
      const a = 1 - u;
      ctx.lineTo(a * a * x0 + 2 * a * u * cx + u * u * x1, a * a * y0 + 2 * a * u * cy + u * u * y1);
    }
    ctx.stroke();
    ctx.restore();
  }

  function sText(ctx, str, x, y, size = 34, col = PALETTE.ink, { align = 'center', weight = '700', family = '"Noto Sans Sinhala", "Kalam", sans-serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = col;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawCork, note, yarn, sText };
})();

