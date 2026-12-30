// styles/ricks-clips.js — Style #24: Rick's Clips Style (2D Loose Hand-Drawn Bevel-Shaded Stick Characters in Lit Painterly/3D Worlds)
// Distilled from skills_main/rickslip master prompt.txt & Cartoon Shorts Kit (free)/rick-style-short
// Strict visual grammar:
//   - Slightly squashed hand-drawn white oval head, thick-to-thin dark ink (#1B1622, thinner on lit side)
//   - Top-light glossy highlight + soft lavender-blue side/chin bevel shadow gradient (flat 2D art, depth from shadow only)
//   - Colored chef-barrel torso outfit ONLY on upper body; bare black stick arms, hands & legs (no sleeves/pants covering limbs)
//   - 10 expressions (calm, shock, angry, happy, sleepy, sad, crying, scared, confused, laugh) + lip-sync chatter on 2s
//   - Works both standalone on Canvas 2D and as camera-facing shadow-casting 2D cards inside CARTOON3D worlds!
// Exposes: window.RICKS_CLIPS

window.RICKS_CLIPS = (function () {
  const PALETTE = {
    ink: "#1B1622",
    headLight: "#FFFFFF",
    headShadow: "rgba(146, 152, 212, 0.44)",
    bevelShadow: "rgba(116, 122, 188, 0.34)",
    warmRim: "rgba(255, 243, 206, 0.78)",
    violetShadow: "rgba(62, 54, 118, 0.34)",
    blush: "rgba(244, 143, 168, 0.45)",
    tongue: "#F07A94",
    mouth: "#4A1826",
    skyTop: "#3B7BC4",
    skyMid: "#87B9E6",
    skyHor: "#DCEEFF",
    nightTop: "#131C3A",
    nightMid: "#263B6A",
    nightHor: "#485E94",
    gold: "#F2C14E",
  };

  const ROLES = {
    narrator:  { torso: "#3A6EA5", accent: "#E2E8F0", hat: "none",     prop: "none" },
    king:      { torso: "#B92B3B", accent: "#F2C14E", hat: "crown",    prop: "scepter" },
    knight:    { torso: "#64748B", accent: "#CBD5E1", hat: "helmet",   prop: "none" },
    scientist: { torso: "#F1F5F9", accent: "#38BDF8", hat: "glasses",  prop: "none" },
    merchant:  { torso: "#C96A2B", accent: "#F2C14E", hat: "beret",    prop: "none" },
    farmer:    { torso: "#5A8A45", accent: "#D9A441", hat: "strawhat", prop: "none" },
    detective: { torso: "#8B6F4E", accent: "#3B2F2F", hat: "fedora",   prop: "none" },
    engineer:  { torso: "#D97706", accent: "#1E293B", hat: "cap",      prop: "none" },
    office:    { torso: "#334155", accent: "#E11D48", hat: "none",     prop: "none" },
  };

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

  // Hand-drawn slightly wonky oval path (never a geometric circle)
  function wonkyOvalPts(cx, cy, rx, ry, seed = 7, wob = 0.045, n = 32) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const jitter = 1 + wob * Math.sin(a * 3 + seed * 1.7) + (wob * 0.6) * Math.cos(a * 5 - seed * 2.3);
      pts.push([cx + Math.cos(a) * rx * jitter, cy + Math.sin(a) * ry * jitter]);
    }
    return pts;
  }

  function tracePoly(ctx, pts) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  }

  // Thick-to-thin brush outline: thinner on lit side, heavier on bottom-right shadow side
  function brushOutline(ctx, pts, baseW, lightDir = -1) {
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      // Outward normal
      const nx = dy / len, ny = -dx / len;
      // Shadow side weight: light from top-left (-1) -> heavy bottom-right (+x, +y)
      const shadowDot = nx * (-lightDir * 0.72) + ny * 0.68;
      const mult = 0.62 + 0.62 * clamp((shadowDot + 1) * 0.5);
      ctx.lineWidth = baseW * mult;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw bare black stick limb (slightly curved Bezier, consistent Rick's Clips thickness)
  function stickLimb(ctx, ax, ay, kx, ky, bx, by, lw) {
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(kx, ky, bx, by);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw a Rick's Clips 2D character:
   * - Feet planted at (x, y), total height = `height` px
   * - `role`: narrator | king | knight | scientist | merchant | farmer | detective | engineer | office (or custom object)
   * - `expr`: calm | shock | angry | happy | sleepy | sad | crying | scared | confused | laugh
   * - `pose`: stand | point | shrug | wave | walk | run | panic | think
   * - `lightDir`: -1 (key light from left, default) or +1 (key light from right)
   * - `chatter`: true -> animates mouth chatter on 2s (12fps stepped lip-sync feel)
   */
  function drawCharacter(ctx, x, y, height = 340, t = 0, opts = {}) {
    const seed = opts.seed ?? 3;
    const roleCfg = typeof opts.role === "object" ? opts.role : (ROLES[opts.role] || ROLES.narrator);
    const torsoCol = opts.torso || roleCfg.torso;
    const accentCol = opts.accent || roleCfg.accent;
    const hat = opts.hat || roleCfg.hat || "none";
    const expr = opts.expr || "calm";
    const pose = opts.pose || "stand";
    const lightDir = opts.lightDir ?? -1; // -1 = light from left, +1 = light from right
    const flip = opts.flip ? -1 : 1;

    // Continuous living motion (breath, subtle sway, natural blink every 2.4-4.2s)
    const H = height;
    const u = H / 100;
    const breath = Math.sin(t * 2.7 + seed) * 0.9 * u;
    const sway = Math.sin(t * 1.5 + seed * 1.9) * 0.025;
    const walkPh = (pose === "walk" || pose === "run") ? t * (pose === "run" ? 9.5 : 5.4) : 0;
    const walkStep = (pose === "walk" || pose === "run") ? Math.sin(walkPh) : 0;
    const walkLift = (pose === "walk" || pose === "run") ? Math.abs(Math.cos(walkPh)) * 2.6 * u : 0;

    const blinkPer = 2.6 + (seed % 4) * 0.55;
    const blinkPh = ((t + seed * 0.9) % blinkPer + blinkPer) % blinkPer;
    const blinking = blinkPh < 0.10;

    // Chatter on 2s (12 steps/sec) for expressive Rick's Clips VO lip-sync
    const chatterStep = opts.chatter ? Math.floor(t * 12 + seed) % 4 : 0;

    const hipY = -36 * u - walkLift;
    const torsoTopY = -66 * u + breath - walkLift;
    const headCY = -81 * u + breath * 1.15 - walkLift;
    const headRX = 16.5 * u;
    const headRY = 14.5 * u; // slightly squashed oval!
    const outlineW = Math.max(2.6, 1.55 * u);
    const limbW = Math.max(3.0, 2.05 * u);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);

    // 1. Soft violet-blue ground shadow (never harsh black or brown)
    if (opts.shadow !== false) {
      ctx.save();
      ctx.fillStyle = PALETTE.violetShadow;
      ctx.beginPath();
      ctx.ellipse(-lightDir * 4 * u, 1.5 * u, 16 * u, 3.8 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Bare black stick legs (strict rule: never covered with pants!)
    const lx = -6.5 * u, rx = 6.5 * u;
    const lFootX = lx - walkStep * 11 * u;
    const rFootX = rx + walkStep * 11 * u;
    const lFootY = -Math.max(0, -walkStep) * 6 * u;
    const rFootY = -Math.max(0, walkStep) * 6 * u;
    stickLimb(ctx, lx, hipY, lx - 2 * u + walkStep * 3 * u, hipY * 0.5, lFootX, lFootY, limbW);
    stickLimb(ctx, rx, hipY, rx + 2 * u - walkStep * 3 * u, hipY * 0.5, rFootX, rFootY, limbW);
    // Tiny stick feet ticks
    stickLimb(ctx, lFootX, lFootY, lFootX + 2.5 * u, lFootY, lFootX + 5.2 * u, lFootY, limbW * 0.92);
    stickLimb(ctx, rFootX, rFootY, rFootX + 2.5 * u, rFootY, rFootX + 5.2 * u, rFootY, limbW * 0.92);

    // 3. Upper-body pivot (gentle living sway)
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(sway);
    ctx.translate(0, -hipY);

    // 4. Bare black stick arms (behind torso; strict rule: bare black lines!)
    const shY = torsoTopY + 5 * u;
    const shL = -10.5 * u, shR = 10.5 * u;
    if (pose === "wave") {
      const wv = Math.sin(t * 9 + seed) * 6 * u;
      stickLimb(ctx, shL, shY, shL - 7 * u, shY + 12 * u, shL - 4 * u, shY + 23 * u, limbW * 0.92);
      stickLimb(ctx, shR, shY, shR + 10 * u, shY - 5 * u, shR + 13 * u + wv, shY - 18 * u, limbW * 0.92);
    } else if (pose === "point") {
      stickLimb(ctx, shL, shY, shL - 6 * u, shY + 12 * u, shL - 3 * u, shY + 22 * u, limbW * 0.92);
      stickLimb(ctx, shR, shY, shR + 11 * u, shY + 1 * u, shR + 23 * u, shY - 3 * u, limbW * 0.92);
    } else if (pose === "panic" || pose === "shrug") {
      const lift = pose === "panic" ? -19 * u : -6 * u;
      stickLimb(ctx, shL, shY, shL - 10 * u, shY - 2 * u, shL - 15 * u, shY + lift, limbW * 0.92);
      stickLimb(ctx, shR, shY, shR + 10 * u, shY - 2 * u, shR + 15 * u, shY + lift, limbW * 0.92);
    } else if (pose === "think") {
      stickLimb(ctx, shL, shY, shL - 7 * u, shY + 11 * u, shL - 2 * u, shY + 20 * u, limbW * 0.92);
      stickLimb(ctx, shR, shY, shR + 11 * u, shY + 6 * u, 6 * u, headCY + 10 * u, limbW * 0.92);
    } else {
      const armSw = walkStep * 7 * u;
      stickLimb(ctx, shL, shY, shL - 6 * u - armSw * 0.4, shY + 11 * u, shL - 5 * u - armSw, shY + 22 * u, limbW * 0.92);
      stickLimb(ctx, shR, shY, shR + 6 * u + armSw * 0.4, shY + 11 * u, shR + 5 * u + armSw, shY + 22 * u, limbW * 0.92);
    }

    // 5. Chef-barrel Torso Outfit (strictly ends at the hips!)
    const torsoPts = wonkyOvalPts(0, (torsoTopY + hipY) / 2, 12.2 * u, 16.2 * u, seed + 19, 0.055, 28);
    ctx.save();
    tracePoly(ctx, torsoPts);
    ctx.fillStyle = torsoCol;
    ctx.fill();
    ctx.clip();
    // Lit rim highlight + opposite violet-blue shadow gradient on torso
    const tGrad = ctx.createLinearGradient(lightDir * 14 * u, torsoTopY, -lightDir * 14 * u, hipY);
    tGrad.addColorStop(0, PALETTE.warmRim);
    tGrad.addColorStop(0.28, "rgba(255,255,255,0)");
    tGrad.addColorStop(0.65, "rgba(60,52,115,0)");
    tGrad.addColorStop(1, "rgba(44,38,94,0.42)");
    ctx.fillStyle = tGrad;
    ctx.fillRect(-18 * u, torsoTopY - 4 * u, 36 * u, 38 * u);
    // Collar / lapel accent + buttons
    ctx.fillStyle = accentCol;
    ctx.beginPath();
    ctx.moveTo(-5.5 * u, torsoTopY - 1 * u);
    ctx.lineTo(0, torsoTopY + 8 * u);
    ctx.lineTo(5.5 * u, torsoTopY - 1 * u);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(0, torsoTopY + (11 + i * 6.5) * u, 1.15 * u, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    brushOutline(ctx, torsoPts, outlineW, lightDir);

    // 6. Slightly Squashed White Hand-Drawn Head + Top-Light & Lavender-Blue Bevel Shading
    const headPts = wonkyOvalPts(0, headCY, headRX, headRY, seed + 7, 0.042, 32);
    ctx.save();
    tracePoly(ctx, headPts);
    ctx.fillStyle = PALETTE.headLight;
    ctx.fill();
    ctx.clip();

    // Side soft lavender-blue shadow gradient (flat 2D depth from shading ONLY!)
    const sideGrad = ctx.createLinearGradient(lightDir * headRX, headCY, -lightDir * headRX, headCY);
    sideGrad.addColorStop(0, "rgba(255,255,255,0)");
    sideGrad.addColorStop(0.55, "rgba(146,152,212,0)");
    sideGrad.addColorStop(1, PALETTE.headShadow);
    ctx.fillStyle = sideGrad;
    ctx.fillRect(-headRX - 4, headCY - headRY - 4, headRX * 2 + 8, headRY * 2 + 8);

    // Top-light glossy highlight + bottom chin/jaw bevel shadow
    const topGrad = ctx.createLinearGradient(0, headCY - headRY, 0, headCY + headRY);
    topGrad.addColorStop(0, "rgba(255,255,255,0.65)");
    topGrad.addColorStop(0.52, "rgba(255,255,255,0)");
    topGrad.addColorStop(1, PALETTE.bevelShadow);
    ctx.fillStyle = topGrad;
    ctx.fillRect(-headRX - 4, headCY - headRY - 4, headRX * 2 + 8, headRY * 2 + 8);

    // Optional soft pink cheek blush
    if (opts.blush || expr === "happy" || expr === "laugh") {
      ctx.fillStyle = PALETTE.blush;
      ctx.beginPath();
      ctx.ellipse(-8.5 * u, headCY + 3.2 * u, 2.8 * u, 1.7 * u, 0, 0, Math.PI * 2);
      ctx.ellipse(8.5 * u, headCY + 3.2 * u, 2.8 * u, 1.7 * u, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    brushOutline(ctx, headPts, outlineW, lightDir);

    // 7. Face Expression Library (10 expressions + chatter on 2s)
    const eyeY = headCY - 1.2 * u;
    const exL = -5.2 * u, exR = 5.6 * u; // slightly asymmetrical!
    const mouthY = headCY + 5.6 * u;
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.fillStyle = PALETTE.ink;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Eyes
    if (blinking || expr === "sleepy") {
      ctx.lineWidth = 1.45 * u;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 0.5 * u, 3.0 * u, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    } else if (expr === "happy" || expr === "laugh") {
      ctx.lineWidth = 1.45 * u;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 1.2 * u, 3.1 * u, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    } else if (expr === "crying") {
      ctx.lineWidth = 1.35 * u;
      for (const [ex, s] of [[exL, 1], [exR, -1]]) {
        ctx.beginPath();
        ctx.moveTo(ex - 2.4 * u * s, eyeY - 1.8 * u);
        ctx.lineTo(ex + 2.0 * u * s, eyeY);
        ctx.lineTo(ex - 2.4 * u * s, eyeY + 1.8 * u);
        ctx.stroke();
        // Tear streams
        ctx.strokeStyle = "#5BA4E5";
        ctx.lineWidth = 1.25 * u;
        ctx.beginPath();
        ctx.moveTo(ex, eyeY + 2.5 * u);
        ctx.lineTo(ex - 0.6 * u * s, eyeY + 9.5 * u);
        ctx.stroke();
        ctx.strokeStyle = PALETTE.ink;
      }
    } else if (expr === "shock" || expr === "scared") {
      const shake = expr === "scared" ? Math.sin(t * 42) * 0.6 * u : 0;
      ctx.lineWidth = 1.35 * u;
      for (const ex of [exL, exR]) {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(ex, eyeY, 3.3 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.ink;
        ctx.beginPath();
        ctx.arc(ex + shake, eyeY, 1.05 * u, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Calm / Angry / Sad / Confused: half-lidded or dot eyes + brows
      ctx.fillStyle = PALETTE.ink;
      for (const ex of [exL, exR]) {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 0.5 * u, 1.55 * u, 0, Math.PI * 2);
        ctx.fill();
        if (expr === "calm") {
          ctx.lineWidth = 1.15 * u;
          ctx.beginPath();
          ctx.moveTo(ex - 3.0 * u, eyeY - 1.1 * u);
          ctx.lineTo(ex + 3.0 * u, eyeY - 1.1 * u);
          ctx.stroke();
        }
      }
    }

    // Eyebrows
    ctx.lineWidth = (expr === "angry" ? 1.85 : 1.15) * u;
    if (expr === "angry") {
      ctx.beginPath(); ctx.moveTo(exL - 3.2 * u, eyeY - 4.4 * u); ctx.lineTo(exL + 2.8 * u, eyeY - 2.0 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR + 3.2 * u, eyeY - 4.4 * u); ctx.lineTo(exR - 2.8 * u, eyeY - 2.0 * u); ctx.stroke();
    } else if (expr === "sad" || expr === "crying") {
      ctx.beginPath(); ctx.moveTo(exL - 3.0 * u, eyeY - 2.4 * u); ctx.lineTo(exL + 2.6 * u, eyeY - 4.6 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR + 3.0 * u, eyeY - 2.4 * u); ctx.lineTo(exR - 2.6 * u, eyeY - 4.6 * u); ctx.stroke();
    } else if (expr === "shock" || expr === "scared") {
      ctx.beginPath(); ctx.arc(exL, eyeY - 3.2 * u, 3.0 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(exR, eyeY - 3.2 * u, 3.0 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === "confused") {
      ctx.beginPath(); ctx.moveTo(exL - 2.8 * u, eyeY - 4.6 * u); ctx.lineTo(exL + 2.6 * u, eyeY - 5.2 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR - 2.6 * u, eyeY - 2.4 * u); ctx.lineTo(exR + 2.8 * u, eyeY - 2.8 * u); ctx.stroke();
    } else if (expr === "calm") {
      ctx.beginPath(); ctx.moveTo(exL - 2.6 * u, eyeY - 3.8 * u); ctx.lineTo(exL + 2.4 * u, eyeY - 3.8 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exR - 2.4 * u, eyeY - 3.8 * u); ctx.lineTo(exR + 2.6 * u, eyeY - 3.8 * u); ctx.stroke();
    }

    // Mouth (with optional VO chatter on 2s!)
    ctx.lineWidth = 1.35 * u;
    if (opts.chatter && (chatterStep === 1 || chatterStep === 3)) {
      ctx.fillStyle = PALETTE.mouth;
      ctx.beginPath();
      ctx.ellipse(0.4 * u, mouthY, 3.6 * u, (chatterStep === 1 ? 2.5 : 1.7) * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === "laugh" || expr === "angry") {
      ctx.fillStyle = PALETTE.mouth;
      ctx.beginPath();
      ctx.ellipse(0.3 * u, mouthY + 0.5 * u, 4.4 * u, 3.2 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.tongue;
      ctx.beginPath();
      ctx.ellipse(0.3 * u, mouthY + 2.1 * u, 2.5 * u, 1.3 * u, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expr === "shock") {
      ctx.fillStyle = PALETTE.mouth;
      ctx.beginPath();
      ctx.ellipse(0.3 * u, mouthY + 0.4 * u, 2.3 * u, 2.8 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === "happy") {
      ctx.beginPath();
      ctx.arc(0.3 * u, mouthY - 1.5 * u, 3.6 * u, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else if (expr === "sad" || expr === "crying") {
      ctx.beginPath();
      ctx.arc(0.3 * u, mouthY + 2.4 * u, 3.2 * u, 1.2 * Math.PI, 1.8 * Math.PI);
      ctx.stroke();
    } else if (expr === "scared") {
      ctx.beginPath();
      ctx.moveTo(-3.4 * u, mouthY);
      ctx.quadraticCurveTo(-1.2 * u, mouthY - 1.6 * u, 0, mouthY);
      ctx.quadraticCurveTo(1.6 * u, mouthY + 1.6 * u, 3.4 * u, mouthY);
      ctx.stroke();
    } else if (expr === "confused") {
      ctx.beginPath();
      ctx.moveTo(-2.6 * u, mouthY + 0.6 * u);
      ctx.lineTo(2.8 * u, mouthY - 0.8 * u);
      ctx.stroke();
    } else {
      // Calm tiny flat mouth
      ctx.beginPath();
      ctx.moveTo(-2.6 * u, mouthY);
      ctx.lineTo(2.8 * u, mouthY);
      ctx.stroke();
    }

    // Emotion micro-extras (sweat drop on scared, '?' on confused)
    if (expr === "scared") {
      ctx.fillStyle = "#7DD3FC";
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.0 * u;
      ctx.beginPath();
      ctx.moveTo(headRX * 0.72, headCY - 8 * u);
      ctx.quadraticCurveTo(headRX * 0.96, headCY - 3 * u, headRX * 0.72, headCY - 2 * u);
      ctx.quadraticCurveTo(headRX * 0.48, headCY - 3 * u, headRX * 0.72, headCY - 8 * u);
      ctx.fill();
      ctx.stroke();
    } else if (expr === "confused") {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `900 ${Math.round(8.5 * u)}px "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("?", headRX + 4 * u, headCY - 9 * u);
    }
    ctx.restore();

    // 8. Role Hat / Crown / Glasses (painted with Rick's Clips lacquer/gold glint!)
    if (hat === "crown") {
      const cy = headCY - headRY + 2 * u;
      const pts = [[-9 * u, cy], [-10 * u, cy - 10 * u], [-4 * u, cy - 5 * u], [0, cy - 12 * u], [4 * u, cy - 5 * u], [10 * u, cy - 10 * u], [9 * u, cy]];
      tracePoly(ctx, pts);
      ctx.fillStyle = PALETTE.gold;
      ctx.fill();
      brushOutline(ctx, pts, outlineW * 0.85, lightDir);
      // Small sparkle glint
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(-4.5 * u, cy - 8 * u, 1.3 * u, 0, Math.PI * 2); ctx.fill();
    } else if (hat === "cap" || hat === "fedora" || hat === "strawhat") {
      const cy = headCY - headRY + 3 * u;
      const col = hat === "strawhat" ? "#E2C06C" : (hat === "fedora" ? "#4A3C31" : accentCol);
      const brim = [[-15 * u, cy], [15 * u, cy], [14 * u, cy + 3 * u], [-14 * u, cy + 3 * u]];
      const dome = [[-10 * u, cy], [-8 * u, cy - 8.5 * u], [8 * u, cy - 8.5 * u], [10 * u, cy]];
      tracePoly(ctx, dome); ctx.fillStyle = col; ctx.fill(); brushOutline(ctx, dome, outlineW * 0.8, lightDir);
      tracePoly(ctx, brim); ctx.fillStyle = col; ctx.fill(); brushOutline(ctx, brim, outlineW * 0.8, lightDir);
    } else if (hat === "glasses") {
      ctx.save();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.25 * u;
      ctx.beginPath(); ctx.arc(exL, eyeY, 4.3 * u, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(exR, eyeY, 4.3 * u, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exL + 4.3 * u, eyeY); ctx.lineTo(exR - 4.3 * u, eyeY); ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end upper body sway
    ctx.restore();
  }

  /**
   * Wrap a Rick's Clips character into a CARTOON3D actor object so it acts as a
   * flat camera-parallel shadow-casting 2D card inside any Three.js 3D scene!
   */
  function makeCardActor(id, x, y, z, s, t, opts = {}) {
    const q = (v, n = 1) => Math.round(v * 10 ** n) / 10 ** n;
    const step2s = opts.chatter ? Math.floor(t * 12) % 4 : 0;
    const key = ["rick", id, opts.role || "narrator", opts.expr || "calm", opts.pose || "stand", step2s, q(t, 1)].join("|");
    return {
      x, y, z, s,
      ground: opts.ground ?? y,
      flip: !!opts.flip,
      pull: opts.pull ?? 0.35,
      key,
      draw(pen) {
        drawCharacter(pen.g, 300, 975, 920, t, { ...opts, shadow: false });
      },
    };
  }

  /**
   * Rick's Clips Painterly 2D Lit Backdrop (one clear key light, drifting painted clouds,
   * textured horizon hills, violet-blue shadows, and floating sunlit dust motes).
   */
  function drawBackdrop(ctx, W, H_, t = 0, opts = {}) {
    const night = !!opts.night;
    const gr = ctx.createLinearGradient(0, 0, 0, H_ * 0.72);
    gr.addColorStop(0, night ? PALETTE.nightTop : PALETTE.skyTop);
    gr.addColorStop(0.55, night ? PALETTE.nightMid : PALETTE.skyMid);
    gr.addColorStop(1, night ? PALETTE.nightHor : PALETTE.skyHor);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H_);

    // Soft key sun/moon glow on the left (consistent one-key-light rule!)
    const sunX = W * 0.16, sunY = H_ * 0.18;
    const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, W * 0.32);
    sg.addColorStop(0, night ? "rgba(220,238,255,0.45)" : "rgba(255,248,214,0.62)");
    sg.addColorStop(1, "rgba(255,248,214,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, H_);

    // Drifting clouds (never a flat sky!)
    ctx.save();
    ctx.fillStyle = night ? "rgba(140,165,215,0.22)" : "rgba(255,255,255,0.84)";
    for (let i = 0; i < 4; i++) {
      const cx = ((W * (0.15 + i * 0.28) + t * (12 + i * 4)) % (W + 260)) - 130;
      const cy = H_ * (0.13 + (i % 2) * 0.10);
      const r = Math.min(W, H_) * (0.065 + (i % 3) * 0.015);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy + r * 0.12, r * 0.78, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.85, cy + r * 0.18, r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Distant stylized soft hills (gentle curves, zero pyramid cones!)
    const groundY = H_ * 0.68;
    ctx.fillStyle = night ? "#233252" : "#6D9C63";
    ctx.beginPath();
    ctx.moveTo(0, groundY + 12);
    ctx.quadraticCurveTo(W * 0.26, groundY - 64, W * 0.56, groundY - 12);
    ctx.quadraticCurveTo(W * 0.82, groundY - 54, W, groundY - 6);
    ctx.lineTo(W, H_);
    ctx.lineTo(0, H_);
    ctx.closePath();
    ctx.fill();

    // Lit foreground ground plane with warm sunlight gradient
    const gg = ctx.createLinearGradient(0, groundY, W, H_);
    gg.addColorStop(0, night ? "#1D2842" : "#7AA856");
    gg.addColorStop(1, night ? "#12182B" : "#4E7843");
    ctx.fillStyle = gg;
    ctx.fillRect(0, groundY, W, H_ - groundY);

    // Floating sunlit dust motes (ambient life — never a frozen frame!)
    const r = rng(42);
    ctx.fillStyle = night ? "rgba(210,230,255,0.28)" : "rgba(255,248,210,0.45)";
    for (let i = 0; i < 18; i++) {
      const mx = (r() * W + t * (8 + r() * 12)) % W;
      const my = r() * H_ * 0.82 + Math.sin(t * 1.6 + i) * 10;
      ctx.beginPath();
      ctx.arc(mx, my, 1.8 + r() * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Rick's Clips "Move-Land-Hold" eased camera curve (smootherstep per segment, repeated key = hold).
   * Keys: [{ t, x, y, zoom }] (2D) or [{ t, pos, look, fov }] (3D).
   */
  function easeMoveLandHold(keys, t) {
    if (!keys || !keys.length) return {};
    if (t <= keys[0].t) return { ...keys[0] };
    if (t >= keys[keys.length - 1].t) return { ...keys[keys.length - 1] };
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = smooth((t - a.t) / Math.max(1e-5, b.t - a.t));
        const out = {};
        for (const k of Object.keys(a)) {
          if (k === "t") continue;
          if (Array.isArray(a[k])) out[k] = a[k].map((v, j) => lerp(v, b[k][j], u));
          else if (typeof a[k] === "number") out[k] = lerp(a[k], b[k], u);
          else out[k] = a[k];
        }
        return out;
      }
    }
    return { ...keys[keys.length - 1] };
  }

  return {
    PALETTE,
    ROLES,
    drawCharacter,
    makeCardActor,
    drawBackdrop,
    easeMoveLandHold,
  };
})();

