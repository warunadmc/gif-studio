// template/shapes.js — Reusable watercolor explainer shapes & UI primitives
// Depends on: template/watercolor-base.js (window.WC)

(function () {
  const INK = "#2b2623";

  const _washCache = new Map();

  function softWash(ctx, x, y, r, color, alpha = 0.16, seed = 1) {
    if (r <= 1) return;
    if (window.WC && typeof WC.exWash === "function" && typeof WC.blob === "function") {
      const rr = Math.round(r);
      const key = `${rr}|${color}|${Number(alpha).toFixed(3)}|${seed}`;
      let cv = _washCache.get(key);
      if (!cv) {
        const pad = Math.ceil(rr * 0.45) + 8;
        const size = (rr + pad) * 2;
        cv = document.createElement("canvas");
        cv.width = size;
        cv.height = size;
        const c = cv.getContext("2d");
        WC.exWash(c, WC.blob(size / 2, size / 2, rr, rr, seed), color, {
          layers: 18,
          alpha: Math.max(0.01, alpha / 8),
          amt: 0.14,
          depth: 3,
          seed,
        });
        if (_washCache.size > 160) _washCache.clear();
        _washCache.set(key, cv);
      }
      ctx.drawImage(cv, x - cv.width / 2, y - cv.height / 2);
    } else {
      ctx.save();
      ctx.globalAlpha *= alpha;
      const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, "rgba(246,241,230,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function pencilPath(ctx, drawFn, color = INK, width = 3) {
    if (window.WC && typeof WC.pencil === "function") {
      WC.pencil(ctx, drawFn, color, width);
    } else {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      drawFn();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Smooth spring/overshoot pop-in (0 -> ~1.08 -> 1)
  function popScale(p) {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  }

  function drawPadlock(ctx, x, y, s, color, isOpen = false, seed = 11) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, s * 0.2, s * 0.58, color, 0.22, seed);

    // Shackle
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(3, s * 0.11);
    ctx.lineCap = "round";
    ctx.beginPath();
    if (isOpen) {
      ctx.arc(s * 0.08, -s * 0.34, s * 0.26, Math.PI * 0.95, Math.PI * 1.98, false);
    } else {
      ctx.arc(0, -s * 0.22, s * 0.26, Math.PI, 0, false);
      ctx.lineTo(s * 0.26, -s * 0.02);
      ctx.moveTo(-s * 0.26, -s * 0.22);
      ctx.lineTo(-s * 0.26, -s * 0.02);
    }
    ctx.stroke();

    // Body
    ctx.fillStyle = "rgba(246, 241, 230, 0.78)";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.08);
    ctx.beginPath();
    ctx.roundRect(-s * 0.42, -s * 0.04, s * 0.84, s * 0.68, s * 0.12);
    ctx.fill();
    ctx.stroke();

    // Keyhole
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, s * 0.24, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-s * 0.035, s * 0.26, s * 0.07, s * 0.18);
    ctx.restore();
  }

  function drawKey(ctx, x, y, s, color = "#d8a84e", angle = 0, seed = 17) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    softWash(ctx, 0, 0, s * 0.7, color, 0.18, seed);

    // Bow (handle ring)
    ctx.strokeStyle = color;
    ctx.fillStyle = "rgba(246, 241, 230, 0.72)";
    ctx.lineWidth = Math.max(3, s * 0.12);
    ctx.beginPath();
    ctx.arc(-s * 0.45, 0, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shaft + teeth
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(3, s * 0.1);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-s * 0.19, 0);
    ctx.lineTo(s * 0.62, 0);
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.34, s * 0.20);
    ctx.moveTo(s * 0.54, 0);
    ctx.lineTo(s * 0.54, s * 0.16);
    ctx.stroke();
    ctx.restore();
  }

  function drawEnvelope(ctx, x, y, w, h, color = "#24344d", seed = 21) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, 0, Math.max(w, h) * 0.65, "#d8a84e", 0.14, seed);
    ctx.fillStyle = "rgba(255, 250, 240, 0.92)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(0, h * 0.08);
    ctx.lineTo(w / 2, -h / 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawMagnifier(ctx, x, y, r, color = "#a8383b") {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#8f4e2a";
    ctx.lineWidth = Math.max(6, r * 0.24);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(r * 0.72, r * 0.72);
    ctx.lineTo(r * 1.55, r * 1.55);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(4, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawShield(ctx, x, y, s, color = "#3f704d", seed = 33) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, 0, s * 0.72, color, 0.20, seed);
    ctx.fillStyle = "rgba(246, 241, 230, 0.85)";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.56);
    ctx.lineTo(s * 0.46, -s * 0.36);
    ctx.quadraticCurveTo(s * 0.46, s * 0.24, 0, s * 0.62);
    ctx.quadraticCurveTo(-s * 0.46, s * 0.24, -s * 0.46, -s * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawNoteCard(ctx, x, y, w, h, color = "#8f4e2a", seed = 44) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, 0, Math.max(w, h) * 0.58, "#d8a84e", 0.12, seed);
    ctx.fillStyle = "rgba(255, 251, 242, 0.88)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 14);
    ctx.fill();
    ctx.stroke();

    // Small translucent "paper tape" strip at top center
    ctx.fillStyle = "rgba(216, 168, 78, 0.45)";
    ctx.fillRect(-w * 0.16, -h / 2 - 12, w * 0.32, 22);
    ctx.restore();
  }

  function drawArrow(ctx, x1, y1, x2, y2, prog = 1, color = "#8f4e2a", width = 6, dashed = false) {
    if (prog <= 0.01) return;
    const cx = x1 + (x2 - x1) * prog;
    const cy = y1 + (y2 - y1) * prog;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    if (prog > 0.15) {
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - Math.cos(a - 0.5) * 18, cy - Math.sin(a - 0.5) * 18);
      ctx.lineTo(cx - Math.cos(a + 0.5) * 18, cy - Math.sin(a + 0.5) * 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawArcArrow(ctx, cx, cy, r, aStart, aEnd, prog, color, ccw = false) {
    if (prog <= 0.01) return;
    const curEnd = aStart + (aEnd - aStart) * prog;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, aStart, curEnd, ccw);
    ctx.stroke();

    const tx = cx + Math.cos(curEnd) * r;
    const ty = cy + Math.sin(curEnd) * r;
    const dir = ccw ? -1 : 1;
    const tang = curEnd + dir * Math.PI / 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - Math.cos(tang - 0.5) * 20, ty - Math.sin(tang - 0.5) * 20);
    ctx.lineTo(tx - Math.cos(tang + 0.5) * 20, ty - Math.sin(tang + 0.5) * 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawModularClock(ctx, cx, cy, R, n, tickProg = 1, activeTicks = [], majorSet = new Set([0, 2, 11, 22, 29])) {
    ctx.save();
    softWash(ctx, cx, cy, R * 1.12, "#d8a84e", 0.14, 41);
    pencilPath(ctx, () => {
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
    }, INK, 3.5);

    const count = Math.floor(n * Math.max(0, Math.min(1, tickProg)));
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const isMaj = majorSet.has(i);
      const r0 = isMaj ? R - 18 : R - 10;
      const r1 = isMaj ? R + 10 : R + 5;
      ctx.strokeStyle = isMaj ? "#24344d" : "rgba(43,38,35,0.45)";
      ctx.lineWidth = isMaj ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();

      if (isMaj) {
        const lx = cx + Math.cos(a) * (R + 34);
        const ly = cy + Math.sin(a) * (R + 34);
        ctx.save();
        ctx.font = `700 26px "Caveat", serif`;
        ctx.fillStyle = activeTicks.includes(i) ? "#a8383b" : "#24344d";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i), lx, ly);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawPerson(ctx, x, y, s, color = "#24344d", seed = 51) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, 0, s * 0.72, color, 0.16, seed);
    ctx.fillStyle = "rgba(246, 241, 230, 0.85)";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.09);
    ctx.beginPath();
    ctx.arc(0, -s * 0.34, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.48);
    ctx.quadraticCurveTo(-s * 0.42, -s * 0.02, 0, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.02, s * 0.42, s * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawServer(ctx, x, y, w, h, color = "#2c6f91", seed = 55) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, 0, Math.max(w, h) * 0.65, color, 0.16, seed);
    const rows = 3;
    const gap = h * 0.08;
    const rh = (h - gap * (rows - 1)) / rows;
    for (let i = 0; i < rows; i++) {
      const ry = -h / 2 + i * (rh + gap);
      ctx.fillStyle = "rgba(246, 241, 230, 0.88)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-w / 2, ry, w, rh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i === 0 ? "#3f704d" : "#d8a84e";
      ctx.beginPath();
      ctx.arc(-w / 2 + 16, ry + rh / 2, Math.max(3, rh * 0.16), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(43, 38, 35, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, ry + rh / 2);
      ctx.lineTo(w / 2 - 14, ry + rh / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawChip(ctx, x, y, s, color = "#24344d", seed = 61) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, 0, s * 0.78, color, 0.18, seed);
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(2, s * 0.06);
    for (let i = -1; i <= 1; i++) {
      const p = i * s * 0.22;
      ctx.beginPath();
      ctx.moveTo(p, -s * 0.56); ctx.lineTo(p, -s * 0.36);
      ctx.moveTo(p, s * 0.36); ctx.lineTo(p, s * 0.56);
      ctx.moveTo(-s * 0.56, p); ctx.lineTo(-s * 0.36, p);
      ctx.moveTo(s * 0.36, p); ctx.lineTo(s * 0.56, p);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(246, 241, 230, 0.9)";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.08);
    ctx.beginPath();
    ctx.roundRect(-s * 0.38, -s * 0.38, s * 0.76, s * 0.76, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#d8a84e";
    ctx.lineWidth = 2;
    ctx.strokeRect(-s * 0.18, -s * 0.18, s * 0.36, s * 0.36);
    ctx.restore();
  }

  function drawGlobe(ctx, x, y, r, color = "#2c6f91", seed = 67) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, 0, r * 1.18, color, 0.16, seed);
    ctx.fillStyle = "rgba(246, 241, 230, 0.68)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.48, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
    ctx.moveTo(-r * 0.86, -r * 0.5); ctx.lineTo(r * 0.86, -r * 0.5);
    ctx.moveTo(-r * 0.86, r * 0.5); ctx.lineTo(r * 0.86, r * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawWarning(ctx, x, y, s, color = "#a8383b", seed = 71) {
    ctx.save();
    ctx.translate(x, y);
    softWash(ctx, 0, s * 0.08, s * 0.72, color, 0.20, seed);
    ctx.fillStyle = "rgba(255, 248, 240, 0.9)";
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.09);
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.lineTo(s * 0.55, s * 0.45);
    ctx.lineTo(-s * 0.55, s * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.1);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.18);
    ctx.lineTo(0, s * 0.14);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, s * 0.3, Math.max(3, s * 0.06), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCheck(ctx, x, y, s, color = "#3f704d", prog = 1) {
    if (prog <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(4, s * 0.16);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, 0);
    if (prog < 0.45) {
      const p = prog / 0.45;
      ctx.lineTo(-s * 0.42 + s * 0.32 * p, s * 0.32 * p);
    } else {
      ctx.lineTo(-s * 0.1, s * 0.32);
      const p = (prog - 0.45) / 0.55;
      ctx.lineTo(-s * 0.1 + s * 0.56 * p, s * 0.32 - s * 0.68 * p);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCross(ctx, x, y, s, color = "#a8383b") {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(4, s * 0.16);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, -s * 0.34); ctx.lineTo(s * 0.34, s * 0.34);
    ctx.moveTo(s * 0.34, -s * 0.34); ctx.lineTo(-s * 0.34, s * 0.34);
    ctx.stroke();
    ctx.restore();
  }

  function drawBadge(ctx, x, y, label, bg = "#24344d", fg = "#fdfaf3", fontSize = 30) {
    ctx.save();
    ctx.font = `700 ${fontSize}px "Caveat", serif`;
    const w = Math.max(64, ctx.measureText(label).width + 36);
    const h = fontSize + 20;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y + 1);
    ctx.restore();
  }

  function drawSparkle(ctx, x, y, r, color = "#d8a84e") {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const aMid = a + Math.PI / 4;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(aMid) * r * 0.25, Math.sin(aMid) * r * 0.25);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCurvedArrow(ctx, x1, y1, cpx, cpy, x2, y2, prog = 1, color = "#8f4e2a", width = 5) {
    if (prog <= 0.01) return;
    const t = Math.max(0, Math.min(1, prog));
    const qx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cpx + t * t * x2;
    const qy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cpy + t * t * y2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const steps = 24;
    for (let i = 1; i <= Math.ceil(steps * t); i++) {
      const u = (i / steps) * t;
      const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cpx + u * u * x2;
      const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cpy + u * u * y2;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    if (t > 0.15) {
      const dx = 2 * (1 - t) * (cpx - x1) + 2 * t * (x2 - cpx);
      const dy = 2 * (1 - t) * (cpy - y1) + 2 * t * (y2 - cpy);
      const a = Math.atan2(dy, dx);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.lineTo(qx - Math.cos(a - 0.5) * 16, qy - Math.sin(a - 0.5) * 16);
      ctx.lineTo(qx - Math.cos(a + 0.5) * 16, qy - Math.sin(a + 0.5) * 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawChart(ctx, x, y, w, h, data, prog = 1, opts = {}) {
    if (!Array.isArray(data) || !data.length || prog <= 0) return;
    const maxVal = opts.max || Math.max(...data.map((d) => d.value || 0), 1);
    const axisCol = opts.axisColor || INK;
    const p = Math.max(0, Math.min(1, prog));

    ctx.save();
    // Axes
    ctx.strokeStyle = axisCol;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();

    const gap = w * 0.08;
    const slotW = (w - gap * (data.length + 1)) / data.length;
    data.forEach((d, i) => {
      const localP = Math.max(0, Math.min(1, (p - i * 0.08) / Math.max(0.2, 1 - data.length * 0.08)));
      const barH = (d.value / maxVal) * (h * 0.86) * popScale(localP);
      const bx = x + gap + i * (slotW + gap);
      const by = y - barH;
      const col = d.color || "#2c6f91";

      ctx.fillStyle = col;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.roundRect(bx, by, slotW, Math.max(0, barH), [8, 8, 0, 0]);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.font = `700 ${opts.labelSize || 24}px "Noto Serif Sinhala", "Caveat", serif`;
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (d.label) ctx.fillText(d.label, bx + slotW / 2, y + 24);
      if (localP > 0.4) {
        ctx.fillStyle = col;
        ctx.fillText(String(Math.round(d.value * Math.min(1, localP))) + (opts.suffix || ""), bx + slotW / 2, by - 18);
      }
    });
    ctx.restore();
  }

  function drawPacketStream(ctx, p0, cp, p1, t, opts = {}) {
    const count = opts.count || 6;
    const speed = opts.speed || 0.7;
    const size = opts.size || 8;
    const col = opts.color || "#2c6f91";

    ctx.save();
    ctx.strokeStyle = opts.pathColor || "rgba(43, 38, 35, 0.25)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(cp[0], cp[1], p1[0], p1[1]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = col;
    for (let i = 0; i < count; i++) {
      const u = (t * speed + i / count) % 1;
      const a = 1 - u;
      const px = a * a * p0[0] + 2 * a * u * cp[0] + u * u * p1[0];
      const py = a * a * p0[1] + 2 * a * u * cp[1] + u * u * p1[1];
      ctx.beginPath();
      ctx.arc(px, py, size * (0.75 + 0.25 * Math.sin(u * Math.PI)), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawComparison(ctx, cx, cy, W, H_, left, right, prog = 1) {
    const isMobile = H_ > W;
    const s = popScale(Math.max(0, Math.min(1, prog)));
    if (s <= 0.01) return;

    const cardW = isMobile ? W * 0.84 : W * 0.34;
    const cardH = isMobile ? H_ * 0.22 : H_ * 0.30;
    const lx = isMobile ? cx : cx - W * 0.21;
    const ly = isMobile ? cy - H_ * 0.135 : cy;
    const rx = isMobile ? cx : cx + W * 0.21;
    const ry = isMobile ? cy + H_ * 0.135 : cy;

    [
      { item: left, x: lx, y: ly, defaultCol: "#a8383b", seed: 81 },
      { item: right, x: rx, y: ry, defaultCol: "#3f704d", seed: 87 },
    ].forEach(({ item, x, y, defaultCol, seed }) => {
      if (!item) return;
      const col = item.color || defaultCol;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      drawNoteCard(ctx, 0, 0, cardW, cardH, col, seed);
      ctx.font = `700 ${isMobile ? 44 : 36}px "Noto Serif Sinhala", "Caveat", serif`;
      ctx.fillStyle = col;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.title || "", 0, -cardH * 0.20);

      if (item.subtitle) {
        ctx.font = `600 ${isMobile ? 32 : 28}px "Noto Serif Sinhala", "Caveat", serif`;
        ctx.fillStyle = INK;
        ctx.fillText(item.subtitle, 0, cardH * 0.06);
      }

      if (item.ok === true) drawCheck(ctx, 0, cardH * 0.30, isMobile ? 42 : 36, col, 1);
      else if (item.ok === false) drawCross(ctx, 0, cardH * 0.30, isMobile ? 38 : 32, col);
      ctx.restore();
    });
  }

  function drawProgressBar(ctx, W, H, t, duration, color = "#a8383b") {
    const p = Math.max(0, Math.min(1, t / duration));
    const h = H > W ? 10 : 7;
    ctx.save();
    ctx.fillStyle = "rgba(43, 38, 35, 0.12)";
    ctx.fillRect(0, 0, W, h);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W * p, h);
    ctx.restore();
  }

  window.SHAPES = {
    softWash,
    pencilPath,
    popScale,
    drawPadlock,
    drawKey,
    drawEnvelope,
    drawMagnifier,
    drawShield,
    drawNoteCard,
    drawPerson,
    drawServer,
    drawChip,
    drawGlobe,
    drawWarning,
    drawCheck,
    drawCross,
    drawBadge,
    drawSparkle,
    drawArrow,
    drawCurvedArrow,
    drawArcArrow,
    drawModularClock,
    drawChart,
    drawPacketStream,
    drawComparison,
    drawProgressBar,
  };
})();