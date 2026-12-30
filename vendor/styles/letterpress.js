// styles/letterpress.js — Reusable Wood Type Letterpress style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.LETTERPRESS

window.LETTERPRESS = (function () {
  const PALETTE = {
    paper: '#eee2c6',
    black: '#1e1b1a',
    red: '#ce3a24',
  };

  let _stockCache = new Map();

  function drawStock(ctx, W, H_, seed = 17) {
    const key = `${W}x${H_}|${seed}`;
    if (!_stockCache.has(key)) {
      const cv = H.layer(W, H_);
      const c = cv.getContext('2d');
      H.paper(c, W, H_, PALETTE.paper, seed, 0.055);
      if (_stockCache.size > 6) _stockCache.clear();
      _stockCache.set(key, cv);
    }
    ctx.drawImage(_stockCache.get(key), 0, 0);
  }

  function rule(ctx, x0, x1, y, h = 6, col = PALETTE.black) {
    ctx.fillStyle = col;
    ctx.fillRect(x0, y, x1 - x0, h);
  }

  function star(ctx, cx, cy, r, col = PALETTE.red) {
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.42 : r;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function lText(ctx, str, x, y, size = 48, col = PALETTE.black, { align = 'center', weight = '900', family = '"Noto Serif Sinhala", "Georgia", serif', stamp = 1 } = {}) {
    if (stamp <= 0 || !str) return;
    const scale = 1 + 0.10 * (1 - H.ease.out(H.clamp(stamp)));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = col;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, 0, 0);
    ctx.restore();
  }

  return { PALETTE, drawStock, rule, star, lText };
})();

