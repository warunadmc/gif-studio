// template/subtitles.js — Style-matched Sinhala/English subtitle renderer & caption parser
// Exposes window.SUBTITLES

(function () {
  const THEMES = {
    watercolor: {
      bg: "rgba(36, 52, 77, 0.86)",
      color: "#fdfaf3",
      accent: "#d8a84e",
      border: null,
      radius: 16,
      font: '"Noto Serif Sinhala", serif',
    },
    graphite: {
      bg: "rgba(244, 239, 228, 0.94)",
      color: "#26262c",
      accent: "#a8383b",
      border: "rgba(38, 38, 44, 0.45)",
      radius: 8,
      font: '"Noto Serif Sinhala", "Caveat", serif',
    },
    whiteboard: {
      bg: "rgba(255, 255, 255, 0.94)",
      color: "#1e2430",
      accent: "#1c5d99",
      border: "rgba(28, 93, 153, 0.55)",
      radius: 10,
      font: '"Noto Sans Sinhala", "Kalam", sans-serif',
    },
    isometric: {
      bg: "rgba(255, 255, 255, 0.94)",
      color: "#2d3058",
      accent: "#ff6b5b",
      border: "rgba(169, 184, 230, 0.8)",
      radius: 20,
      font: '"Noto Sans Sinhala", "Inter", sans-serif',
    },
    isotype: {
      bg: "rgba(34, 33, 31, 0.90)",
      color: "#EFE7D4",
      accent: "#C83E2B",
      border: null,
      radius: 4,
      font: '"Noto Sans Sinhala", "Inter", sans-serif',
    },
    win95: {
      bg: "rgba(0, 0, 128, 0.92)",
      color: "#ffffff",
      accent: "#ffd166",
      border: "#dfdfdf",
      radius: 2,
      font: '"Noto Sans Sinhala", "Tahoma", sans-serif',
    },
    chalkboard: {
      bg: "rgba(21, 39, 29, 0.90)",
      color: "#f4f3ec",
      accent: "#f2dc79",
      border: "rgba(244, 243, 236, 0.45)",
      radius: 10,
      font: '"Noto Sans Sinhala", "Kalam", sans-serif',
    },
    "flat-vector": {
      bg: "rgba(9, 11, 44, 0.90)",
      color: "#ffffff",
      accent: "#56e8ff",
      border: "rgba(86, 232, 255, 0.55)",
      radius: 18,
      font: '"Noto Sans Sinhala", "Nunito", sans-serif',
    },
    gouache: {
      bg: "rgba(30, 52, 66, 0.92)",
      color: "#f3e7cc",
      accent: "#e0612b",
      border: null,
      radius: 8,
      font: '"Noto Sans Sinhala", "Inter", sans-serif',
    },
    papercraft: {
      bg: "rgba(245, 240, 228, 0.95)",
      color: "#22252d",
      accent: "#ee6b2d",
      border: "#d8cfb8",
      radius: 6,
      font: '"Noto Sans Sinhala", "Inter", sans-serif',
    },
    patent: {
      bg: "rgba(242, 234, 215, 0.95)",
      color: "#1f1d1a",
      accent: "#b62d26",
      border: "rgba(31, 29, 26, 0.65)",
      radius: 4,
      font: '"Noto Serif Sinhala", "Georgia", serif',
    },
    "sticky-note": {
      bg: "rgba(255, 241, 118, 0.95)",
      color: "#1b1f29",
      accent: "#c3202a",
      border: "rgba(27, 31, 41, 0.25)",
      radius: 6,
      font: '"Noto Sans Sinhala", "Kalam", sans-serif',
    },
    letterpress: {
      bg: "rgba(30, 27, 26, 0.92)",
      color: "#eee2c6",
      accent: "#ce3a24",
      border: null,
      radius: 4,
      font: '"Noto Serif Sinhala", "Georgia", serif',
    },
    ballpoint: {
      bg: "rgba(247, 244, 235, 0.94)",
      color: "#1f3a93",
      accent: "#c0392b",
      border: "rgba(31, 58, 147, 0.35)",
      radius: 8,
      font: '"Noto Sans Sinhala", "Caveat", sans-serif',
    },
    "editorial-chart": {
      bg: "rgba(255, 241, 229, 0.95)",
      color: "#33302e",
      accent: "#990f3d",
      border: "rgba(51, 48, 46, 0.28)",
      radius: 4,
      font: '"Noto Serif Sinhala", Georgia, serif',
    },
    "e-ink": {
      bg: "rgba(239, 231, 214, 0.94)",
      color: "#1d1c1a",
      accent: "#c83e2b",
      border: "rgba(29, 28, 26, 0.25)",
      radius: 6,
      font: '"Noto Serif Sinhala", Georgia, serif',
    },
    swiss: {
      bg: "rgba(20, 20, 20, 0.94)",
      color: "#f1efe9",
      accent: "#e2231a",
      border: null,
      radius: 2,
      font: '"Inter", "Noto Sans Sinhala", sans-serif',
    },
    napkin: {
      bg: "rgba(246, 244, 236, 0.95)",
      color: "#141418",
      accent: "#1e4fa3",
      border: "rgba(20, 20, 24, 0.3)",
      radius: 8,
      font: '"Noto Sans Sinhala", "Permanent Marker", sans-serif',
    },
    origami: {
      bg: "rgba(43, 32, 51, 0.92)",
      color: "#fdfaf5",
      accent: "#e45a3e",
      border: null,
      radius: 6,
      font: '"Noto Sans Sinhala", "Inter", sans-serif',
    },
    "transit-map": {
      bg: "rgba(27, 31, 59, 0.94)",
      color: "#f7f5ef",
      accent: "#ffd300",
      border: "rgba(255, 211, 0, 0.45)",
      radius: 999,
      font: '"Inter", "Noto Sans Sinhala", sans-serif',
    },
    "cartoon-3d": {
      bg: "rgba(20, 14, 30, 0.90)",
      color: "#fff7e8",
      accent: "#f4b630",
      border: "rgba(244, 182, 48, 0.50)",
      radius: 16,
      font: '"Inter", "Noto Sans Sinhala", sans-serif',
    },
    "stickman-ink": {
      bg: "rgba(244, 239, 228, 0.95)",
      color: "#1E1E1E",
      accent: "#C8452E",
      border: "rgba(30, 30, 30, 0.55)",
      radius: 8,
      font: '"Caveat", "Noto Sans Sinhala", cursive, sans-serif',
    },
    "paper-cutout": {
      bg: "rgba(36, 49, 57, 0.94)",
      color: "#FFF8EB",
      accent: "#E8B65C",
      border: "rgba(232, 182, 92, 0.45)",
      radius: 8,
      font: '"Inter", "Noto Sans Sinhala", sans-serif',
    },
    "ricks-clips": {
      bg: "rgba(27, 22, 34, 0.88)",
      color: "#FFFFFF",
      accent: "#F2C14E",
      border: "rgba(255, 255, 255, 0.35)",
      radius: 14,
      font: '"Inter", "Noto Sans Sinhala", sans-serif',
    },
  };

  function isEnabled(defaultEnabled = true) {
    if (typeof window === "undefined" || !window.location) return defaultEnabled;
    const val = new URLSearchParams(window.location.search).get("subs");
    if (val === null) return defaultEnabled;
    return !["0", "off", "false", "no"].includes(val.toLowerCase());
  }

  function tokenize(text, highlightNumbers = true) {
    const tokens = [];
    const parts = String(text || "").trim().split(/(\*[^*]+\*)/g);
    for (const part of parts) {
      if (!part) continue;
      const isStarred = part.startsWith("*") && part.endsWith("*") && part.length > 2;
      const clean = isStarred ? part.slice(1, -1) : part;
      const words = clean.trim().split(/\s+/).filter(Boolean);
      for (const word of words) {
        const isNum = highlightNumbers && /\d/.test(word);
        tokens.push({ text: word, highlight: isStarred || isNum });
      }
    }
    return tokens;
  }

  function wrapTokenLines(ctx, tokens, maxWidth) {
    const lines = [];
    let line = [];
    let lineW = 0;
    const spaceW = ctx.measureText(" ").width;

    for (const tok of tokens) {
      const w = ctx.measureText(tok.text).width;
      const nextW = line.length ? lineW + spaceW + w : w;
      if (nextW > maxWidth && line.length) {
        lines.push({ tokens: line, width: lineW });
        line = [tok];
        lineW = w;
      } else {
        line.push(tok);
        lineW = nextW;
      }
    }
    if (line.length) lines.push({ tokens: line, width: lineW });
    return lines;
  }

  /**
   * Parse `<ep>-captions.txt` lines of the form:
   *   0.00s - 3.40s | Short *phrase* here
   */
  function parseCaptions(rawText) {
    const cues = [];
    const lines = String(rawText || "").split(/\r?\n/);
    for (const ln of lines) {
      const m = /^\s*([0-9.]+)s?\s*-\s*([0-9.]+)s?\s*\|\s*(.+?)\s*$/.exec(ln);
      if (m) {
        const start = parseFloat(m[1]);
        const end = parseFloat(m[2]);
        const text = m[3].trim();
        if (!Number.isNaN(start) && !Number.isNaN(end) && end > start && text) {
          cues.push({ start, end, text });
        }
      }
    }
    return cues;
  }

  /**
   * Draw active subtitle cue from an array of { start, end, text }.
   * Supports `opts.theme`, `*keyword*` accent highlighting, and active-word sweep (`opts.kinetic !== false`).
   */
  function draw(ctx, W, H, t, cues, opts = {}) {
    if (opts.enabled === false) return;
    if (!Array.isArray(cues) || cues.length === 0) return;

    const cue = cues.find((c) => t >= c.start && t <= c.end);
    if (!cue || !cue.text) return;

    const theme = THEMES[opts.theme] || THEMES.watercolor;
    const isMobile = H > W;
    const fadeIn = Math.min(1, (t - cue.start) / 0.16);
    const fadeOut = Math.min(1, (cue.end - t) / 0.16);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
    if (alpha <= 0.01) return;

    const fontSize = opts.fontSize || (isMobile ? 42 : 30);
    const fontFamily = opts.font || theme.font;
    const maxWidth = isMobile ? W * 0.88 : W * 0.70;
    const bottomY = opts.y || (isMobile ? H * 0.84 : H * 0.89);
    const bg = opts.bg || theme.bg;
    const textColor = opts.color || theme.color;
    const accent = opts.accent || theme.accent;
    const border = opts.border !== undefined ? opts.border : theme.border;
    const radius = opts.radius !== undefined ? opts.radius : theme.radius;
    const kinetic = opts.kinetic !== false;
    const highlightNumbers = opts.highlightNumbers !== false;
    const mode = opts.mode || "highlight"; // "highlight" | "pill" | "pop"

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = `600 ${fontSize}px ${fontFamily}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    const tokens = tokenize(cue.text, highlightNumbers);
    const lines = wrapTokenLines(ctx, tokens, maxWidth);
    const lineHeight = fontSize * 1.40;
    const textW = Math.max(...lines.map((l) => l.width), 120);
    const padX = 28;
    const padY = 14;
    const boxW = Math.min(maxWidth + padX * 2, textW + padX * 2);
    const boxH = lines.length * lineHeight + padY * 2;
    const boxX = (W - boxW) / 2;
    const boxY = bottomY - boxH / 2;

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, radius);
    ctx.fill();

    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Accent left edge bar
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(boxX + 6, boxY + 10, 5, boxH - 20, 2);
    ctx.fill();

    const startY = bottomY - ((lines.length - 1) * lineHeight) / 2;
    const spaceW = ctx.measureText(" ").width;
    const totalTokens = Math.max(1, tokens.length);
    const cueProg = Math.max(0, Math.min(1, (t - cue.start) / Math.max(0.1, cue.end - cue.start)));
    const activeIdx = Math.floor(cueProg * totalTokens);

    let tokenCounter = 0;
    lines.forEach((ln, idx) => {
      let x = W / 2 + 4 - ln.width / 2;
      const y = startY + idx * lineHeight;
      for (const tok of ln.tokens) {
        const w = ctx.measureText(tok.text).width;
        const isCurrent = kinetic && tokenCounter === activeIdx;
        const isSpoken = !kinetic || tokenCounter <= activeIdx;
        ctx.save();
        ctx.globalAlpha = alpha * (isSpoken ? 1.0 : 0.68);
        ctx.font = `${tok.highlight || isCurrent ? 700 : 600} ${fontSize}px ${fontFamily}`;
        if (mode === "pill" && isCurrent) {
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(x - 6, y - fontSize * 0.62, w + 12, fontSize * 1.24, 8);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.fillText(tok.text, x, y);
        } else if (mode === "pop" && isCurrent) {
          ctx.translate(x + w / 2, y);
          ctx.scale(1.16, 1.16);
          ctx.fillStyle = accent;
          ctx.fillText(tok.text, -w / 2, 0);
        } else {
          ctx.fillStyle = tok.highlight ? accent : textColor;
          ctx.fillText(tok.text, x, y);
        }
        ctx.restore();
        x += w + spaceW;
        tokenCounter++;
      }
    });

    ctx.restore();
  }

  /**
   * Smart fallback chunker: splits on natural punctuation first, avoids orphan words,
   * and weights chunk duration by character length.
   */
  function fromBeats(beatLines, maxWords = 5) {
    const out = [];
    for (const b of beatLines) {
      const raw = String(b.text || "").trim();
      if (!raw) continue;

      // Split into clauses on punctuation first
      const clauses = raw
        .split(/(?<=[—,.?!])\s+/)
        .map((c) => c.trim())
        .filter(Boolean);

      const chunks = [];
      for (const clause of clauses) {
        const words = clause.split(/\s+/).filter(Boolean);
        if (words.length <= maxWords) {
          chunks.push(words.join(" "));
        } else {
          const numParts = Math.ceil(words.length / maxWords);
          const perPart = Math.ceil(words.length / numParts);
          for (let i = 0; i < words.length; i += perPart) {
            chunks.push(words.slice(i, i + perPart).join(" "));
          }
        }
      }

      const totalChars = chunks.reduce((sum, c) => sum + Math.max(4, c.length), 0);
      const totalDur = Math.max(0.1, b.end - b.start);
      let cursor = b.start;
      chunks.forEach((text) => {
        const dur = totalDur * (Math.max(4, text.length) / totalChars);
        out.push({ start: cursor, end: cursor + dur, text });
        cursor += dur;
      });
    }
    return out;
  }

  window.SUBTITLES = { THEMES, isEnabled, parseCaptions, draw, fromBeats };
})();
