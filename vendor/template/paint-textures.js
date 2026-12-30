// template/paint-textures.js — Deterministic Canvas2D painted textures for 3D Three.js & 2D worlds
// Ported & extended from cartoon-short-kit/engine/paint.js (MIT)
// Depends on: template/three.min.js (optional — texture() works with THREE; canvas painters work standalone)
// Exposes: window.PAINT

window.PAINT = (function () {
  const rng = (seed) => {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  };
  const cv = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")];
  };
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

  function tex(canvas, rx = 1, ry = 1) {
    if (typeof window.THREE === "undefined") return null;
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    if ("colorSpace" in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  function planks(seed = 1) {
    const [c, g] = cv(512, 512), r = rng(seed), n = 8, w = 512 / n;
    for (let i = 0; i < n; i++) {
      const L = 52 + r() * 10, H = 30 + r() * 6;
      g.fillStyle = hsl(H, 42, L); g.fillRect(i * w, 0, w, 512);
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = hsl(H - 4, 40, L - 10 - r() * 8, 0.5);
        g.lineWidth = 1 + r() * 2;
        g.beginPath();
        const x = i * w + 4 + r() * (w - 8);
        g.moveTo(x, 0);
        g.bezierCurveTo(x + r() * 6 - 3, 170, x + r() * 6 - 3, 340, x + r() * 4 - 2, 512);
        g.stroke();
      }
      const cut = r() * 512;
      g.fillStyle = "rgba(40,24,14,.9)"; g.fillRect(i * w, cut, w, 4);
      for (const y of [cut - 18, cut + 18]) {
        g.fillStyle = "#2b2620";
        g.beginPath(); g.arc(i * w + w * 0.3, y, 2.6, 0, 7); g.arc(i * w + w * 0.7, y, 2.6, 0, 7); g.fill();
      }
      g.fillStyle = "rgba(30,18,10,.95)"; g.fillRect(i * w, 0, 3, 512);
      if (r() < 0.5) {
        g.fillStyle = hsl(H, 40, L - 16, 0.8);
        g.beginPath(); g.ellipse(i * w + w / 2, r() * 512, 5, 9, 0, 0, 7); g.fill();
      }
    }
    return c;
  }

  function beam(seed = 2, base = [30, 40, 40]) {
    const [c, g] = cv(256, 512), r = rng(seed);
    g.fillStyle = hsl(base[0], base[1], base[2]); g.fillRect(0, 0, 256, 512);
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = hsl(base[0] - 3, base[1], base[2] - 8 - r() * 10, 0.45);
      g.lineWidth = 1 + r() * 3;
      g.beginPath();
      const x = r() * 256;
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 8, 170, x - 8, 340, x + r() * 10 - 5, 512);
      g.stroke();
    }
    return c;
  }

  function rotten(seed = 3) {
    const [c, g] = cv(256, 1024), r = rng(seed);
    const gr = g.createLinearGradient(0, 0, 0, 1024);
    gr.addColorStop(0, "#6b4a2e"); gr.addColorStop(0.45, "#4f3722"); gr.addColorStop(0.8, "#33281c"); gr.addColorStop(1, "#22231a");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 1024);
    for (let k = 0; k < 50; k++) {
      g.strokeStyle = `rgba(20,12,6,${0.3 + r() * 0.4})`;
      g.lineWidth = 1 + r() * 3;
      g.beginPath();
      const x = r() * 256;
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 10, 300, x - 10, 700, x + r() * 10 - 5, 1024);
      g.stroke();
    }
    for (let i = 0; i < 240; i++) {
      const y = 650 + Math.pow(r(), 0.6) * 374;
      g.fillStyle = hsl(85 + r() * 25, 45, 26 + r() * 14, 0.85);
      g.beginPath(); g.ellipse(r() * 256, y, 4 + r() * 12, 3 + r() * 6, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 8; i++) {
      const x = r() * 256, y = 200 + r() * 760, w = 10 + r() * 24, h = 18 + r() * 46;
      g.fillStyle = "#120c08"; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill();
      g.strokeStyle = "#8a6a48"; g.lineWidth = 3; g.beginPath(); g.ellipse(x - 2, y - 2, w, h, 0, 3.6, 5.6); g.stroke();
    }
    return c;
  }

  function stone(seed = 4, hue = 36, sat = 14, lig = 66, bw = 128, bh = 64) {
    const [c, g] = cv(512, 512), r = rng(seed);
    g.fillStyle = "#4a4238"; g.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 512 / bh; row++) {
      for (let col = -1; col < 512 / bw + 1; col++) {
        const x = col * bw + (row % 2) * bw / 2, y = row * bh, L = lig - 6 + r() * 12;
        g.fillStyle = hsl(hue + r() * 8 - 4, sat, L);
        g.beginPath(); g.roundRect(x + 3, y + 3, bw - 6, bh - 6, 6); g.fill();
        g.fillStyle = hsl(hue, sat, L + 7, 0.6); g.fillRect(x + 6, y + 5, bw - 14, 5);
        g.fillStyle = hsl(hue, sat, L - 12, 0.5); g.fillRect(x + 6, y + bh - 10, bw - 12, 5);
        for (let k = 0; k < 6; k++) {
          g.fillStyle = hsl(hue, sat, L - 8 - r() * 8, 0.6);
          g.beginPath(); g.ellipse(x + r() * bw, y + r() * bh, 2 + r() * 5, 1 + r() * 3, 0, 0, 7); g.fill();
        }
      }
    }
    return c;
  }

  function mossy(c0, seed = 5, amt = 1) {
    const [c, g] = cv(c0.width, c0.height), r = rng(seed);
    g.drawImage(c0, 0, 0);
    for (let i = 0; i < 420 * amt; i++) {
      const y = c.height * (0.4 + 0.6 * Math.pow(r(), 0.5));
      g.fillStyle = hsl(90 + r() * 30, 40, 28 + r() * 16, 0.85);
      g.beginPath(); g.ellipse(r() * c.width, y, 4 + r() * 10, 3 + r() * 6, 0, 0, 7); g.fill();
    }
    for (let s = 0; s < 7 * amt; s++) {
      let x = r() * c.width, y = c.height;
      for (let k = 0; k < 36; k++) {
        x += (r() - 0.5) * 18; y -= 8 + r() * 6;
        g.fillStyle = hsl(100 + r() * 20, 45, 30 + r() * 15);
        g.beginPath(); g.ellipse(x, y, 7, 5, r() * 3, 0, 7); g.fill();
        g.strokeStyle = "#1d2b14"; g.lineWidth = 1.5; g.stroke();
      }
    }
    return c;
  }

  function grass(seed = 6) {
    const [c, g] = cv(512, 512), r = rng(seed);
    g.fillStyle = "#6fa04a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = hsl(85 + r() * 20, 42, 38 + r() * 14, 0.5);
      g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill();
    }
    for (let i = 0; i < 1200; i++) {
      const x = r() * 512, y = r() * 512;
      g.strokeStyle = hsl(80 + r() * 30, 45, 30 + r() * 25, 0.9);
      g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 5 - r() * 7); g.stroke();
    }
    for (let i = 0; i < 28; i++) {
      g.fillStyle = ["#f3e27a", "#ffffff", "#e8a0c0"][i % 3];
      g.beginPath(); g.arc(r() * 512, r() * 512, 2.5, 0, 7); g.fill();
    }
    return c;
  }

  function dirt(seed = 7) {
    const [c, g] = cv(512, 512), r = rng(seed);
    g.fillStyle = "#a88a62"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 280; i++) {
      g.fillStyle = hsl(30 + r() * 10, 25, 40 + r() * 25, 0.6);
      g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 8, r() * 3, 0, 7); g.fill();
    }
    return c;
  }

  function plaster(seed = 8, hue = 40) {
    const [c, g] = cv(256, 256), r = rng(seed);
    g.fillStyle = hsl(hue, 40, 86); g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = hsl(hue, 30, 76 + r() * 8, 0.5);
      g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 30, 6 + r() * 16, 0, 0, 7); g.fill();
    }
    g.fillStyle = hsl(hue, 20, 60, 0.5); g.fillRect(0, 236, 256, 20);
    return c;
  }

  function roof(seed = 9) {
    const [c, g] = cv(256, 256), r = rng(seed);
    g.fillStyle = "#7b2e1c"; g.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * 32 + (row % 2) * 16, y = row * 32;
        g.fillStyle = hsl(12 + r() * 8, 58, 42 + r() * 10);
        g.beginPath(); g.ellipse(x + 16, y + 16, 14, 17, 0, 0, Math.PI); g.lineTo(x + 2, y); g.fill();
        g.fillStyle = "rgba(255,220,180,.25)"; g.fillRect(x + 6, y + 2, 5, 22);
      }
    }
    return c;
  }

  function marble(seed = 10) {
    const [c, g] = cv(256, 512), r = rng(seed);
    g.fillStyle = "#efe7d6"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(160,140,110,.25)"; g.fillRect(i * 32 + 2, 0, 6, 512); }
    for (let k = 0; k < 10; k++) {
      g.strokeStyle = "rgba(150,140,130,.35)"; g.lineWidth = 1.5; g.beginPath();
      let x = r() * 256, y = 0; g.moveTo(x, y);
      while (y < 512) { x += r() * 30 - 15; y += 20 + r() * 30; g.lineTo(x, y); }
      g.stroke();
    }
    return c;
  }

  // Modern explainer textures: asphalt, brick, metal, circuit, serverRack
  function asphalt(seed = 11) {
    const [c, g] = cv(512, 512), r = rng(seed);
    g.fillStyle = "#2b303a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 700; i++) {
      g.fillStyle = hsl(220, 12, 16 + r() * 18, 0.55);
      g.fillRect(r() * 512, r() * 512, 3 + r() * 4, 2 + r() * 4);
    }
    g.fillStyle = "#f4c842";
    for (let y = 20; y < 512; y += 96) g.fillRect(248, y, 16, 52);
    return c;
  }

  function brick(seed = 12, hue = 12) {
    return stone(seed, hue, 46, 48, 96, 44);
  }

  function metal(seed = 13, baseHex = "#475569") {
    const [c, g] = cv(256, 256), r = rng(seed);
    g.fillStyle = baseHex; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(15,23,42,0.45)"; g.lineWidth = 4;
    g.strokeRect(4, 4, 248, 248);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(255,255,255,${0.04 + r() * 0.08})`;
      g.lineWidth = 1.5;
      const y = r() * 256;
      g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
    }
    for (const [rx, ry] of [[18, 18], [238, 18], [18, 238], [238, 238]]) {
      g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(rx, ry, 5, 0, 7); g.fill();
      g.strokeStyle = "#1e293b"; g.lineWidth = 2; g.stroke();
    }
    return c;
  }

  function serverRack(seed = 14, alert = false) {
    const [c, g] = cv(256, 512), r = rng(seed);
    g.fillStyle = "#1e293b"; g.fillRect(0, 0, 256, 512);
    g.strokeStyle = "#0f172a"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 502);
    for (let row = 0; row < 10; row++) {
      const y = 22 + row * 47;
      g.fillStyle = "#334155"; g.fillRect(20, y, 216, 36);
      g.strokeStyle = "#0f172a"; g.lineWidth = 3; g.strokeRect(20, y, 216, 36);
      // Vents
      g.fillStyle = "#0f172a";
      for (let v = 0; v < 6; v++) g.fillRect(32 + v * 16, y + 10, 10, 16);
      // Blinking LEDs
      for (let l = 0; l < 3; l++) {
        g.fillStyle = alert ? (l === 0 ? "#ff3b5c" : "#fbbf24") : (r() > 0.25 ? "#34e89e" : "#56e8ff");
        g.beginPath(); g.arc(165 + l * 22, y + 18, 5, 0, 7); g.fill();
      }
    }
    return c;
  }

  function radial(col = "20,14,30", a = 0.58) {
    const [c, g] = cv(128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${col},${a})`);
    gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return c;
  }

  /** World-scaled UV BoxGeometry (1 tile per `tileSize` metres) so painted textures never stretch. */
  function tbox(w, h, d, tileSize = 2) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) {
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        uv.setXY(i, (uv.getX(i) * dims[f][0]) / tileSize, (uv.getY(i) * dims[f][1]) / tileSize);
      }
    }
    return g;
  }

  // Seamless 9-tile wrap-around storybook textures (from cartoon-audio-short/paint.js)
  const hexRgb = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const tint = (c, k) => {
    const [r, g, b] = hexRgb(c);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
    return `#${f(r)}${f(g)}${f(b)}`;
  };
  const mixc = (a, b, t) => {
    const A = hexRgb(a), B = hexRgb(b);
    return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
  };
  const wrapDraw = (g, W, H, fn) => {
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { g.save(); g.translate(dx, dy); fn(); g.restore(); }
  };
  const sBlob = (g, x, y, rad, r, n = 9, sq = 1) => {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, rr = rad * (0.7 + 0.5 * r());
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * sq;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
  };

  function rockTex(seed = 1, S = 512) {
    const [c, g] = cv(S, S), r = rng(seed);
    const tones = ["#a58c72", "#97806a", "#b39a7c", "#8b7462", "#a9917a", "#9c8670"];
    g.fillStyle = "#a28a71"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 48; i++) {
      const x = r() * S, y = r() * S, rad = (20 + r() * 75) * (S / 512), col = tones[(r() * tones.length) | 0];
      wrapDraw(g, S, S, () => { sBlob(g, x, y, rad, r, 9, 0.55); g.fillStyle = col; g.fill(); });
    }
    g.globalAlpha = 0.55;
    for (let i = 0; i < 18; i++) {
      const y = r() * S, x0 = r() * S, len = (60 + r() * 180) * (S / 512);
      wrapDraw(g, S, S, () => {
        g.beginPath(); g.moveTo(x0, y);
        for (let t = 1; t <= 6; t++) g.lineTo(x0 + (len * t) / 6, y + (r() - 0.5) * 14);
        g.strokeStyle = "#5e4c40"; g.lineWidth = 2 + r() * 2.5; g.lineCap = "round"; g.stroke();
      });
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 20; i++) {
      let x = r() * S, y = r() * S, a = r() * Math.PI * 2;
      const pts = [[x, y]];
      for (let t = 0; t < 6; t++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * (8 + r() * 16); y += Math.sin(a) * (8 + r() * 16); pts.push([x, y]); }
      wrapDraw(g, S, S, () => {
        g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
        g.strokeStyle = "#3e3029"; g.lineWidth = 1.6 + r() * 1.8; g.lineJoin = "round"; g.stroke();
      });
    }
    return c;
  }

  function mudTex(seed = 4, S = 512, base = "#c98f5a") {
    const [c, g] = cv(S, S), r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 36; i++) {
      const x = r() * S, y = r() * S, rad = 20 + r() * 75;
      const col = r() < 0.5 ? tint(base, 0.94) : tint(base, 1.05);
      wrapDraw(g, S, S, () => { sBlob(g, x, y, rad, r, 9, 0.8); g.fillStyle = col; g.fill(); });
    }
    for (let i = 0; i < 12; i++) {
      let x = r() * S, y = r() * S;
      g.beginPath(); g.moveTo(x, y);
      for (let t = 0; t < 4; t++) { x += (r() - 0.5) * 28; y += 8 + r() * 16; g.lineTo(x, y); }
      g.strokeStyle = tint(base, 0.6); g.lineWidth = 2; g.stroke();
    }
    return c;
  }

  function tileTex(seed = 5, S = 512) {
    const [c, g] = cv(S, S), r = rng(seed);
    g.fillStyle = "#8f4a2e"; g.fillRect(0, 0, S, S);
    const rows = 8, cols = 10, rh = S / rows, cw = S / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i <= cols; i++) {
      const x = i * cw + (j % 2 ? cw / 2 : 0), y = j * rh;
      g.fillStyle = ["#b4613d", "#a95a38", "#bd6c45", "#9e5034"][(r() * 4) | 0];
      g.beginPath(); g.ellipse(x, y + rh * 0.55, cw * 0.46, rh * 0.62, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#5e2c1c"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(x, y + rh * 0.55, cw * 0.46, rh * 0.62, 0, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    }
    return c;
  }

  function thatchTex(seed = 6, S = 512) {
    const [c, g] = cv(S, S), r = rng(seed);
    g.fillStyle = "#c9a35a"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1800; i++) {
      const x = r() * S, y = r() * S, l = 14 + r() * 26;
      g.strokeStyle = ["#d8b56c", "#b48d48", "#e3c27c", "#9f7a3c"][(r() * 4) | 0]; g.lineWidth = 2 + r() * 1.4;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + l); g.stroke();
    }
    for (let j = 0; j < 6; j++) { g.fillStyle = "rgba(90,60,30,0.22)"; g.fillRect(0, j * (S / 6) + S / 12, S, 6); }
    return c;
  }

  function leafTex(seed = 8, S = 512, base = "#5f8a3a") {
    const [c, g] = cv(S, S), r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 110; i++) {
      const x = r() * S, y = r() * S, rad = 16 + r() * 38;
      const col = [tint(base, 0.82), tint(base, 1.12), tint(base, 0.95), tint(base, 1.25)][(r() * 4) | 0];
      wrapDraw(g, S, S, () => { sBlob(g, x, y, rad, r, 8, 0.8); g.fillStyle = col; g.fill(); g.strokeStyle = tint(base, 0.6); g.lineWidth = 2; g.stroke(); });
    }
    return c;
  }

  function flatTex(seed = 9, S = 256, base = "#e8e0cc") {
    const [c, g] = cv(S, S), r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 28; i++) {
      const x = r() * S, y = r() * S, rad = 10 + r() * 38;
      wrapDraw(g, S, S, () => { sBlob(g, x, y, rad, r, 8, 0.8); g.fillStyle = r() < 0.5 ? tint(base, 0.96) : tint(base, 1.03); g.fill(); });
    }
    return c;
  }

  return {
    rng, tex, tbox, tint, mixc,
    planks, beam, rotten, stone, mossy, grass, dirt, plaster, roof, marble,
    asphalt, brick, metal, serverRack, radial,
    rockTex, mudTex, tileTex, thatchTex, leafTex, flatTex,
  };
})();

