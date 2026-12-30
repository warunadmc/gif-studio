// styles/isometric.js — Reusable Isometric Pastel style engine + IsoAssets
// Depends on: template/harness.js (window.H)
// Exposes: window.ISO and IsoAssets

const C30 = Math.cos(Math.PI / 6);
const SHADE_DARK = [92, 88, 150];

function makeIso(ox, oy, s) {
  return (x, y, z = 0) => [ox + (x - y) * C30 * s, oy + (x + y) * 0.5 * s - z * s];
}

function shade(base, k = 1) {
  return {
    top: H.rgba(H.mix(base, '#ffffff', 0.42 * k)),
    left: H.rgba(H.mix(base, '#ffffff', 0.08)),
    right: H.rgba(H.mix(base, SHADE_DARK, 0.28 * k)),
    edge: H.rgba(H.mix(base, '#ffffff', 0.75), 0.9),
  };
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function box(ctx, P, x, y, z, w, d, h, c, edges = true) {
  const px = P(x, y, 0)[1] - P(x, y, 1)[1];
  const hp = h * px;
  if (Math.abs(z) < 0.01 && hp > 6) {
    const a = P(x, y + d, 0), b = P(x + w, y + d, 0), e = P(x + w, y, 0);
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    for (const [lw, al] of [[Math.min(12, px * 0.3), 0.07], [Math.min(6, px * 0.15), 0.1], [Math.min(3, px * 0.07), 0.14]]) {
      ctx.strokeStyle = `rgba(60,50,110,${al})`;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(e[0], e[1]);
      ctx.stroke();
    }
    ctx.restore();
  }
  poly(ctx, [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], c.right);
  poly(ctx, [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], c.left);
  poly(ctx, [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], c.top);
  if (edges) {
    ctx.strokeStyle = c.edge;
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const a = P(x, y + d, z + h), b = P(x + w, y + d, z + h), e = P(x + w, y, z + h), f = P(x + w, y + d, z);
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(e[0], e[1]);
    ctx.moveTo(b[0], b[1]);
    ctx.lineTo(f[0], f[1]);
    ctx.stroke();
  }
}

function cylinder(ctx, P, s, cx, cy, z, r, h, base) {
  const b = P(cx, cy, z), tp = P(cx, cy, z + h);
  const rx = 1.2247 * r * s, ry = 0.7071 * r * s;
  const g = ctx.createLinearGradient(b[0] - rx, 0, b[0] + rx, 0);
  g.addColorStop(0, H.rgba(H.mix(base, '#ffffff', 0.15)));
  g.addColorStop(0.35, H.rgba(H.mix(base, '#ffffff', 0.3)));
  g.addColorStop(0.55, H.rgba(base));
  g.addColorStop(1, H.rgba(H.mix(base, SHADE_DARK, 0.32)));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(b[0], b[1], rx, ry, 0, 0, Math.PI);
  ctx.lineTo(tp[0] - rx, tp[1]);
  ctx.ellipse(tp[0], tp[1], rx, ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = H.rgba(H.mix(base, '#ffffff', 0.5));
  ctx.beginPath();
  ctx.ellipse(tp[0], tp[1], rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  return { b, tp, rx, ry };
}

function drawIsoBackground(ctx, W, H_) {
  const g = ctx.createLinearGradient(0, 0, W, H_);
  g.addColorStop(0, '#eef1fa');
  g.addColorStop(0.55, '#e5e9f7');
  g.addColorStop(1, '#dce2f4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H_);
}

function tag(ctx, x, y, text, o = {}) {
  ctx.save();
  ctx.font = o.font || '600 26px "Noto Sans Sinhala", "Inter", sans-serif';
  const fsz = parseInt((ctx.font.match(/(\d+)px/) || [0, 26])[1]);
  const w = ctx.measureText(text).width + (o.icon ? fsz * 2.2 : fsz * 1.4);
  const h = o.h || Math.round(fsz * 1.75);
  const k = o.k ?? 1;
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.shadowColor = 'rgba(80,70,140,0.2)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = o.bg || '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  if (o.icon) {
    ctx.fillStyle = o.iconCol || '#ff6b5b';
    ctx.beginPath();
    ctx.arc(-w / 2 + fsz * 0.85, 0, fsz * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = o.col || '#2d3058';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, o.icon ? fsz * 0.45 : 0, 1);
  ctx.restore();
}

// ===== ISO ASSET LIBRARY (add alongside box/poly/cylinder/shade) =====
const IsoAssets = {
  // 1. Modern Building (office / school / lab)
  building(ctx, P, x, y, w = 3.2, d = 2.6, h = 3.4, wallCol = '#dbe3f6', accent = '#ff6b5b') {
    box(ctx, P, x, y, 0, w, d, h, shade(wallCol));
    // Window grid on +y (front-left) face
    const fy = y + d, rows = Math.max(1, Math.floor(h / 0.9)), cols = Math.max(1, Math.floor(w / 0.8));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = x + 0.25 + c * 0.72, wz = 0.65 + r * 0.82;
      if (wx + 0.5 > x + w - 0.1 || wz + 0.5 > h - 0.2) continue;
      poly(ctx, [P(wx, fy, wz), P(wx + 0.5, fy, wz), P(wx + 0.5, fy, wz + 0.52), P(wx, fy, wz + 0.52)], '#a9b8e6');
    }
    // Roof trim & entrance
    poly(ctx, [P(x + 0.2, fy, h - 0.22), P(x + w - 0.2, fy, h - 0.22), P(x + w - 0.2, fy, h - 0.08), P(x + 0.2, fy, h - 0.08)], accent);
    poly(ctx, [P(x + w * 0.42, fy, 0), P(x + w * 0.58, fy, 0), P(x + w * 0.58, fy, 0.75), P(x + w * 0.42, fy, 0.75)], '#4a5488');
  },

  // 2. Stylized Tree (round canopy or pine)
  tree(ctx, P, s, x, y, scale = 1, kind = 'round', t = 0) {
    const b = P(x, y, 0), top = P(x, y, 1.45 * scale);
    const sway = Math.sin(t * 1.5 + x) * 1.2;
    ctx.strokeStyle = '#b79a8a'; ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(top[0], top[1] + 4); ctx.stroke();
    const rr = 0.58 * scale * s;
    if (kind === 'pine') {
      for (let i = 0; i < 3; i++) {
        const ty = top[1] - i * rr * 0.55;
        const w = rr * (1.1 - i * 0.25);
        poly(ctx, [[top[0] + sway, ty - rr * 0.9], [top[0] - w + sway * 0.5, ty + rr * 0.3], [top[0] + w + sway * 0.5, ty + rr * 0.3]], i === 2 ? '#a3dcc0' : '#7fc8a8');
      }
    } else {
      ctx.fillStyle = '#7fc8a8'; ctx.beginPath(); ctx.arc(top[0] + sway, top[1] - rr * 0.3, rr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a3dcc0'; ctx.beginPath(); ctx.arc(top[0] + sway - rr * 0.22, top[1] - rr * 0.5, rr * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  },

  // 3. Vehicle (car / delivery van facing +x)
  vehicle(ctx, P, x, y, col = '#ff8a7a', isVan = false) {
    const len = isVan ? 2.1 : 1.7, hBody = isVan ? 0.85 : 0.48;
    // Wheels
    for (const [wx, wy] of [[x + 0.35, y + 0.85], [x + len - 0.35, y + 0.85]]) {
      const p = P(wx, wy, 0.16);
      ctx.fillStyle = '#2d3058'; ctx.beginPath(); ctx.arc(p[0], p[1], 6.5, 0, Math.PI * 2); ctx.fill();
    }
    box(ctx, P, x, y, 0.18, len, 0.9, hBody, shade(col));
    if (!isVan) {
      box(ctx, P, x + 0.32, y + 0.08, 0.66, 0.95, 0.74, 0.42, shade('#eef1fa'));
    } else {
      // Windshield
      poly(ctx, [P(x + len, y + 0.12, 0.55), P(x + len, y + 0.78, 0.55), P(x + len, y + 0.78, 0.92), P(x + len, y + 0.12, 0.92)], '#a9b8e6');
    }
  },

  // 4. Desktop Computer on Desk
  computer(ctx, P, x, y, z = 0) {
    box(ctx, P, x, y, z, 1.3, 0.8, 0.55, shade('#e7d6c9'));            // desk
    box(ctx, P, x + 0.55, y + 0.18, z + 0.55, 0.2, 0.2, 0.22, shade('#d8d4ea'), false); // stand
    box(ctx, P, x + 0.2, y + 0.12, z + 0.77, 0.9, 0.12, 0.62, shade('#4a5488'));        // monitor
    poly(ctx, [P(x + 0.25, y + 0.24, z + 0.82), P(x + 1.05, y + 0.24, z + 0.82), P(x + 1.05, y + 0.24, z + 1.33), P(x + 0.25, y + 0.24, z + 1.33)], '#dcf7ec');
    box(ctx, P, x + 0.32, y + 0.46, z + 0.55, 0.66, 0.22, 0.04, shade('#eef1fa'), false); // keyboard
  },

  // 5. Giant Explainer Smartphone (for mobile app / crypto / notification beats)
  smartphone(ctx, P, x, y, z = 0, screenCol = '#eef1fa', drawContent = null) {
    box(ctx, P, x, y, z, 1.15, 0.18, 2.25, shade('#2d3058'));
    poly(ctx, [P(x + 0.08, y + 0.18, z + 0.14), P(x + 1.07, y + 0.18, z + 0.14), P(x + 1.07, y + 0.18, z + 2.11), P(x + 0.08, y + 0.18, z + 2.11)], screenCol);
    if (drawContent) drawContent(P(x + 0.08, y + 0.18, z + 2.11));
  },

  // 6. Classroom Cluster (chalkboard + 2 student desks)
  classroom(ctx, P, x, y) {
    // Chalkboard
    box(ctx, P, x + 0.4, y, 0, 2.6, 0.14, 1.8, shade('#e7d6c9'));
    poly(ctx, [P(x + 0.52, y + 0.14, 0.45), P(x + 2.88, y + 0.14, 0.45), P(x + 2.88, y + 0.14, 1.68), P(x + 0.52, y + 0.14, 1.68)], '#3f6a5c');
    // Two student desks
    for (const dx of [0.3, 1.9]) {
      box(ctx, P, x + dx, y + 1.4, 0, 1.05, 0.65, 0.5, shade('#ffd9cf'));
      box(ctx, P, x + dx + 0.15, y + 2.15, 0, 0.75, 0.35, 0.32, shade('#aab6e8')); // bench/chair
    }
  },

  // 7. Extra Explainer Props: Padlock (great for RSA / security beats)
  padlock(ctx, P, x, y, z = 0, locked = true, col = '#ff8a7a') {
    const shackleZ = locked ? z + 0.85 : z + 1.25;
    box(ctx, P, x + 0.22, y + 0.18, shackleZ, 0.14, 0.14, 0.55, shade('#8e9bd0'), false);
    box(ctx, P, x + 0.72, y + 0.18, shackleZ, 0.14, 0.14, 0.55, shade('#8e9bd0'), false);
    box(ctx, P, x + 0.22, y + 0.18, shackleZ + 0.42, 0.64, 0.14, 0.14, shade('#8e9bd0'), false);
    box(ctx, P, x, y, z, 1.08, 0.48, 0.9, shade(col));
    const kh = P(x + 0.54, y + 0.48, z + 0.48);
    ctx.fillStyle = '#2d3058'; ctx.beginPath(); ctx.arc(kh[0], kh[1], 4.5, 0, Math.PI * 2); ctx.fill();
  }
};

window.ISO = {
  PALETTE: {
    bg: '#eef1fa',
    ink: '#2d3058',
    coral: '#ff6b5b',
    peach: '#ff8a7a',
    lavender: '#a9b8e6',
    mint: '#7fc8a8',
    sand: '#e7d6c9',
    tile: '#ffffff',
  },
  makeIso,
  shade,
  poly,
  box,
  cylinder,
  drawBackground: drawIsoBackground,
  tag,
  assets: IsoAssets,
};
