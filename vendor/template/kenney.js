// template/kenney.js — Bold-outlined CC0-style vector sprites & storybook props
// Exposes: window.KENNEY
// Usage: KENNEY.draw(ctx, "helicopter", x, y, 180, { t, color: "#f4b630" })

window.KENNEY = (function () {
  const INK = "#1e2430";

  function draw(ctx, name, x, y, size = 180, opts = {}) {
    const t = opts.t || 0;
    const s = size / 200;
    const col = opts.color || "#f4b630";
    const accent = opts.accent || "#e0612b";
    const blue = opts.blue || "#3b82c4";

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = opts.ink || INK;
    ctx.lineWidth = 5;

    if (name === "helicopter") {
      const hover = Math.sin(t * 4) * 5;
      ctx.translate(0, hover);
      // Skids
      ctx.beginPath();
      ctx.moveTo(-40, 42); ctx.lineTo(42, 42);
      ctx.moveTo(-22, 24); ctx.lineTo(-22, 42);
      ctx.moveTo(20, 24); ctx.lineTo(20, 42);
      ctx.stroke();
      // Tail boom
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(14, -10, 62, 16, 6);
      ctx.fill(); ctx.stroke();
      // Tail rotor
      ctx.beginPath();
      ctx.moveTo(74, -22); ctx.lineTo(74, 14);
      ctx.stroke();
      // Cabin
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(-12, 2, 46, 30, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Window
      ctx.fillStyle = "#bfe6ff";
      ctx.beginPath();
      ctx.ellipse(-26, -2, 22, 15, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Spinning top rotor
      const rw = 54 * (0.25 + 0.75 * Math.abs(Math.cos(t * 16)));
      ctx.beginPath();
      ctx.moveTo(-12, -28); ctx.lineTo(-12, -42);
      ctx.moveTo(-12 - rw, -42); ctx.lineTo(-12 + rw, -42);
      ctx.stroke();
    } else if (name === "sailShip") {
      const rock = Math.sin(t * 2.2) * 0.04;
      ctx.rotate(rock);
      // Hull
      ctx.fillStyle = "#8b5a2b";
      ctx.beginPath();
      ctx.moveTo(-72, 18); ctx.lineTo(72, 18); ctx.lineTo(52, 54); ctx.lineTo(-52, 54);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Mast
      ctx.beginPath();
      ctx.moveTo(0, 18); ctx.lineTo(0, -76);
      ctx.stroke();
      // Sails
      ctx.fillStyle = "#fdfaf3";
      ctx.beginPath();
      ctx.roundRect(-48, -64, 42, 68, 4);
      ctx.roundRect(6, -64, 42, 68, 4);
      ctx.fill(); ctx.stroke();
    } else if (name === "lighthouse") {
      // Light beam
      ctx.save();
      ctx.fillStyle = "rgba(244, 182, 64, 0.28)";
      ctx.beginPath();
      ctx.moveTo(-12, -52); ctx.lineTo(-92, -88); ctx.lineTo(-92, -16);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(12, -52); ctx.lineTo(92, -88); ctx.lineTo(92, -16);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      // Tower
      ctx.fillStyle = "#fdfaf3";
      ctx.beginPath();
      ctx.moveTo(-30, 74); ctx.lineTo(-18, -40); ctx.lineTo(18, -40); ctx.lineTo(30, 74);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Red stripe
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-24, 24); ctx.lineTo(-20, -8); ctx.lineTo(20, -8); ctx.lineTo(24, 24);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Lantern room + cap
      ctx.fillStyle = col;
      ctx.fillRect(-14, -62, 28, 22);
      ctx.strokeRect(-14, -62, 28, 22);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-20, -62); ctx.lineTo(0, -84); ctx.lineTo(20, -62);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (name === "calendarBox") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(-64, -48, 128, 96, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(-64, -48, 128, 28, [10, 10, 0, 0]);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = `800 38px "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(opts.label || "2026", 0, 16);
    } else if (name === "coin") {
      const spin = 0.35 + 0.65 * Math.abs(Math.cos(t * 3));
      ctx.scale(spin, 1);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = `800 36px "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", 0, 2);
    } else if (name === "gem") {
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.moveTo(-46, -24); ctx.lineTo(46, -24); ctx.lineTo(66, 8); ctx.lineTo(0, 66); ctx.lineTo(-66, 8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-66, 8); ctx.lineTo(66, 8);
      ctx.moveTo(-24, -24); ctx.lineTo(0, 66); ctx.lineTo(24, -24);
      ctx.stroke();
    } else if (name === "crate") {
      ctx.fillStyle = "#c98a4b";
      ctx.beginPath();
      ctx.roundRect(-54, -54, 108, 108, 8);
      ctx.fill(); ctx.stroke();
      ctx.strokeRect(-38, -38, 76, 76);
      ctx.beginPath();
      ctx.moveTo(-38, -38); ctx.lineTo(38, 38);
      ctx.moveTo(38, -38); ctx.lineTo(-38, 38);
      ctx.stroke();
    } else if (name === "trophy") {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-42, -52); ctx.lineTo(42, -52); ctx.quadraticCurveTo(38, 16, 0, 20); ctx.quadraticCurveTo(-38, 16, -42, -52);
      ctx.fill(); ctx.stroke();
      ctx.fillRect(-10, 20, 20, 28);
      ctx.strokeRect(-10, 20, 20, 28);
      ctx.fillRect(-34, 48, 68, 16);
      ctx.strokeRect(-34, 48, 68, 16);
    }

    ctx.restore();
    return true;
  }

  return {
    draw,
    names: ["helicopter", "sailShip", "lighthouse", "calendarBox", "coin", "gem", "crate", "trophy"],
  };
})();

