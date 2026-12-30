// styles/win95.js — Reusable Win95 Desktop style engine
// Depends on: template/harness.js (window.H)
// Exposes: window.WIN95

window.WIN95 = (function () {
  const PALETTE = {
    teal: '#008080',
    face: '#c0c0c0',
    hi: '#ffffff',
    lt: '#dfdfdf',
    sh: '#808080',
    dk: '#000000',
    navy: '#000080',
    navy2: '#1084d0',
    text: '#000000',
    white: '#ffffff',
    red: '#c00000',
    green: '#008000',
    yellow: '#ffff00',
  };

  function rect(c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }

  function bevel(c, x, y, w, h, kind = 'window') {
    let o1, o2, i1, i2;
    if (kind === 'window') [o1, o2, i1, i2] = [PALETTE.lt, PALETTE.dk, PALETTE.hi, PALETTE.sh];
    else if (kind === 'button') [o1, o2, i1, i2] = [PALETTE.hi, PALETTE.dk, PALETTE.lt, PALETTE.sh];
    else if (kind === 'pressed') [o1, o2, i1, i2] = [PALETTE.dk, PALETTE.hi, PALETTE.sh, PALETTE.lt];
    else if (kind === 'field') [o1, o2, i1, i2] = [PALETTE.sh, PALETTE.hi, PALETTE.dk, PALETTE.lt];
    else {
      rect(c, x, y, w, 1, PALETTE.sh);
      rect(c, x, y, 1, h, PALETTE.sh);
      rect(c, x, y + h - 1, w, 1, PALETTE.hi);
      rect(c, x + w - 1, y, 1, h, PALETTE.hi);
      return;
    }
    rect(c, x, y, w - 1, 1, o1);
    rect(c, x, y, 1, h - 1, o1);
    rect(c, x, y + h - 1, w, 1, o2);
    rect(c, x + w - 1, y, 1, h, o2);
    rect(c, x + 1, y + 1, w - 3, 1, i1);
    rect(c, x + 1, y + 1, 1, h - 3, i1);
    rect(c, x + 1, y + h - 2, w - 2, 1, i2);
    rect(c, x + w - 2, y + 1, 1, h - 2, i2);
  }

  function drawDesktop(c, W, H_) {
    rect(c, 0, 0, W, H_, PALETTE.teal);
    // Taskbar
    const tbH = 56;
    rect(c, 0, H_ - tbH, W, tbH, PALETTE.face);
    rect(c, 0, H_ - tbH, W, 3, PALETTE.hi);
    // Start button
    rect(c, 8, H_ - tbH + 8, 128, tbH - 16, PALETTE.face);
    bevel(c, 8, H_ - tbH + 8, 128, tbH - 16, 'button');
    c.save();
    c.font = '700 24px "Noto Sans Sinhala", "Tahoma", sans-serif';
    c.fillStyle = PALETTE.text;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Start', 76, H_ - tbH / 2 + 1);
    c.restore();
  }

  function drawWindow(c, x, y, w, h, title = 'Program', { active = true, bodyCol = PALETTE.face } = {}) {
    rect(c, x, y, w, h, bodyCol);
    bevel(c, x, y, w, h, 'window');

    // Title bar
    const tbH = 42;
    const g = c.createLinearGradient(x + 4, 0, x + w - 4, 0);
    g.addColorStop(0, active ? PALETTE.navy : PALETTE.sh);
    g.addColorStop(1, active ? PALETTE.navy2 : PALETTE.face);
    c.fillStyle = g;
    c.fillRect(x + 5, y + 5, w - 10, tbH);

    // Close [X] button
    const bx = x + w - 38;
    const by = y + 10;
    rect(c, bx, by, 28, 28, PALETTE.face);
    bevel(c, bx, by, 28, 28, 'button');
    c.strokeStyle = PALETTE.text;
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(bx + 7, by + 7);
    c.lineTo(bx + 21, by + 21);
    c.moveTo(bx + 21, by + 7);
    c.lineTo(bx + 7, by + 21);
    c.stroke();

    // Title text
    c.save();
    c.font = '700 22px "Noto Sans Sinhala", "Tahoma", sans-serif';
    c.fillStyle = PALETTE.white;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(title, x + 16, y + 5 + tbH / 2);
    c.restore();
  }

  function drawButton(c, x, y, w, h, label, pressed = false) {
    rect(c, x, y, w, h, PALETTE.face);
    bevel(c, x, y, w, h, pressed ? 'pressed' : 'button');
    c.save();
    c.font = '700 22px "Noto Sans Sinhala", "Tahoma", sans-serif';
    c.fillStyle = PALETTE.text;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, x + w / 2 + (pressed ? 1 : 0), y + h / 2 + (pressed ? 1 : 0));
    c.restore();
  }

  function drawProgress(c, x, y, w, h, prog = 0.5) {
    rect(c, x, y, w, h, PALETTE.white);
    bevel(c, x, y, w, h, 'field');
    const pad = 4;
    const innerW = w - pad * 2;
    const blockW = 16;
    const gap = 4;
    const count = Math.floor((innerW * H.clamp(prog)) / (blockW + gap));
    c.fillStyle = PALETTE.navy;
    for (let i = 0; i < count; i++) {
      c.fillRect(x + pad + i * (blockW + gap), y + pad, blockW, h - pad * 2);
    }
  }

  function wText(c, str, x, y, size = 28, col = PALETTE.text, { align = 'center', weight = '700', family = '"Noto Sans Sinhala", "Tahoma", monospace' } = {}) {
    c.save();
    c.font = `${weight} ${size}px ${family}`;
    c.fillStyle = col;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
    c.restore();
  }

  return { PALETTE, rect, bevel, drawDesktop, drawWindow, drawButton, drawProgress, wText };
})();

