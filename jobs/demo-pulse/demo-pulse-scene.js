// gif-studio/jobs/demo-pulse/demo-pulse-scene.js
// Seamless 3.0s Flat-Vector Orbital Signal Pulse GIF (responsive to any WxH & transparent mode)

(function () {
  const L = window.GIF_LOOP;
  const FV = window.FLAT_VECTOR;
  const DUR = 3.0;

  function draw(ctx, W, H_, t, cfg) {
    const u = L.phase(t, DUR);
    const cx = W / 2;
    const cy = H_ / 2;
    const S = Math.min(W, H_);

    // 1. Background (skipped cleanly when --transparent is enabled!)
    if (!cfg.transparent) {
      const bg = ctx.createRadialGradient(cx, cy, S * 0.05, cx, cy, Math.max(W, H_) * 0.72);
      bg.addColorStop(0, "#142758");
      bg.addColorStop(0.6, "#0b1433");
      bg.addColorStop(1, "#060a1c");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H_);

      // Seamless looping ambient stars/particles
      const pts = L.loopParticles(42, 22, t, DUR, W, H_, { dir: "up", minR: 1.5, maxR: 3.4, sway: 10 });
      for (const p of pts) {
        ctx.fillStyle = H.rgba("#56e8ff", p.alpha * 0.45);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, L.TAU);
        ctx.fill();
      }
    }

    // 2. Seamless expanding sonar rings (2 staggered waves that wrap cleanly)
    for (let i = 0; i < 2; i++) {
      const ru = (u + i * 0.5) % 1;
      const r = S * (0.17 + ru * 0.27);
      const a = Math.sin(ru * Math.PI); // 0 at start & end -> invisible wrap!
      ctx.strokeStyle = H.rgba("#56e8ff", a * 0.65);
      ctx.lineWidth = Math.max(2, S * 0.008) * (1 - ru * 0.4);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, L.TAU);
      ctx.stroke();
    }

    // 3. Tilted orbital fiber ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32);
    const rx = S * 0.34;
    const ry = S * 0.13;
    ctx.strokeStyle = "rgba(86, 232, 255, 0.38)";
    ctx.lineWidth = Math.max(2.5, S * 0.01);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, L.TAU);
    ctx.stroke();

    // 4. Shaded Kurzgesagt core planet with gentle breathing scale
    const breath = 1 + 0.045 * L.osc(t, DUR, 1);
    ctx.save();
    ctx.rotate(0.32);
    ctx.scale(breath, breath);
    FV.glow(ctx, 0, 0, S * 0.26, "#56e8ff", 0.36);
    FV.ball(ctx, 0, 0, S * 0.165, ["#a4fbef", "#3ccbdc", "#1d64b0"]);

    // Stylized glowing signal bolt in center
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath();
    ctx.moveTo(S * 0.015, -S * 0.075);
    ctx.lineTo(-S * 0.045, S * 0.008);
    ctx.lineTo(0, S * 0.008);
    ctx.lineTo(-S * 0.015, S * 0.075);
    ctx.lineTo(S * 0.045, -S * 0.008);
    ctx.lineTo(0, -S * 0.008);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Two orbiting laser data packets (exact 1 full revolution per loop!)
    for (let i = 0; i < 2; i++) {
      const orb = L.orbit(t, DUR, rx, ry, 1, i * Math.PI);
      const col = i === 0 ? "#ffd23f" : "#38e08e";
      FV.glow(ctx, orb.x, orb.y, S * 0.075, col, 0.85);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, S * 0.026, 0, L.TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, S * 0.011, 0, L.TAU);
      ctx.fill();
    }
    ctx.restore();

    // 6. Twinkling 4-point accent sparks (seamless ping-pong opacity)
    const sp1 = L.pingPong(t, DUR, 2);
    const sp2 = L.pingPong(t + DUR * 0.25, DUR, 2);
    FV.spark(ctx, cx + S * 0.30, cy - S * 0.26, S * 0.036 * (0.4 + 0.6 * sp1), "#ffd23f", 0.9);
    FV.spark(ctx, cx - S * 0.31, cy + S * 0.25, S * 0.030 * (0.4 + 0.6 * sp2), "#ff5d8f", 0.85);
  }

  L.mount("c", draw, {
    width: 600,
    height: 600,
    duration: DUR,
    fps: 20,
    transparent: false,
  });
})();

