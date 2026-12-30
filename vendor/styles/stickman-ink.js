// styles/stickman-ink.js — Style #22: Stickman (Ink) Hand-Inked Sketchbook Explainer Engine
// Warm cream paper (#F4EFE4), fine stable grain, tapered arc-length draw-on ink strokes,
// yellow highlighter swipe, forward-kinematics pose-to-pose stickman with spot-colour accessories.
// Exposes: window.STICKMAN_INK

window.STICKMAN_INK = (function () {
  const PALETTE = {
    paper: "#F4EFE4",
    ink: "#1E1E1E",
    graphite: "#6B6B6B",
    red: "#C8452E",
    blue: "#2F5D8A",
    yellow: "#F2C94C",
  };

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

  const paperCache = new Map();
  function makePaper(W, H_, seed = 17) {
    const key = `${W}x${H_}x${seed}`;
    if (paperCache.has(key)) return paperCache.get(key);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H_;
    const g = c.getContext("2d");
    const r = rng(seed);
    g.fillStyle = PALETTE.paper;
    g.fillRect(0, 0, W, H_);
    // Fine stable paper grain (no gradients, no vignettes)
    const dots = Math.floor((W * H_) / 550);
    for (let i = 0; i < dots; i++) {
      const x = r() * W;
      const y = r() * H_;
      const dark = r() > 0.45;
      g.fillStyle = dark ? "rgba(30,30,30,0.032)" : "rgba(255,255,255,0.22)";
      g.fillRect(x, y, 1 + r() * 1.6, 1 + r() * 1.4);
    }
    // Subtle paper fiber hairs
    g.strokeStyle = "rgba(107,107,107,0.045)";
    g.lineWidth = 0.8;
    for (let i = 0; i < 65; i++) {
      const x = r() * W;
      const y = r() * H_;
      const a = r() * Math.PI * 2;
      const l = 6 + r() * 14;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    paperCache.set(key, c);
    return c;
  }

  function drawPaper(ctx, W, H_, seed = 17) {
    ctx.drawImage(makePaper(W, H_, seed), 0, 0, W, H_);
  }

  // Subdivide and subtly hand-wobble a polyline deterministically
  function handPts(pts, seed = 3, amp = 1.4, stepPx = 14) {
    if (!pts || pts.length < 2) return pts || [];
    const r = rng(seed);
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.round(d / stepPx));
      const nx = d > 0.001 ? -(y1 - y0) / d : 0;
      const ny = d > 0.001 ? (x1 - x0) / d : 0;
      for (let k = 1; k <= n; k++) {
        const u = k / n;
        const j = (k < n ? (r() - 0.5) * 2 * amp : 0);
        out.push([lerp(x0, x1, u) + nx * j, lerp(y0, y1, u) + ny * j]);
      }
    }
    return out;
  }

  // Tapered ink stroke revealed by arc length (prog: 0..1)
  function drawStroke(ctx, pts, opts = {}) {
    const prog = clamp(opts.prog ?? 1);
    if (prog <= 0.002 || !pts || pts.length < 2) return;
    const width = opts.width ?? 4.2;
    const color = opts.color || PALETTE.ink;
    const wob = opts.wobble !== false ? handPts(pts, opts.seed || 7, opts.amp ?? 1.2) : pts;

    // Arc lengths
    const lens = [0];
    for (let i = 1; i < wob.length; i++) {
      lens.push(lens[i - 1] + Math.hypot(wob[i][0] - wob[i - 1][0], wob[i][1] - wob[i - 1][1]));
    }
    const total = lens[lens.length - 1];
    if (total < 0.01) return;
    const target = total * prog;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 1; i < wob.length; i++) {
      if (lens[i - 1] >= target) break;
      const segLen = lens[i] - lens[i - 1];
      const frac = lens[i] <= target ? 1 : (target - lens[i - 1]) / Math.max(1e-4, segLen);
      const x1 = lerp(wob[i - 1][0], wob[i][0], frac);
      const y1 = lerp(wob[i - 1][1], wob[i][1], frac);
      const u = (lens[i - 1] + segLen * frac * 0.5) / total;
      // Gentle nib taper at start/end + pressure breath
      const taper = 0.72 + 0.36 * Math.sin(Math.PI * Math.pow(u, 0.85));
      ctx.lineWidth = Math.max(1.2, width * taper);
      ctx.beginPath();
      ctx.moveTo(wob[i - 1][0], wob[i - 1][1]);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Signature yellow highlighter swipe behind key words or objects
  function drawHighlightSwipe(ctx, x, y, w, h, prog = 1, color = PALETTE.yellow) {
    const p = smooth(prog);
    if (p <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = 0.52;
    ctx.fillStyle = color;
    const rw = w * p;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 2);
    ctx.lineTo(x + rw + 6, y - 2);
    ctx.lineTo(x + rw + 2, y + h + 3);
    ctx.lineTo(x - 7, y + h - 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Hand-inked curved arrow
  function drawArrow(ctx, x1, y1, x2, y2, prog = 1, opts = {}) {
    const p = clamp(prog);
    if (p <= 0.01) return;
    const bend = opts.bend ?? -28;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1, dy = y2 - y1;
    const d = Math.hypot(dx, dy) || 1;
    const cx = mx - (dy / d) * bend;
    const cy = my + (dx / d) * bend;
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, s = 1 - u;
      pts.push([s * s * x1 + 2 * s * u * cx + u * u * x2, s * s * y1 + 2 * s * u * cy + u * u * y2]);
    }
    drawStroke(ctx, pts, { ...opts, prog: Math.min(1, p * 1.15) });
    if (p > 0.78) {
      const hp = clamp((p - 0.78) / 0.22);
      const ang = Math.atan2(y2 - cy, x2 - cx);
      const sz = opts.headSize ?? 15;
      drawStroke(ctx, [
        [x2 - Math.cos(ang - 0.52) * sz, y2 - Math.sin(ang - 0.52) * sz],
        [x2, y2],
        [x2 - Math.cos(ang + 0.52) * sz, y2 - Math.sin(ang + 0.52) * sz],
      ], { ...opts, prog: hp, wobble: false });
    }
  }

  // Circled step number
  function drawCircledNum(ctx, x, y, num, prog = 1, opts = {}) {
    const p = clamp(prog);
    if (p <= 0.01) return;
    const r = opts.radius ?? 24;
    const color = opts.color || PALETTE.red;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI * 0.6 + (i / 24) * Math.PI * 2.08;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * (r * 0.94)]);
    }
    drawStroke(ctx, pts, { color, width: opts.width ?? 3.4, prog: p, seed: Number(num) * 13 + 5, amp: 1.0 });
    if (p > 0.35) {
      ctx.save();
      ctx.globalAlpha = clamp((p - 0.35) / 0.35);
      ctx.fillStyle = color;
      ctx.font = `700 ${Math.round(r * 1.25)}px "Caveat", "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(num), x, y + 1);
      ctx.restore();
    }
  }

  // Forward-kinematics skeleton pose presets (angles in degrees: torso lean, L/R upper+forearm, L/R thigh+shin)
  const POSES = {
    stand:     { lean: 0,   la1: 112, la2: 96,  ra1: 68,  ra2: 84,  ll1: 98,  ll2: 92,  rl1: 82,  rl2: 88,  bob: 0 },
    point:     { lean: 5,   la1: 116, la2: 102, ra1: -8,  ra2: -10, ll1: 104, ll2: 94,  rl1: 76,  rl2: 85,  bob: 0 },
    think:     { lean: -3,  la1: 122, la2: 75,  ra1: 42,  ra2: -135,ll1: 96,  ll2: 92,  rl1: 84,  rl2: 88,  bob: 0 },
    slump:     { lean: 14,  la1: 102, la2: 106, ra1: 84,  ra2: 92,  ll1: 96,  ll2: 96,  rl1: 86,  rl2: 92,  bob: 0.04 },
    celebrate: { lean: -4,  la1: -132,la2: -118,ra1: -48, ra2: -62, ll1: 108, ll2: 96,  rl1: 72,  rl2: 84,  bob: -0.04 },
    carry:     { lean: -6,  la1: 35,  la2: -22, ra1: 28,  ra2: -18, ll1: 102, ll2: 94,  rl1: 78,  rl2: 86,  bob: 0.02 },
    walk:      { lean: 8,   la1: 125, la2: 95,  ra1: 52,  ra2: 24,  ll1: 118, ll2: 124, rl1: 62,  rl2: 82,  bob: 0 },
    run:       { lean: 18,  la1: 142, la2: 75,  ra1: 28,  ra2: -45, ll1: 132, ll2: 162, rl1: 46,  rl2: 94,  bob: 0 },
  };

  function seg(x, y, len, deg) {
    const rad = (deg * Math.PI) / 180;
    return [x + Math.cos(rad) * len, y + Math.sin(rad) * len];
  }

  /**
   * Forward-kinematics hand-inked stickman (feet planted at (x, y), total height = `height` px).
   * Supports smooth pose-to-pose interpolation, continuous breathing/blinking, spot-colour accessories, and arc-length draw-on.
   */
  function drawFigure(ctx, x, y, height = 340, t = 0, opts = {}) {
    const reveal = clamp(opts.reveal ?? 1);
    if (reveal <= 0.01) return;
    const seed = opts.seed ?? 5;
    const flip = opts.flip ? -1 : 1;
    const poseName = opts.pose || "stand";
    const fromName = opts.fromPose || poseName;
    const u = smooth(opts.poseProg ?? 1);
    const P0 = POSES[fromName] || POSES.stand;
    const P1 = POSES[poseName] || POSES.stand;
    const P = {};
    for (const k of Object.keys(POSES.stand)) P[k] = lerp(P0[k], P1[k], u);

    // Continuous subtle life (walk/run cycle or gentle breathing)
    if (poseName === "walk" || poseName === "run") {
      const spd = poseName === "run" ? 9.5 : 5.6;
      const ph = Math.sin(t * spd + seed);
      const amp = poseName === "run" ? 36 : 24;
      P.ll1 = 90 + ph * amp;
      P.ll2 = P.ll1 + (ph > 0 ? 16 : 6);
      P.rl1 = 90 - ph * amp;
      P.rl2 = P.rl1 + (ph < 0 ? 16 : 6);
      P.la1 = 90 - ph * (amp * 0.85);
      P.la2 = P.la1 - 24;
      P.ra1 = 90 + ph * (amp * 0.85);
      P.ra2 = P.ra1 - 24;
      P.bob = -Math.abs(Math.cos(t * spd + seed)) * 0.035;
    } else {
      P.lean += Math.sin(t * 2.1 + seed) * 1.6;
      P.bob += Math.sin(t * 2.8 + seed) * 0.008;
    }

    const H = height;
    const headR = H * 0.125;
    const torsoL = H * 0.31;
    const upperArm = H * 0.165, foreArm = H * 0.155;
    const thigh = H * 0.21, shin = H * 0.21;
    const lw = Math.max(2.6, H * 0.017);
    const spot = opts.spot || PALETTE.red;
    const ink = opts.ink || PALETTE.ink;

    const hipX = 0;
    const hipY = -(thigh + shin) * 0.94 + P.bob * H;
    const sh = seg(hipX, hipY, torsoL, -90 + P.lean);
    const neck = seg(sh[0], sh[1], headR * 0.25, -90 + P.lean * 0.7);
    const headC = seg(neck[0], neck[1], headR, -90 + P.lean * 0.5);

    const le = seg(sh[0], sh[1], upperArm, P.la1);
    const lh = seg(le[0], le[1], foreArm, P.la2);
    const re = seg(sh[0], sh[1], upperArm, P.ra1);
    const rh = seg(re[0], re[1], foreArm, P.ra2);

    const lk = seg(hipX, hipY, thigh, P.ll1);
    const lf = seg(lk[0], lk[1], shin, P.ll2);
    const rk = seg(hipX, hipY, thigh, P.rl1);
    const rf = seg(rk[0], rk[1], shin, P.rl2);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);

    // Subtle ground contact stroke
    drawStroke(ctx, [[-headR * 1.1, 2], [headR * 1.1, 2]], { color: "rgba(107,107,107,0.35)", width: lw * 0.7, prog: reveal, seed: seed + 1, amp: 0.6 });

    // Staged arc-length draw-on: head -> torso -> legs -> arms -> face & accessory
    const rHead = clamp(reveal / 0.35);
    const rBody = clamp((reveal - 0.18) / 0.40);
    const rLimb = clamp((reveal - 0.38) / 0.45);
    const rFace = clamp((reveal - 0.68) / 0.32);

    // Imperfect hand-inked circle head
    const headPts = [];
    for (let i = 0; i <= 26; i++) {
      const a = -Math.PI / 2 + (i / 26) * Math.PI * 2.04;
      const rx = headR * (1 + 0.04 * Math.sin(a * 2 + seed));
      const ry = headR * (1.03 + 0.03 * Math.cos(a * 3 + seed));
      headPts.push([headC[0] + Math.cos(a) * rx, headC[1] + Math.sin(a) * ry]);
    }
    drawStroke(ctx, headPts, { color: ink, width: lw, prog: rHead, seed: seed + 2, amp: 0.9 });

    // Torso
    drawStroke(ctx, [[hipX, hipY], sh], { color: ink, width: lw * 1.08, prog: rBody, seed: seed + 3, amp: 1.0 });

    // Legs
    drawStroke(ctx, [[hipX, hipY], lk, lf], { color: ink, width: lw, prog: rLimb, seed: seed + 4, amp: 1.0 });
    drawStroke(ctx, [[hipX, hipY], rk, rf], { color: ink, width: lw, prog: rLimb, seed: seed + 5, amp: 1.0 });

    // Arms + tiny finger hint (never mitten/glove hands)
    drawStroke(ctx, [sh, le, lh], { color: ink, width: lw * 0.95, prog: rLimb, seed: seed + 6, amp: 1.0 });
    drawStroke(ctx, [sh, re, rh], { color: ink, width: lw * 0.95, prog: rLimb, seed: seed + 7, amp: 1.0 });

    // Minimal expressive face (two dot eyes + one mouth line)
    if (rFace > 0.05) {
      ctx.save();
      ctx.globalAlpha = rFace;
      const blinkPer = 3.2 + (seed % 3) * 0.7;
      const blink = ((t + seed * 0.4) % blinkPer) < 0.11;
      const exOff = headR * 0.24;
      const ey = headC[1] - headR * 0.08;
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(2, lw * 0.7);
      ctx.lineCap = "round";
      for (const sx of [-exOff, exOff + headR * 0.12]) {
        if (blink) {
          ctx.beginPath();
          ctx.moveTo(headC[0] + sx - 4, ey);
          ctx.lineTo(headC[0] + sx + 4, ey);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(headC[0] + sx, ey, Math.max(2.2, headR * 0.085), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const expr = opts.expr || "happy";
      const my = headC[1] + headR * 0.30;
      const mx = headC[0] + headR * 0.08;
      ctx.beginPath();
      if (expr === "happy") {
        ctx.arc(mx, my - headR * 0.12, headR * 0.28, 0.22 * Math.PI, 0.78 * Math.PI);
      } else if (expr === "worried" || expr === "slump") {
        ctx.arc(mx, my + headR * 0.22, headR * 0.26, 1.22 * Math.PI, 1.78 * Math.PI);
      } else if (expr === "surprised") {
        ctx.ellipse(mx, my + 2, headR * 0.14, headR * 0.18, 0, 0, Math.PI * 2);
      } else {
        ctx.moveTo(mx - headR * 0.22, my);
        ctx.lineTo(mx + headR * 0.22, my - (expr === "think" ? 3 : 0));
      }
      ctx.stroke();

      // Spot-colour accessory (hat | tie | scarf | bag) to distinguish figures
      const acc = opts.accessory;
      if (acc === "tie") {
        const tm = seg(sh[0], sh[1], torsoL * 0.45, 90 + P.lean);
        drawStroke(ctx, [sh, tm], { color: spot, width: lw * 1.7, prog: 1, wobble: false });
      } else if (acc === "scarf") {
        drawStroke(ctx, [[sh[0] - headR * 0.45, sh[1]], [sh[0] + headR * 0.45, sh[1] + 2]], { color: spot, width: lw * 2.0, prog: 1, wobble: false });
        drawStroke(ctx, [[sh[0] - headR * 0.25, sh[1]], [sh[0] - headR * 0.75, sh[1] + headR * 0.85]], { color: spot, width: lw * 1.5, prog: 1, seed: seed + 12 });
      } else if (acc === "hat") {
        drawStroke(ctx, [[headC[0] - headR * 1.1, headC[1] - headR * 0.78], [headC[0] + headR * 1.15, headC[1] - headR * 0.82]], { color: spot, width: lw * 1.3, prog: 1, wobble: false });
        drawStroke(ctx, [[headC[0] - headR * 0.65, headC[1] - headR * 0.82], [headC[0] - headR * 0.45, headC[1] - headR * 1.48], [headC[0] + headR * 0.55, headC[1] - headR * 1.44], [headC[0] + headR * 0.65, headC[1] - headR * 0.82]], { color: spot, width: lw * 1.15, prog: 1, seed: seed + 15 });
      } else if (acc === "bag") {
        const bx = lh[0], by = lh[1];
        ctx.strokeStyle = spot;
        ctx.lineWidth = lw * 1.05;
        ctx.strokeRect(bx - headR * 0.45, by, headR * 0.9, headR * 0.72);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Hand-inked thought or speech bubble (for tiny diagrams, not paragraphs)
  function drawThoughtBubble(ctx, x, y, w, h, prog = 1, drawContentFn = null, opts = {}) {
    const p = smooth(prog);
    if (p <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p);
    ctx.globalAlpha = p;
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      pts.push([Math.cos(a) * (w / 2), Math.sin(a) * (h / 2)]);
    }
    ctx.fillStyle = "rgba(244, 239, 228, 0.92)";
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fill();
    drawStroke(ctx, pts, { color: opts.color || PALETTE.ink, width: opts.width ?? 3.2, prog: p, seed: opts.seed || 29, amp: 1.5 });
    if (drawContentFn) drawContentFn(ctx, w, h, p);
    ctx.restore();
  }

  // Hand-lettered headline / label with optional ink underline or yellow highlighter
  function sText(ctx, text, x, y, size = 44, color = PALETTE.ink, opts = {}) {
    const reveal = clamp(opts.reveal ?? 1);
    if (reveal <= 0.01) return;
    ctx.save();
    ctx.font = `${opts.weight || 700} ${size}px "Caveat", "Noto Sans Sinhala", cursive, sans-serif`;
    ctx.textAlign = opts.align || "center";
    ctx.textBaseline = "middle";
    const tw = ctx.measureText(text).width;
    const leftX = ctx.textAlign === "left" ? x : (ctx.textAlign === "right" ? x - tw : x - tw / 2);

    if (opts.highlight) {
      drawHighlightSwipe(ctx, leftX - 8, y - size * 0.45, tw + 16, size * 0.92, reveal, opts.highlight === true ? PALETTE.yellow : opts.highlight);
    }

    ctx.globalAlpha = smooth(reveal);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);

    if (opts.underline) {
      drawStroke(ctx, [[leftX, y + size * 0.46], [leftX + tw, y + size * 0.44]], {
        color: opts.underline === true ? PALETTE.ink : opts.underline,
        width: Math.max(2.4, size * 0.075),
        prog: reveal,
        seed: text.length * 7 + 3,
      });
    }
    ctx.restore();
  }

  return {
    PALETTE,
    makePaper,
    drawPaper,
    drawStroke,
    drawHighlightSwipe,
    drawArrow,
    drawCircledNum,
    drawFigure,
    drawThoughtBubble,
    sText,
  };
})();

