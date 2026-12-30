// styles/ballpoint.js — Reusable Ballpoint Notebook style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.BALLPOINT

window.BALLPOINT = (function () {
  const PALETTE = {
    paper: '#f7f4eb',
    rule: 'rgba(72, 132, 204, 0.24)',
    margin: 'rgba(214, 78, 92, 0.36)',
    blue: '#1f3a93',
    red: '#c0392b',
    ink: '#1e2229',
    highlight: 'rgba(255, 232, 90, 0.45)',
  };

  const _cache = new Map();

  function drawPaper(ctx, W, H_) {
    const key = `${W}x${H_}`;
    if (!_cache.has(key)) {
      const cv = H.layer(W, H_);
      const c = cv.getContext('2d');
      H.paper(c, W, H_, PALETTE.paper, 41, 0.035);
      const step = H_ > W ? 52 : 42;
      c.strokeStyle = PALETTE.rule;
      c.lineWidth = 1.2;
      for (let y = step * 2; y < H_; y += step) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
      const mx = H_ > W ? 74 : 110;
      c.strokeStyle = PALETTE.margin;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(mx, 0);
      c.lineTo(mx, H_);
      c.stroke();
      if (_cache.size > 4) _cache.clear();
      _cache.set(key, cv);
    }
    ctx.drawImage(_cache.get(key), 0, 0, W, H_);
  }

  function penBox(ctx, x, y, w, h, { color = PALETTE.blue, seed = 7, prog = 1, fill = 'rgba(255,255,255,0.55)' } = {}) {
    if (prog <= 0) return;
    ctx.save();
    ctx.fillStyle = fill;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const r = H.rng(seed);
    for (let pass = 0; pass < 2; pass++) {
      const j = () => (r() - 0.5) * 3.5;
      ctx.globalAlpha = pass === 0 ? 0.9 : 0.45;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + j(), y - h / 2 + j());
      ctx.lineTo(x + w / 2 + j(), y - h / 2 + j());
      ctx.lineTo(x + w / 2 + j(), y + h / 2 + j());
      ctx.lineTo(x - w / 2 + j(), y + h / 2 + j());
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function bText(ctx, str, x, y, size = 36, color = PALETTE.blue, { align = 'center', weight = '700', family = '"Noto Sans Sinhala", "Caveat", cursive' } = {}) {
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawPaper, penBox, bText };
})();

