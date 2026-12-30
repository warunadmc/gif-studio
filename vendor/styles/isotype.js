// styles/isotype.js — Reusable ISOTYPE Pictograms style engine + IsoTypeAssets
// Depends on: template/harness.js (window.H)
// Exposes: window.ISOTYPE and IsoTypeAssets

const ISOTYPE_PALETTE = {
  bg: '#EFE7D4',
  ink: '#22211F',
  muted: '#6A655C',
  red: '#C83E2B',
  blue: '#2B5B84',
  ochre: '#D19A2A',
  green: '#2E6F4E',
};

function drawLithoPaper(ctx, W, H_, seed = 7) {
  H.paper(ctx, W, H_, ISOTYPE_PALETTE.bg, seed, 0.04);
  // Subtle Vienna-method grid rule lines
  ctx.save();
  ctx.strokeStyle = 'rgba(34,33,31,0.06)';
  ctx.lineWidth = 1;
  for (let x = 80; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H_);
    ctx.stroke();
  }
  for (let y = 80; y < H_; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function person(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(13, 5.2, 5.2, 0, Math.PI * 2);
  ctx.moveTo(4.5, 12.5);
  ctx.quadraticCurveTo(13, 10.6, 21.5, 12.5);
  ctx.quadraticCurveTo(25.5, 13.4, 25.5, 17.5);
  ctx.lineTo(25.5, 28.5); ctx.lineTo(22.5, 28.5); ctx.lineTo(22.2, 19.5);
  ctx.lineTo(21.0, 19.5); ctx.lineTo(20.8, 28.5);
  ctx.lineTo(20.8, 44); ctx.lineTo(14.2, 44); ctx.lineTo(13.6, 30.5); ctx.lineTo(12.4, 30.5); ctx.lineTo(11.8, 44); ctx.lineTo(5.2, 44);
  ctx.lineTo(5.2, 28.5); ctx.lineTo(5.0, 19.5); ctx.lineTo(3.8, 19.5); ctx.lineTo(3.5, 28.5); ctx.lineTo(0.5, 28.5);
  ctx.lineTo(0.5, 17.5); ctx.quadraticCurveTo(0.5, 13.4, 4.5, 12.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function flatArrow(ctx, x0, y0, x1, y1, w = 8, p = 1, cx = null, cy = null) {
  if (p <= 0) return;
  const pts = [];
  const n = 30;
  for (let k = 0; k <= n * H.clamp(p); k++) {
    const u = k / n;
    if (cx === null) pts.push([H.lerp(x0, x1, u), H.lerp(y0, y1, u)]);
    else {
      const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
      pts.push([a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1]);
    }
  }
  if (pts.length < 2) return;
  const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
  const an = Math.atan2(ey - py, ex - px);
  ctx.save();
  ctx.lineWidth = w;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ctx.fillStyle;
  ctx.beginPath();
  pts.slice(0, -1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineTo(ex - Math.cos(an) * w * 0.9, ey - Math.sin(an) * w * 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ex + Math.cos(an) * w * 0.9, ey + Math.sin(an) * w * 0.9);
  ctx.lineTo(ex - Math.cos(an) * w * 0.9 + Math.cos(an + Math.PI / 2) * w * 1.25, ey - Math.sin(an) * w * 0.9 + Math.sin(an + Math.PI / 2) * w * 1.25);
  ctx.lineTo(ex - Math.cos(an) * w * 0.9 - Math.cos(an + Math.PI / 2) * w * 1.25, ey - Math.sin(an) * w * 0.9 - Math.sin(an + Math.PI / 2) * w * 1.25);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function isoText(ctx, str, x, y, size = 36, col = ISOTYPE_PALETTE.ink, { align = 'center', weight = '700', family = '"Noto Sans Sinhala", "Inter", sans-serif' } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = col;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.restore();
}

// ===== ISOTYPE ASSET LIBRARY (32 x 44 box, origin top-left) =====
const IsoTypeAssets = {
  person,
  building(ctx, x, y, s, bg = '#EFE7D4') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillRect(4, 2, 24, 42);
    ctx.fillStyle = bg;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) ctx.fillRect(7 + c * 6.5, 6 + r * 7.5, 4.5, 4.5);
    ctx.fillRect(13, 36, 6, 8);
    ctx.restore();
  },
  tree(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(16, 15, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(13.5, 25, 5, 19);
    ctx.restore();
  },
  vehicle(ctx, x, y, s, bg = '#EFE7D4') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(2, 26); ctx.lineTo(6, 15); ctx.lineTo(22, 15); ctx.lineTo(28, 26);
    ctx.lineTo(31, 27); ctx.lineTo(31, 36); ctx.lineTo(1, 36); ctx.lineTo(1, 27);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = bg;
    ctx.fillRect(8, 18, 6, 6); ctx.fillRect(16, 18, 6, 6);
    ctx.beginPath(); ctx.arc(8, 36, 4.5, 0, Math.PI * 2); ctx.arc(24, 36, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  smartphone(ctx, x, y, s, bg = '#EFE7D4') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.roundRect(7, 2, 18, 40, 3); ctx.fill();
    ctx.fillStyle = bg;
    ctx.fillRect(9.5, 6, 13, 28);
    ctx.beginPath(); ctx.arc(16, 38, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  classroom(ctx, x, y, s, bg = '#EFE7D4') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillRect(2, 4, 28, 18);           // board
    ctx.fillStyle = bg; ctx.fillRect(4.5, 6.5, 23, 13);
    ctx.fillStyle = ctx.fillStyle;
    // Two student silhouettes below
    for (const dx of [6, 19]) {
      ctx.beginPath(); ctx.arc(dx + 3.5, 28, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(dx, 33, 7, 11);
    }
    ctx.restore();
  },
  lock(ctx, x, y, s, bg = '#EFE7D4') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineWidth = 4; ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath(); ctx.arc(16, 16, 7.5, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(5, 16, 22, 24, 3); ctx.fill();
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(16, 26, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(14.8, 27, 2.4, 6);
    ctx.restore();
  }
};

window.ISOTYPE = {
  PALETTE: ISOTYPE_PALETTE,
  drawPaper: drawLithoPaper,
  flatArrow,
  text: isoText,
  assets: IsoTypeAssets,
};
