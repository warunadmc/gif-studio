// Shared helpers + deterministic seeded RNG/noise.
// Every style is a pure function of time: draw(ctx, W, H, t). Same t => same pixels.
(function () {
  const STYLES = (window.STYLES = window.STYLES || []);
  window.registerStyle = (s) => STYLES.push(s);

  const H = (window.H = {});

  H.rng = function (seed = 1) {
    let a = typeof seed === 'string' ? hashStr(seed) : (seed >>> 0) || 1;
    const r = function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (lo, hi) => lo + r() * (hi - lo);
    r.int = (lo, hi) => Math.floor(lo + r() * (hi - lo + 1));
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    return r;
  };
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  H.makeNoise = function (seed = 1) {
    const r = H.rng(seed), p = new Uint8Array(512), perm = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const lerp = (a, b, t) => a + (b - a) * t;
    const g3 = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
    function n3(x, y, z) {
      const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
      x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
      const u = fade(x), v = fade(y), w = fade(z);
      const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
      return lerp(lerp(lerp(g3(p[AA], x, y, z), g3(p[BA], x - 1, y, z), u), lerp(g3(p[AB], x, y - 1, z), g3(p[BB], x - 1, y - 1, z), u), v),
        lerp(lerp(g3(p[AA + 1], x, y, z - 1), g3(p[BA + 1], x - 1, y, z - 1), u), lerp(g3(p[AB + 1], x, y - 1, z - 1), g3(p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
    }
    const n2 = (x, y) => n3(x, y, 0.5);
    const fbm3 = (x, y, z, oct = 4) => { let s = 0, a = 0.5, f = 1, norm = 0; for (let i = 0; i < oct; i++) { s += a * n3(x * f, y * f, z * f); norm += a; a *= 0.5; f *= 2; } return s / norm; };
    const fbm2 = (x, y, oct = 4) => fbm3(x, y, 0.5, oct);
    return { n2, n3, fbm2, fbm3 };
  };

  H.lerp = (a, b, t) => a + (b - a) * t;
  H.clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  H.map = (v, a, b, c, d) => c + ((v - a) / (b - a)) * (d - c);
  H.smooth = (e0, e1, x) => { const t = H.clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  H.ease = {
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    back: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  };

  H.hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  H.rgba = (hexOrArr, a = 1) => { const [r, g, b] = Array.isArray(hexOrArr) ? hexOrArr : H.hex(hexOrArr); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; };
  H.mix = (c1, c2, t) => { const a = Array.isArray(c1) ? c1 : H.hex(c1), b = Array.isArray(c2) ? c2 : H.hex(c2); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); };

  H.layer = (W, H_) => { const c = document.createElement('canvas'); c.width = W; c.height = H_; return c; };
  H.grain = function (ctx, W, Hh, amount = 0.08, seed = 7, mono = true) {
    const img = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height), d = img.data, r = H.rng(seed), k = amount * 255;
    for (let i = 0; i < d.length; i += 4) {
      const n = (r() - 0.5) * k;
      if (mono) { d[i] += n; d[i + 1] += n; d[i + 2] += n; }
      else { d[i] += (r() - 0.5) * k; d[i + 1] += (r() - 0.5) * k; d[i + 2] += (r() - 0.5) * k; }
    }
    ctx.putImageData(img, 0, 0);
  };
  H.paper = function (ctx, W, Hh, base = '#f3ecdc', seed = 3, strength = 0.06) {
    ctx.save(); ctx.fillStyle = base; ctx.fillRect(0, 0, W, Hh);
    const nz = H.makeNoise(seed), cell = 4, [br, bg, bb] = H.hex(base);
    for (let y = 0; y < Hh; y += cell) for (let x = 0; x < W; x += cell) {
      const v = nz.fbm2(x * 0.01, y * 0.01, 3) * 0.6 + nz.n2(x * 0.15, y * 0.04) * 0.4;
      const s = 1 + v * strength * 2;
      ctx.fillStyle = `rgb(${br * s | 0},${bg * s | 0},${bb * s | 0})`; ctx.fillRect(x, y, cell, cell);
    }
    ctx.restore();
  };
  H.vignette = function (ctx, W, Hh, strength = 0.5, color = '0,0,0') {
    const g = ctx.createRadialGradient(W / 2, Hh / 2, Math.min(W, Hh) * 0.3, W / 2, Hh / 2, Math.hypot(W, Hh) * 0.6);
    g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${strength})`);
    ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh); ctx.restore();
  };

  // ---------- timing, camera & scene transitions ----------
  H.win = (t, a, b) => H.clamp((t - a) / Math.max(1e-6, b - a));
  H.fadeWin = (t, start, end, fi = 0.5, fo = 0.55) => {
    if (t < start || t > end) return 0;
    const aIn = fi > 0 ? H.win(t, start, start + fi) : 1;
    const aOut = fo > 0 ? 1 - H.win(t, end - fo, end) : 1;
    return Math.max(0, Math.min(aIn, aOut));
  };
  H.popScale = (p) => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    return H.ease.back(p);
  };

  // Remotion-style deterministic damped spring (0 -> 1 with natural overshoot)
  H.spring = (t, start = 0, { dur = 0.65, damping = 7.5, freq = 14 } = {}) => {
    const dt = t - start;
    if (dt <= 0) return 0;
    if (dt >= dur) return 1;
    const u = dt / dur;
    return 1 - Math.exp(-damping * u) * Math.cos(freq * u);
  };

  // Staggered spring progress for lists/crowds
  H.stagger = (index, t, start = 0, step = 0.12, dur = 0.55) => {
    return H.spring(t, start + index * step, { dur });
  };

  // Declarative beat sequencer: beats = [{ start, end, draw(bt, u, alpha), fi, fo }, ...]
  H.sequence = function (ctx, t, beats, opts = {}) {
    const defFi = opts.fi ?? 0.35;
    const defFo = opts.fo ?? 0.40;
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      const a = H.fadeWin(t, b.start, b.end, b.fi ?? defFi, b.fo ?? defFo);
      if (a <= 0) continue;
      const bt = t - b.start;
      const u = H.clamp(bt / Math.max(1e-6, b.end - b.start));
      ctx.save();
      ctx.globalAlpha *= a;
      b.draw(bt, u, a, b);
      ctx.restore();
    }
  };

  // Animated speech/callout bubble
  H.speechBubble = function (ctx, x, y, text, prog = 1, opts = {}) {
    const p = H.clamp(prog);
    if (p <= 0) return;
    const bg = opts.bg || '#ffffff';
    const border = opts.border || '#22252d';
    const color = opts.color || '#22252d';
    const fontSize = opts.fontSize || 28;
    const tail = opts.tail || 'down';
    const padX = opts.padX || 26;
    const padY = opts.padY || 16;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p, p);
    ctx.font = `700 ${fontSize}px "Noto Sans Sinhala", "Inter", sans-serif`;
    const tw = ctx.measureText(String(text)).width;
    const w = Math.max(120, tw + padX * 2);
    const h = fontSize + padY * 2;
    const r = 18;

    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, r);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    ctx.beginPath();
    if (tail === 'down') {
      ctx.moveTo(-12, h / 2 - 1);
      ctx.lineTo(0, h / 2 + 16);
      ctx.lineTo(12, h / 2 - 1);
    } else if (tail === 'left') {
      ctx.moveTo(-w / 2 + 1, -10);
      ctx.lineTo(-w / 2 - 16, 0);
      ctx.lineTo(-w / 2 + 1, 10);
    } else if (tail === 'right') {
      ctx.moveTo(w / 2 - 1, -10);
      ctx.lineTo(w / 2 + 16, 0);
      ctx.lineTo(w / 2 + 1, 10);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(text), 0, 1);
    ctx.restore();
  };

  // Subtle deterministic Ken Burns zoom & float
  H.camDrift = function (ctx, W, Hh, t, { zoom = 0.025, freq = 0.35, panX = 10, panY = 6 } = {}) {
    const s = 1 + zoom * (0.5 + 0.5 * Math.sin(t * freq));
    const dx = Math.sin(t * freq * 0.85) * panX;
    const dy = Math.cos(t * freq * 0.65) * panY;
    ctx.translate(W / 2 + dx, Hh / 2 + dy);
    ctx.scale(s, s);
    ctx.translate(-W / 2, -Hh / 2);
  };

  // Keyframed camera pan: keys = [[t, x, y, zoom], ...]
  H.cameraPan = function (keys, t) {
    if (!keys || !keys.length) return [0, 0, 1];
    if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b[0]) {
        const u = H.ease.inOut((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
        const zA = a[3] || 1, zB = b[3] || 1;
        return [
          H.lerp(a[1], b[1], u),
          H.lerp(a[2], b[2], u),
          Math.exp(Math.log(zA) + (Math.log(zB) - Math.log(zA)) * u),
        ];
      }
    }
    return keys[keys.length - 1].slice(1);
  };

  H.applyCam = function (ctx, W, Hh, cam) {
    const [cx, cy, zoom = 1] = cam;
    ctx.translate(W / 2, Hh / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
  };

  // Deterministic transition wipe: type = 'slide' | 'curtain' | 'iris' | 'fade'
  H.wipe = function (ctx, W, Hh, prog, { type = 'slide', color = '#f6f1e6', dir = 'left' } = {}) {
    const p = H.ease.inOut(H.clamp(prog));
    if (p <= 0) return;
    ctx.save();
    ctx.fillStyle = color;
    if (type === 'fade') {
      ctx.globalAlpha *= p;
      ctx.fillRect(0, 0, W, Hh);
    } else if (type === 'iris') {
      const maxR = Math.hypot(W, Hh) * 0.55;
      ctx.beginPath();
      ctx.arc(W / 2, Hh / 2, maxR * p, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'curtain') {
      const hw = (W / 2) * p;
      ctx.fillRect(0, 0, hw, Hh);
      ctx.fillRect(W - hw, 0, hw, Hh);
    } else {
      const x = dir === 'right' ? W * (1 - p) : 0;
      const w = W * p;
      ctx.fillRect(x, 0, w, Hh);
    }
    ctx.restore();
  };

  H.W = 1280; H.H = 720;
  H.loadFonts = async function (style) {
    const specs = style.fonts || [];
    try {
      const sample = 'AaZz09' + (window.FONT_SAMPLE || '');
      await Promise.all(specs.map((f) => document.fonts.load(f, sample)));
      await document.fonts.ready;
    } catch (e) { /* render anyway */ }
  };
  H.render = function (style, canvas, t) {
    const ctx = canvas.getContext('2d', { willReadFrequently: !!style.readsPixels });
    const sx = canvas.width / H.W, sy = canvas.height / H.H;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.scale(sx, sy);
    style.draw(ctx, H.W, H.H, t == null ? style.frameT || 0 : t);
    ctx.restore();
  };
})();
