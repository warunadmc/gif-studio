// styles/e-ink.js — Reusable E-Ink Wash (Sumi-e Rice Paper) style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.EINK

window.EINK = (function () {
  const PALETTE = {
    paper: '#efe7d6',
    ink: '#1d1c1a',
    mist: 'rgba(29, 28, 26, 0.14)',
    wash: 'rgba(29, 28, 26, 0.08)',
    seal: '#c83e2b',
    muted: '#6e6a64',
  };

  const _cache = new Map();

  function drawPaper(ctx, W, H_) {
    const key = `${W}x${H_}`;
    if (!_cache.has(key)) {
      const cv = H.layer(W, H_);
      const c = cv.getContext('2d');
      H.paper(c, W, H_, PALETTE.paper, 88, 0.06);
      // Soft ambient sumi mist wash
      const g = c.createRadialGradient(W * 0.5, H_ * 0.45, 40, W * 0.5, H_ * 0.45, Math.max(W, H_) * 0.55);
      g.addColorStop(0, 'rgba(255, 252, 245, 0.35)');
      g.addColorStop(1, 'rgba(29, 28, 26, 0.08)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H_);
      if (_cache.size > 4) _cache.clear();
      _cache.set(key, cv);
    }
    ctx.drawImage(_cache.get(key), 0, 0, W, H_);
  }

  function seal(ctx, x, y, size = 44, label = '印') {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = PALETTE.seal;
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, 4);
    ctx.fill();
    ctx.fillStyle = '#fff9f0';
    ctx.font = `700 ${Math.round(size * 0.56)}px "Noto Serif Sinhala", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }

  function inkText(ctx, str, x, y, size = 38, color = PALETTE.ink, { align = 'center', weight = '600', family = '"Noto Serif Sinhala", Georgia, serif' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawPaper, seal, inkText };
})();

