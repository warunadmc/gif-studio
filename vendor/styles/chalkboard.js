// styles/chalkboard.js — Reusable Chalkboard Lesson style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.CHALKBOARD

window.CHALKBOARD = (function () {
  const PALETTE = {
    slate: '#1e3528',
    slateDark: '#15271d',
    oak: '#6e4726',
    oakLight: '#8c5d34',
    chalk: '#f4f3ec',
    yellow: '#f2dc79',
    pink: '#f29cb0',
    blue: '#8cd3f5',
  };

  let _boardCache = new Map();

  function drawBoard(ctx, W, H_, seed = 17) {
    const key = `${W}x${H_}|${seed}`;
    if (!_boardCache.has(key)) {
      const cv = H.layer(W, H_);
      const c = cv.getContext('2d');
      const g = c.createRadialGradient(W * 0.5, H_ * 0.45, 40, W * 0.5, H_ * 0.5, Math.max(W, H_) * 0.72);
      g.addColorStop(0, PALETTE.slate);
      g.addColorStop(1, PALETTE.slateDark);
      c.fillStyle = g;
      c.fillRect(0, 0, W, H_);

      // Dusty eraser clouds
      const r = H.rng(seed);
      for (let i = 0; i < 14; i++) {
        const cx = r.range(60, W - 60);
        const cy = r.range(60, H_ - 60);
        const rad = r.range(70, 170);
        const eg = c.createRadialGradient(cx, cy, 4, cx, cy, rad);
        eg.addColorStop(0, 'rgba(244,243,236,0.045)');
        eg.addColorStop(1, 'rgba(244,243,236,0)');
        c.fillStyle = eg;
        c.beginPath();
        c.arc(cx, cy, rad, 0, Math.PI * 2);
        c.fill();
      }

      // Worn oak frame
      const fw = 18;
      c.strokeStyle = PALETTE.oak;
      c.lineWidth = fw;
      c.strokeRect(fw / 2, fw / 2, W - fw, H_ - fw);
      c.strokeStyle = PALETTE.oakLight;
      c.lineWidth = 3;
      c.strokeRect(fw, fw, W - fw * 2, H_ - fw * 2);

      if (_boardCache.size > 6) _boardCache.clear();
      _boardCache.set(key, cv);
    }
    ctx.drawImage(_boardCache.get(key), 0, 0);
  }

  function chalkStroke(ctx, pts, col = PALETTE.chalk, w = 5, prog = 1, seed = 3) {
    if (prog <= 0 || pts.length < 2) return;
    const n = prog < 1 ? Math.max(2, Math.ceil(pts.length * H.clamp(prog))) : pts.length;
    const nz = H.makeNoise(seed);
    const rgb = H.hex(col);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < n - 1; i++) {
      const grain = 0.55 + 0.45 * (0.5 + 0.5 * nz.n2(i * 0.35, seed));
      ctx.strokeStyle = H.rgba(rgb, grain * 0.88);
      ctx.lineWidth = w * (0.8 + 0.3 * grain);
      ctx.beginPath();
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  function cText(ctx, str, x, y, size = 40, col = PALETTE.chalk, { align = 'center', reveal = 1, weight = '700', family = '"Noto Sans Sinhala", "Kalam", sans-serif' } = {}) {
    if (reveal <= 0 || !str) return;
    ctx.save();
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.globalAlpha *= H.clamp(reveal) * 0.92;
    ctx.fillStyle = col;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return { PALETTE, drawBoard, chalkStroke, cText };
})();

