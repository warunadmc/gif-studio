// template/people.js — Deterministic articulated 2D character rig for explainer videos
// Exposes: window.PEOPLE
// Usage: PEOPLE.draw(ctx, x, y, size, t, { pose: 'wave', expr: 'happy', prop: 'phone', shirt: '#2f6db3' })

window.PEOPLE = (function () {
  const DEFAULT_OPTS = {
    pose: "wave",       // idle | wave | pointLeft | pointRight | think | typing | celebrate | confused | holdPhone
    expr: "happy",      // happy | neutral | surprised | focused | worried
    prop: null,         // null | phone | laptop | lightbulb | magnifier
    shirt: "#2f6db3",
    pants: "#24344d",
    skin: "#f4c7a1",
    hair: "#22252d",
    ink: "#22252d",
    accent: "#ee6b2d",
    hairStyle: "short", // short | bob | cap | tophat
    facing: 1,          // 1 or -1
  };

  function drawLimb(ctx, x1, y1, x2, y2, lw, color, ink) {
    if (ink) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = lw + 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawProp(ctx, prop, px, py, o) {
    if (!prop) return;
    ctx.save();
    ctx.translate(px, py);
    if (prop === "phone") {
      ctx.fillStyle = o.ink;
      ctx.beginPath();
      ctx.roundRect(-10, -17, 20, 34, 4);
      ctx.fill();
      ctx.fillStyle = "#8fd3ff";
      ctx.fillRect(-7, -12, 14, 22);
    } else if (prop === "laptop") {
      ctx.fillStyle = o.ink;
      ctx.beginPath();
      ctx.roundRect(-22, -16, 44, 26, 3);
      ctx.fill();
      ctx.fillStyle = "#d9f0ff";
      ctx.fillRect(-18, -13, 36, 20);
      ctx.fillStyle = o.ink;
      ctx.fillRect(-26, 10, 52, 6);
    } else if (prop === "lightbulb") {
      ctx.fillStyle = "#f4b630";
      ctx.beginPath();
      ctx.arc(0, -8, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = o.ink;
      ctx.fillRect(-5, 3, 10, 6);
    } else if (prop === "magnifier") {
      ctx.strokeStyle = o.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -6, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, 2);
      ctx.lineTo(18, 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(ctx, x, y, size = 340, t = 0, opts = {}) {
    const o = Object.assign({}, DEFAULT_OPTS, opts);
    const s = size / 200;
    const breath = Math.sin(t * 3.0) * 2.2;
    const blinkCycle = (t * 0.7) % 3.2;
    const isBlinking = blinkCycle > 3.05;

    ctx.save();
    ctx.translate(x, y + breath * s);
    ctx.scale(s * o.facing, s);

    // Subtle ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
    ctx.beginPath();
    ctx.ellipse(0, 88, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    const walkSwing = o.pose === "celebrate" ? Math.sin(t * 6) * 5 : 0;
    drawLimb(ctx, -12, 34, -15 - walkSwing, 84, 12, o.pants, o.ink);
    drawLimb(ctx, 12, 34, 15 + walkSwing, 84, 12, o.pants, o.ink);

    // Shoes
    ctx.fillStyle = o.ink;
    ctx.beginPath();
    ctx.ellipse(-18 - walkSwing, 86, 10, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(18 + walkSwing, 86, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Torso
    ctx.fillStyle = o.shirt;
    ctx.strokeStyle = o.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(-24, -16, 48, 54, 14);
    ctx.fill();
    ctx.stroke();

    // Arms based on pose
    let lx1 = -24, ly1 = -8, lx2 = -38, ly2 = 24;
    let rx1 = 24, ry1 = -8, rx2 = 38, ry2 = 24;
    let propX = null, propY = null;

    if (o.pose === "wave") {
      const w = Math.sin(t * 6.5) * 10;
      rx2 = 46 + w * 0.4;
      ry2 = -36 + w * 0.5;
    } else if (o.pose === "pointRight") {
      const p = Math.sin(t * 4) * 3;
      rx2 = 62 + p;
      ry2 = -10;
    } else if (o.pose === "pointLeft") {
      const p = Math.sin(t * 4) * 3;
      lx2 = -62 - p;
      ly2 = -10;
    } else if (o.pose === "think") {
      rx2 = 16;
      ry2 = -30;
      lx2 = -32;
      ly2 = 20;
    } else if (o.pose === "typing") {
      const tapL = Math.sin(t * 14) * 4;
      const tapR = Math.cos(t * 14) * 4;
      lx2 = -14;
      ly2 = 22 + tapL;
      rx2 = 14;
      ry2 = 22 + tapR;
      propX = 0;
      propY = 26;
    } else if (o.pose === "celebrate") {
      const pump = Math.sin(t * 7) * 6;
      lx2 = -44;
      ly2 = -44 + pump;
      rx2 = 44;
      ry2 = -44 - pump;
    } else if (o.pose === "confused") {
      lx2 = -48;
      ly2 = -6;
      rx2 = 48;
      ry2 = -6;
    } else if (o.pose === "holdPhone") {
      rx2 = 34;
      ry2 = 2;
      propX = 38;
      propY = -10;
    }

    drawLimb(ctx, lx1, ly1, lx2, ly2, 10, o.skin, o.ink);
    drawLimb(ctx, rx1, ry1, rx2, ry2, 10, o.skin, o.ink);

    if (o.prop) {
      if (propX !== null) {
        drawProp(ctx, o.prop, propX, propY, o);
      } else {
        drawProp(ctx, o.prop, rx2, ry2 - 8, o);
      }
    }

    // Head
    const headTilt = o.pose === "think" ? 0.08 : o.pose === "confused" ? -0.07 : 0;
    ctx.save();
    ctx.translate(0, -44);
    ctx.rotate(headTilt);

    ctx.fillStyle = o.skin;
    ctx.strokeStyle = o.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair
    ctx.fillStyle = o.hair;
    if (o.hairStyle === "tophat") {
      ctx.fillStyle = o.ink;
      ctx.fillRect(-28, -16, 56, 7);
      ctx.fillRect(-18, -44, 36, 28);
    } else if (o.hairStyle === "bob") {
      ctx.beginPath();
      ctx.arc(0, -4, 26, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(25, 16);
      ctx.lineTo(18, 16);
      ctx.lineTo(18, -6);
      ctx.lineTo(-18, -6);
      ctx.lineTo(-18, 16);
      ctx.lineTo(-25, 16);
      ctx.closePath();
      ctx.fill();
    } else if (o.hairStyle === "cap") {
      ctx.fillStyle = o.accent;
      ctx.beginPath();
      ctx.arc(0, -6, 25, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-26, -8, 60, 6);
    } else {
      ctx.beginPath();
      ctx.arc(0, -6, 25, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(0, -16, -24, -6);
      ctx.fill();
    }

    // Eyes
    ctx.fillStyle = o.ink;
    if (isBlinking) {
      drawLimb(ctx, -12, -2, -5, -2, 2.5, o.ink);
      drawLimb(ctx, 5, -2, 12, -2, 2.5, o.ink);
    } else {
      const er = o.expr === "surprised" ? 3.8 : 2.8;
      ctx.beginPath();
      ctx.arc(-8, -2, er, 0, Math.PI * 2);
      ctx.arc(8, -2, er, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth
    ctx.strokeStyle = o.ink;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (o.expr === "happy") {
      ctx.arc(0, 6, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    } else if (o.expr === "surprised") {
      ctx.arc(0, 10, 4.5, 0, Math.PI * 2);
    } else if (o.expr === "worried") {
      ctx.arc(0, 14, 7, 1.15 * Math.PI, 1.85 * Math.PI);
    } else {
      ctx.moveTo(-6, 9);
      ctx.lineTo(6, 9);
    }
    ctx.stroke();

    ctx.restore(); // end head
    ctx.restore(); // end character
  }

  return { draw };
})();

