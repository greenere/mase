// IBM 029-style Hollerith encoding and an 80-column card renderer.
// Rows top to bottom: 12, 11, 0, 1..9.
const ROWS = ['12', '11', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const SPECIAL = {
  '&': ['12'], '-': ['11'], '/': ['0', '1'],
  '.': ['12', '3', '8'], '<': ['12', '4', '8'], '(': ['12', '5', '8'], '+': ['12', '6', '8'], '|': ['12', '7', '8'],
  '!': ['11', '2', '8'], '$': ['11', '3', '8'], '*': ['11', '4', '8'], ')': ['11', '5', '8'], ';': ['11', '6', '8'],
  ',': ['0', '3', '8'], '%': ['0', '4', '8'], '_': ['0', '5', '8'], '>': ['0', '6', '8'], '?': ['0', '7', '8'],
  ':': ['2', '8'], '#': ['3', '8'], '@': ['4', '8'], "'": ['5', '8'], '=': ['6', '8'], '"': ['7', '8'],
};

export function hollerith(ch) {
  ch = ch.toUpperCase();
  if (ch === ' ') return [];
  if (ch >= '0' && ch <= '9') return [ch];
  const c = ch.charCodeAt(0);
  if (c >= 65 && c <= 73) return ['12', String(c - 64)];      // A-I
  if (c >= 74 && c <= 82) return ['11', String(c - 73)];      // J-R
  if (c >= 83 && c <= 90) return ['0', String(c - 81)];       // S-Z
  return SPECIAL[ch] || null;
}

export function drawPunchCard(g, w, h, text, { holeColor = '#1d1d1f', stock = '#ecdfb8', ink = '#9c5a3c' } = {}) {
  text = text.toUpperCase().slice(0, 80);
  const pad = w * 0.022;
  const colW = (w - pad * 2) / 80;
  const top = h * 0.12, rowH = (h - top - h * 0.04) / 12;
  // card stock with clipped corner
  g.fillStyle = stock;
  g.beginPath();
  g.moveTo(w * 0.035, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(0, h); g.lineTo(0, h * 0.09); g.closePath();
  g.fill();
  // printed field guides
  g.fillStyle = ink;
  g.font = `${Math.round(rowH * 0.42)}px "Courier New", monospace`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let r = 2; r < 12; r++) {
    for (let col = 0; col < 80; col++) g.fillText(ROWS[r], pad + (col + 0.5) * colW, top + (r + 0.5) * rowH);
  }
  g.font = `${Math.round(rowH * 0.24)}px "Courier New", monospace`;
  for (let col = 0; col < 80; col += 1) {
    g.fillText(String(col + 1), pad + (col + 0.5) * colW, top + 2.95 * rowH);
    g.fillText(String(col + 1), pad + (col + 0.5) * colW, top + 11.95 * rowH);
  }
  // FORTRAN field separators
  g.strokeStyle = ink; g.lineWidth = Math.max(1, w / 800);
  for (const c of [5, 6, 72]) {
    g.beginPath(); g.moveTo(pad + c * colW, top + 2 * rowH); g.lineTo(pad + c * colW, h - h * 0.03); g.stroke();
  }
  // interpreted text along the top edge, as the keypunch printed it
  g.fillStyle = '#2a2622';
  g.font = `600 ${Math.round(top * 0.55)}px "Courier New", monospace`;
  for (let i = 0; i < text.length; i++) g.fillText(text[i], pad + (i + 0.5) * colW, top * 0.55);
  // the holes
  g.fillStyle = holeColor;
  const hw = colW * 0.42, hh = rowH * 0.62;
  for (let i = 0; i < text.length; i++) {
    const rows = hollerith(text[i]);
    if (!rows) continue;
    for (const r of rows) {
      const ri = ROWS.indexOf(r);
      g.fillRect(pad + (i + 0.5) * colW - hw / 2, top + (ri + 0.5) * rowH - hh / 2, hw, hh);
    }
  }
}
