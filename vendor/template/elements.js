// template/elements.js — Remotion Elements-style drop-in UI & motion primitives
// Exposes: window.ELEMENTS

window.ELEMENTS = (function () {
  // Animated Terminal / Code typing block
  function drawTerminal(ctx, x, y, w, h, lines, prog = 1, opts = {}) {
    const p = Math.max(0, Math.min(1, prog));
    const title = opts.title || "terminal";
    const bg = opts.bg || "#151922";
    const headerBg = opts.headerBg || "#222836";
    const textCol = opts.textColor || "#dce6f5";
    const accent = opts.accent || "#58d68d";
    const fontSize = opts.fontSize || 24;
    const radius = opts.radius ?? 14;
    const showCursor = opts.cursor !== false;

    ctx.save();
    ctx.translate(x, y);

    // Shadow + window frame
    ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, radius);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Header bar
    ctx.fillStyle = headerBg;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, 42, [radius, radius, 0, 0]);
    ctx.fill();

    // Traffic lights
    const dots = ["#ff5f56", "#ffbd2e", "#27c93f"];
    dots.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-w / 2 + 24 + i * 22, -h / 2 + 21, 6.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = `600 16px "Inter", monospace`;
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 0, -h / 2 + 21);

    // Typing characters sequentially
    const list = Array.isArray(lines) ? lines : [String(lines || "")];
    const totalChars = list.reduce((s, l) => s + l.length, 0);
    let charsLeft = Math.floor(totalChars * p);

    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const lineH = fontSize * 1.48;
    const startX = -w / 2 + 24;
    const startY = -h / 2 + 72;

    let cursorX = startX;
    let cursorY = startY;
    list.forEach((ln, idx) => {
      const take = Math.max(0, Math.min(ln.length, charsLeft));
      const slice = ln.slice(0, take);
      charsLeft -= take;
      const ly = startY + idx * lineH;
      const isCmd = slice.startsWith("$") || slice.startsWith(">");
      ctx.fillStyle = isCmd ? accent : textCol;
      ctx.fillText(slice, startX, ly);
      if (take > 0 || idx === 0) {
        cursorX = startX + ctx.measureText(slice).width + 4;
        cursorY = ly;
      }
    });

    if (showCursor && Math.floor((opts.t || 0) * 3) % 2 === 0) {
      ctx.fillStyle = accent;
      ctx.fillRect(cursorX, cursorY - fontSize * 0.45, Math.max(8, fontSize * 0.45), fontSize * 0.9);
    }

    ctx.restore();
  }

  // Phone / Chat mockup with animated message bubbles
  function drawPhoneMockup(ctx, x, y, w, h, messages, prog = 1, opts = {}) {
    const p = Math.max(0, Math.min(1, prog));
    const frameCol = opts.frameColor || "#1f2430";
    const screenCol = opts.screenColor || "#eef3f8";
    const headerCol = opts.headerColor || "#2f6db3";
    const outCol = opts.outColor || "#2e9a57";
    const inCol = opts.inColor || "#ffffff";
    const title = opts.title || "Chat";
    const fontSize = opts.fontSize || 20;

    ctx.save();
    ctx.translate(x, y);

    // Phone bezel
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = frameCol;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 32);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Screen
    const pad = 12;
    const sw = w - pad * 2;
    const sh = h - pad * 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-sw / 2, -sh / 2, sw, sh, 22);
    ctx.clip();

    ctx.fillStyle = screenCol;
    ctx.fillRect(-sw / 2, -sh / 2, sw, sh);

    // App bar
    ctx.fillStyle = headerCol;
    ctx.fillRect(-sw / 2, -sh / 2, sw, 52);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 20px "Noto Sans Sinhala", "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 0, -sh / 2 + 28);

    // Messages
    const list = Array.isArray(messages) ? messages : [];
    let curY = -sh / 2 + 80;
    list.forEach((m, i) => {
      const mStart = i / Math.max(1, list.length);
      const mp = Math.max(0, Math.min(1, (p - mStart * 0.75) / 0.25));
      if (mp <= 0) return;
      const bw = Math.min(sw * 0.76, Math.max(100, String(m.text).length * (fontSize * 0.56) + 32));
      const bh = fontSize * 1.9;
      const isOut = m.side === "right" || m.out;
      const bx = isOut ? sw / 2 - bw / 2 - 14 : -sw / 2 + bw / 2 + 14;

      ctx.save();
      ctx.translate(bx, curY + bh / 2);
      ctx.scale(mp, mp);
      ctx.fillStyle = isOut ? outCol : inCol;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 14);
      ctx.fill();
      ctx.fillStyle = isOut ? "#ffffff" : "#22252d";
      ctx.font = `600 ${fontSize}px "Noto Sans Sinhala", "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(m.text), 0, 1);
      ctx.restore();

      curY += bh + 14;
    });

    ctx.restore(); // end clip

    // Dynamic island / speaker notch
    ctx.fillStyle = frameCol;
    ctx.beginPath();
    ctx.roundRect(-36, -h / 2 + 18, 72, 12, 6);
    ctx.fill();

    ctx.restore();
  }

  // Animated Number Counter
  function drawCounter(ctx, x, y, from, to, prog = 1, opts = {}) {
    const p = Math.max(0, Math.min(1, prog));
    const eased = 1 - Math.pow(1 - p, 3);
    const val = from + (to - from) * eased;
    const decimals = opts.decimals ?? 0;
    const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString("en-US");
    const text = `${opts.prefix || ""}${formatted}${opts.suffix || ""}`;

    ctx.save();
    ctx.font = `${opts.weight || 800} ${opts.size || 72}px ${opts.font || '"Inter", "Noto Sans Sinhala", sans-serif'}`;
    ctx.fillStyle = opts.color || "#22252d";
    ctx.textAlign = opts.align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Sleek Lower-Third / Channel Badge
  function drawLowerThird(ctx, x, y, title, subtitle = "", prog = 1, opts = {}) {
    const p = Math.max(0, Math.min(1, prog));
    if (p <= 0) return;
    const bg = opts.bg || "rgba(22, 26, 34, 0.92)";
    const accent = opts.accent || "#ee6b2d";
    const textCol = opts.color || "#ffffff";
    const subCol = opts.subColor || "#cbd5e1";
    const w = opts.w || 460;
    const h = subtitle ? 86 : 58;

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= p;
    ctx.translate((1 - p) * -28, 0);

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(0, -h / 2, w, h, 12);
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(0, -h / 2, 8, h, [12, 0, 0, 12]);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textCol;
    ctx.font = `700 ${opts.titleSize || 26}px "Noto Sans Sinhala", "Inter", sans-serif`;
    ctx.fillText(title, 24, subtitle ? -12 : 0);

    if (subtitle) {
      ctx.fillStyle = subCol;
      ctx.font = `600 ${opts.subSize || 18}px "Noto Sans Sinhala", "Inter", sans-serif`;
      ctx.fillText(subtitle, 24, 18);
    }

    ctx.restore();
  }

  return { drawTerminal, drawPhoneMockup, drawCounter, drawLowerThird };
})();

