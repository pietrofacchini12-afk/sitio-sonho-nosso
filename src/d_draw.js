// ===================== DESENHO: PERSONAGENS, BICHOS, PLANTAS, ÍCONES =====================
function shade(hex, f) { // f<0 escurece, f>0 clareia
  let c = hex.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join('');
  let r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); }
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2); }

function patternFill(g, pat, col, x, y, w, h) {
  if (!pat || pat === 'lisa') return;
  g.save(); g.clip(); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1.4;
  if (pat === 'listras') for (let i = y + 2; i < y + h; i += 4) g.fillRect(x, i, w, 1.6);
  else if (pat === 'xadrez') { g.globalAlpha = .45; for (let i = x; i < x + w; i += 5) g.fillRect(i, y, 2.2, h); for (let j = y; j < y + h; j += 5) g.fillRect(x, j, w, 2.2); }
  else if (pat === 'bolinhas') for (let i = x + 2; i < x + w; i += 5) for (let j = y + 2; j < y + h; j += 5) { circ(g, i + ((j / 5) % 2) * 2, j, 1.1); g.fill(); }
  else if (pat === 'estrelas') for (let i = x + 3; i < x + w; i += 7) for (let j = y + 3; j < y + h; j += 7) star(g, i, j, 2, col);
  else if (pat === 'flores') for (let i = x + 3; i < x + w; i += 6) for (let j = y + 3; j < y + h; j += 6) { for (let k = 0; k < 4; k++) { circ(g, i + Math.cos(k * 1.57) * 1.3, j + Math.sin(k * 1.57) * 1.3, 1); g.fill(); } }
  g.restore();
}
function star(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fill(); }
function heart(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * .35); g.bezierCurveTo(x, y, x - s * .5, y, x - s * .5, y + s * .35); g.bezierCurveTo(x - s * .5, y + s * .65, x, y + s * .8, x, y + s); g.bezierCurveTo(x, y + s * .8, x + s * .5, y + s * .65, x + s * .5, y + s * .35); g.bezierCurveTo(x + s * .5, y, x, y, x, y + s * .35); g.fill(); }

// ---------- CABELO ----------
function hairBack(g, L, x, hy, r, dir, s) {
  const c = L.hairC, st = L.hair, len = L.len ?? .5;
  g.fillStyle = c;
  if (st === 'cacheado' || st === 'cacheadolongo') {
    const down = st === 'cacheadolongo' ? 10 + len * 26 : 4 + len * 12;
    const wide = r * (st === 'cacheadolongo' ? 1.35 : 1.25);
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2, py = hy + Math.sin(a) * r * .9;
      const yy = py > hy ? py + down * ((Math.sin(a) + 1) / 2) : py;
      circ(g, x + Math.cos(a) * wide, yy, r * .42); g.fill();
    }
    for (let k = 0; k < down; k += 4) { circ(g, x - wide * .8, hy + r * .4 + k, r * .38); g.fill(); circ(g, x + wide * .8, hy + r * .4 + k, r * .38); g.fill(); if (dir === 3) { circ(g, x, hy + r * .4 + k, r * .5); g.fill(); circ(g, x - wide * .4, hy + r * .5 + k, r * .45); g.fill(); circ(g, x + wide * .4, hy + r * .5 + k, r * .45); g.fill(); } }
  } else if (st === 'liso') {
    const down = 6 + len * 30; rr(g, x - r * 1.12, hy - r * .3, r * 2.24, r * .9 + down, [r, r, 6, 6]); g.fill();
  } else if (st === 'blackpower') {
    circ(g, x, hy - r * .25, r * 1.7); g.fill();
  } else if (st === 'rabo') {
    if (dir !== 0) { const sx = dir === 1 ? x + r * .9 : dir === 2 ? x - r * .9 : x; ell(g, sx, hy + r * .5 + len * 8, r * .4, r * .7 + len * 10); g.fill(); }
  } else if (st === 'tranca') {
    for (const side of [-1, 1]) for (let k = 0; k < 4 + len * 8; k++) { circ(g, x + side * r * .95, hy + r * .3 + k * 3.2, r * .3); g.fill(); }
  } else if (st === 'coque') {
    circ(g, x, hy - r * 1.05, r * .55); g.fill();
  }
}
function hairFront(g, L, x, hy, r, dir) {
  const c = L.hairC, c2 = L.hairC2, st = L.hair;
  g.fillStyle = c;
  const cap = (cover = .25) => { g.beginPath(); g.arc(x, hy, r * 1.06, Math.PI * (1 + cover * .2) - .3, Math.PI * 2 - Math.PI * cover * .2 + .3); g.closePath(); g.fill(); };
  if (dir === 3) { // de costas: cabeça toda coberta
    if (st !== 'raspado') { circ(g, x, hy, r * 1.06); g.fill(); }
    else { g.globalAlpha = .6; circ(g, x, hy, r * 1.02); g.fill(); g.globalAlpha = 1; }
    if (st === 'cacheado' || st === 'cacheadolongo' || st === 'blackpower') for (let i = 0; i < 8; i++) { circ(g, x + Math.cos(i) * r * .7, hy + Math.sin(i * 1.7) * r * .6, r * .35); g.fill(); }
    if (st === 'coque') { circ(g, x, hy - r * 1.05, r * .55); g.fill(); }
  } else if (st === 'raspado') { g.globalAlpha = .55; g.beginPath(); g.arc(x, hy, r * 1.02, Math.PI, 0); g.fill(); g.globalAlpha = 1; }
  else if (st === 'curto' || st === 'topete' || st === 'franja' || st === 'liso' || st === 'rabo' || st === 'coque' || st === 'tranca') {
    g.beginPath(); g.arc(x, hy - r * .05, r * 1.08, Math.PI * .95, Math.PI * 2.05); g.lineTo(x + r, hy - r * .1);
    if (st === 'franja' || st === 'liso') { g.lineTo(x + r * .6, hy - r * .05); g.lineTo(x - r * .6, hy - r * .05); }
    else { g.quadraticCurveTo(x + r * .2, hy - r * .75, x - r * .5, hy - r * .35); }
    g.closePath(); g.fill();
    if (dir === 1 || dir === 2) { const sx = dir === 1 ? 1 : -1; g.beginPath(); g.ellipse(x + sx * r * .55, hy - r * .1, r * .6, r * .9, 0, 0, Math.PI * 2); g.fill(); }
    if (st === 'topete') { g.beginPath(); g.moveTo(x - r * .9, hy - r * .6); g.quadraticCurveTo(x - r * .2, hy - r * 1.9, x + r * .95, hy - r * 1.05); g.quadraticCurveTo(x + r * .3, hy - r * .9, x - r * .9, hy - r * .6); g.fill(); g.strokeStyle = shade(c, .35); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - r * .3, hy - r * 1.05); g.quadraticCurveTo(x + r * .1, hy - r * 1.45, x + r * .6, hy - r * 1.1); g.stroke(); }
    if (st === 'franja') { for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(x + i * r * .28 - r * .2, hy - r * .55); g.lineTo(x + i * r * .28, hy - r * .02); g.lineTo(x + i * r * .28 + r * .2, hy - r * .55); g.fill(); } }
    if (st === 'coque') { circ(g, x, hy - r * 1.05, r * .55); g.fill(); }
  } else if (st === 'cacheado' || st === 'cacheadolongo' || st === 'blackpower') {
    const n = st === 'blackpower' ? 0 : 11;
    for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI; circ(g, x + Math.cos(a) * r * 1.0, hy - r * .1 + Math.sin(a) * r * .9, r * .42); g.fill(); }
    if (st !== 'blackpower') for (let i = -2; i <= 2; i++) { circ(g, x + i * r * .38, hy - r * .55 + Math.abs(i) * .6, r * .36); g.fill(); }
    if (st === 'blackpower') { g.beginPath(); g.arc(x, hy - r * .2, r * 1.12, Math.PI * .92, Math.PI * 2.08); g.fill(); }
    if (dir === 1 || dir === 2) { const sx = dir === 1 ? 1 : -1; for (let k = 0; k < 3; k++) { circ(g, x + sx * r * .65, hy - r * .4 + k * r * .45, r * .42); g.fill(); } }
  }
  // brilho e mechas
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x - r * .1, hy - r * .1, r * .8, Math.PI * 1.2, Math.PI * 1.45); g.stroke();
  if (c2) { g.strokeStyle = c2; g.lineWidth = 1.8; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + i * r * .45, hy - r * .95); g.quadraticCurveTo(x + i * r * .6, hy - r * .4, x + i * r * .75, hy - r * .1); g.stroke(); } }
}
function drawHat(g, L, x, hy, r, dir) {
  const h = L.hat, c = L.hatC || '#e10600'; if (!h) return;
  if (h === 'bone') { g.fillStyle = c; g.beginPath(); g.arc(x, hy - r * .25, r * 1.05, Math.PI, 0); g.fill(); g.fillStyle = shade(c, -.25); if (dir === 0) { ell(g, x, hy - r * .25, r * 1.1, r * .3); g.fill(); } else if (dir !== 3) { ell(g, x + (dir === 2 ? r : -r), hy - r * .3, r * .7, r * .2); g.fill(); } }
  else if (h === 'gorro') { g.fillStyle = '#d32f2f'; g.beginPath(); g.moveTo(x - r * 1.05, hy - r * .35); g.quadraticCurveTo(x - r * .2, hy - r * 2.2, x + r * 1.5, hy - r * 1.3); g.lineTo(x + r * 1.05, hy - r * .35); g.fill(); g.fillStyle = '#fff'; rr(g, x - r * 1.15, hy - r * .55, r * 2.3, r * .45, 4); g.fill(); circ(g, x + r * 1.5, hy - r * 1.3, r * .3); g.fill(); }
  else if (h === 'chapeu') { g.fillStyle = '#e9c46a'; ell(g, x, hy - r * .45, r * 1.7, r * .45); g.fill(); g.beginPath(); g.arc(x, hy - r * .5, r * .85, Math.PI, 0); g.fill(); g.fillStyle = c; g.fillRect(x - r * .85, hy - r * .75, r * 1.7, r * .25); }
  else if (h === 'laco') { g.fillStyle = c; const bx = x + r * .55, by = hy - r * .85; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - r * .6, by - r * .4); g.lineTo(bx - r * .6, by + r * .4); g.fill(); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + r * .6, by - r * .4); g.lineTo(bx + r * .6, by + r * .4); g.fill(); circ(g, bx, by, r * .18); g.fill(); }
  else if (h === 'tiara') { g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.arc(x, hy - r * .05, r * 1.02, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else if (h === 'coroa') { for (let i = 0; i < 7; i++) { const a = Math.PI * 1.08 + i / 6 * Math.PI * .84; g.fillStyle = ['#ff5c8a', '#ffcc33', '#ffffff', '#8b5cf6'][i % 4]; circ(g, x + Math.cos(a) * r * 1.02, hy - r * .05 + Math.sin(a) * r * 1.02, r * .25); g.fill(); } }
}
function drawGlasses(g, L, x, ey, r, dir) {
  if (!L.gl || dir === 3) return; const c = L.glC || '#222';
  g.strokeStyle = c; g.lineWidth = 1.3; g.fillStyle = L.gl === 'sol' ? 'rgba(20,20,30,.85)' : 'rgba(200,230,255,.25)';
  const eyes = dir === 0 ? [-r * .4, r * .4] : [dir === 2 ? r * .45 : -r * .45];
  for (const ex of eyes) {
    g.beginPath();
    if (L.gl === 'quadrado') g.rect(x + ex - r * .3, ey - r * .25, r * .6, r * .5);
    else if (L.gl === 'gatinho') { g.moveTo(x + ex - r * .33, ey - r * .28); g.lineTo(x + ex + r * .33, ey - r * .32); g.lineTo(x + ex + r * .28, ey + r * .2); g.lineTo(x + ex - r * .28, ey + r * .2); g.closePath(); }
    else g.arc(x + ex, ey, r * .32, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }
  if (dir === 0) { g.beginPath(); g.moveTo(x - r * .1, ey - r * .05); g.lineTo(x + r * .1, ey - r * .05); g.stroke(); }
  else { g.beginPath(); g.moveTo(x + (dir === 2 ? r * .15 : -r * .15), ey - r * .1); g.lineTo(x + (dir === 2 ? -r * .7 : r * .7), ey - r * .2); g.stroke(); }
}

// ---------- PERSONAGEM ----------
// dir: 0 baixo, 1 esquerda, 2 direita, 3 cima
// ---------- CACHORRO ----------
// ---------- BICHOS DA FAZENDA ----------
function drawCat(g, x, y, t) {
  g.fillStyle = '#3a3a48'; ell(g, x, y - 5, 6, 5); g.fill(); circ(g, x, y - 12, 5); g.fill();
  g.beginPath(); g.moveTo(x - 4.5, y - 14); g.lineTo(x - 3, y - 20); g.lineTo(x - .5, y - 16); g.fill(); g.beginPath(); g.moveTo(x + 4.5, y - 14); g.lineTo(x + 3, y - 20); g.lineTo(x + .5, y - 16); g.fill();
  g.fillStyle = '#ffe066'; circ(g, x - 2, y - 12, 1.3); g.fill(); circ(g, x + 2, y - 12, 1.3); g.fill();
  g.strokeStyle = '#ddd'; g.lineWidth = .6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 2, y - 10); g.lineTo(x + s * 8, y - 11); g.moveTo(x + s * 2, y - 9.5); g.lineTo(x + s * 8, y - 8.5); g.stroke(); }
  g.strokeStyle = '#3a3a48'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 5, y - 3); g.quadraticCurveTo(x + 12, y - 6, x + 10 + Math.sin(t * 2) * 2, y - 14); g.stroke();
  g.fillStyle = '#7a4fb0'; g.font = 'bold 8px Fredoka'; g.textAlign = 'center'; if (Math.sin(t) > .3) g.fillText('?', x + 9, y - 22);
}

// ---------- PLANTAS ----------
// ---------- ÍCONES ----------
function drawIcon(g, key, cx, cy, sz) {
  const I = IT[key]; if (!I) return; const s = sz / 20, c = I.c;
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.lineWidth = 1.4; g.strokeStyle = 'rgba(0,0,0,.35)';
  switch (I.ic) {
    case 'spr': g.restore(); g.save(); g.translate(cx, cy); { const sc = sz / 26; g.scale(sc, sc); spr(g, I.s, 0, 10, .5, 1, 1); } break;
    case 'wood': g.fillStyle = '#7a4a24'; g.save(); g.rotate(-.35); g.fillRect(-9, -4, 18, 8); g.fillStyle = c; g.fillRect(-9, -4, 18, 3); g.fillStyle = '#e9c79a'; g.beginPath(); g.ellipse(9, 0, 3, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#a0703f'; g.beginPath(); g.ellipse(9, 0, 1.5, 2, 0, 0, 7); g.stroke(); g.restore(); break;
    case 'sapling': g.fillStyle = '#8a5a2b'; g.fillRect(-6, 4, 12, 6); g.fillStyle = '#6b4a2a'; g.fillRect(-1, -3, 2, 8); g.fillStyle = c; for (const [a, b2, r] of [[-4, -4, 4], [4, -5, 4], [0, -9, 4.5]]) { circ(g, a, b2, r); g.fill(); } break;
    case 'leaf': g.fillStyle = c; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(Math.cos(i * 1.25) * 3, Math.sin(i * 1.25) * 2.5, 6, 4, i, 0, Math.PI * 2); g.fill(); } break;
    case 'fruit': g.fillStyle = c; circ(g, 0, 1, 8); g.fill(); g.stroke(); g.fillStyle = '#3e8e41'; g.beginPath(); g.ellipse(2, -7, 3, 1.5, -.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; circ(g, -3, -2, 2.2); g.fill(); break;
    case 'berry': g.fillStyle = c; g.beginPath(); g.moveTo(-7, -3); g.quadraticCurveTo(0, -8, 7, -3); g.quadraticCurveTo(4, 7, 0, 9); g.quadraticCurveTo(-4, 7, -7, -3); g.fill(); g.fillStyle = '#ffe066'; for (let i = 0; i < 6; i++) { circ(g, -3 + (i % 3) * 3, -1 + Math.floor(i / 3) * 4, .7); g.fill(); } g.fillStyle = '#3e8e41'; g.fillRect(-4, -7, 8, 2); break;
    case 'grape': g.fillStyle = c; for (const [a, b] of [[-4, -4], [0, -4], [4, -4], [-2, 0], [2, 0], [0, 4]]) { circ(g, a, b, 3.2); g.fill(); } g.fillStyle = '#3e8e41'; g.fillRect(-.8, -10, 1.6, 4); break;
    case 'corn': g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 4.5, 9, .4, 0, 7); g.fill(); g.fillStyle = '#7cb342'; g.beginPath(); g.ellipse(-3, 3, 2.5, 8, .8, 0, 7); g.fill(); break;
    case 'grain': g.strokeStyle = shade(c, -.3); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 2, 9); g.lineTo(i * 3, -4); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(i * 3, -6, 1.8, 3.5, 0, 0, 7); g.fill(); } break;
    case 'flower': g.strokeStyle = '#3e8e41'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -1); g.stroke(); g.fillStyle = c; for (let i = 0; i < 6; i++) { circ(g, Math.cos(i) * 4, -4 + Math.sin(i) * 4, 3.2); g.fill(); } g.fillStyle = key === 'girassol' ? '#6d4c2a' : '#ffe066'; circ(g, 0, -4, 2.4); g.fill(); if (key === 'buque') { g.fillStyle = '#ffe4ec'; g.beginPath(); g.moveTo(-6, 2); g.lineTo(6, 2); g.lineTo(1, 10); g.lineTo(-1, 10); g.fill(); } break;
    case 'egg': g.fillStyle = c; g.beginPath(); g.ellipse(0, 1, 6, 8, 0, 0, 7); g.fill(); g.stroke(); break;
    case 'bottle': g.fillStyle = c; rr(g, -5, -3, 10, 12, 3); g.fill(); g.stroke(); rr(g, -2.5, -9, 5, 6, 1); g.fill(); g.stroke(); if (key === 'leite') { g.fillStyle = '#3b82f6'; g.fillRect(-5, 1, 10, 3); } break;
    case 'fish': g.fillStyle = c; g.beginPath(); g.ellipse(-1, 0, 8, 4.5, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(6, 0); g.lineTo(10, -4); g.lineTo(10, 4); g.fill(); g.fillStyle = '#111'; circ(g, -5, -1, 1); g.fill(); if (key === 'peixelua') { g.fillStyle = 'rgba(255,255,255,.7)'; star(g, 2, -7, 3, '#fffbe0'); } break;
    case 'meat': g.fillStyle = c; g.beginPath(); g.ellipse(-1, 1, 8, 6, -.3, 0, 7); g.fill(); g.fillStyle = '#fff3e0'; circ(g, 6, -5, 2.4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-3, -1, 3, 1.5, -.3, 0, 7); g.fill(); break;
    case 'bread': g.fillStyle = c; rr(g, -9, -4, 18, 10, 5); g.fill(); g.strokeStyle = shade(c, -.3); for (const k of [-4, 0, 4]) { g.beginPath(); g.moveTo(k - 1, -2); g.lineTo(k + 2, 3); g.stroke(); } break;
    case 'cheese': g.fillStyle = c; g.beginPath(); g.moveTo(-9, 6); g.lineTo(9, 6); g.lineTo(9, -2); g.lineTo(-9, -6); g.closePath(); g.fill(); g.fillStyle = shade(c, -.2); circ(g, -3, 1, 1.6); g.fill(); circ(g, 4, 2, 1.2); g.fill(); break;
    case 'plate': g.fillStyle = '#fff'; ell(g, 0, 3, 10, 5); g.fill(); g.stroke(); g.fillStyle = c; ell(g, 0, 1, 6.5, 3.5); g.fill(); if (key === 'ceia') { g.fillStyle = '#e53935'; circ(g, -3, -1, 1.5); g.fill(); g.fillStyle = '#43a047'; circ(g, 3, 0, 1.5); g.fill(); } break;
    case 'sandwich': g.fillStyle = '#d79a4a'; rr(g, -9, -7, 18, 5, 3); g.fill(); g.fillStyle = '#ffd54a'; g.fillRect(-9, -2, 18, 2); g.fillStyle = '#8a3b1d'; g.fillRect(-9, 0, 18, 3); g.fillStyle = '#d79a4a'; rr(g, -9, 3, 18, 4, 2); g.fill(); break;
    case 'sushi': g.fillStyle = '#1f2d2a'; rr(g, -9, -2, 8, 8, 2); g.fill(); rr(g, 1, -2, 8, 8, 2); g.fill(); g.fillStyle = '#fff'; circ(g, -5, 2, 2.8); g.fill(); circ(g, 5, 2, 2.8); g.fill(); g.fillStyle = c; circ(g, -5, 2, 1.4); g.fill(); circ(g, 5, 2, 1.4); g.fill(); break;
    case 'cake': g.fillStyle = c; rr(g, -8, -2, 16, 10, 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(-8, -2, 16, 2.5); g.fillStyle = '#e83a5a'; circ(g, 0, -5, 2.4); g.fill(); if (key === 'bolo') { g.fillStyle = '#ffcc33'; g.fillRect(-.6, -10, 1.2, 4); } break;
    case 'book': g.fillStyle = c; rr(g, -7, -9, 14, 18, 2); g.fill(); g.fillStyle = '#fff'; g.fillRect(4, -8, 2, 16); g.fillStyle = '#ffcc33'; g.fillRect(-4, -4, 7, 1.5); break;
    case 'box': g.fillStyle = c; rr(g, -8, -6, 16, 14, 2); g.fill(); g.fillStyle = '#ffcc33'; g.fillRect(-1.5, -6, 3, 14); g.fillRect(-8, -1, 16, 3); break;
    case 'shirt': g.fillStyle = c; g.beginPath(); g.moveTo(-4, -8); g.lineTo(-10, -4); g.lineTo(-7, 0); g.lineTo(-6, -1); g.lineTo(-6, 9); g.lineTo(6, 9); g.lineTo(6, -1); g.lineTo(7, 0); g.lineTo(10, -4); g.lineTo(4, -8); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(-6, 1, 12, 2); break;
    case 'pad': g.fillStyle = c; rr(g, -10, -5, 20, 11, 5); g.fill(); g.fillStyle = '#fff'; g.fillRect(-7, -1, 5, 1.6); g.fillRect(-5.3, -2.7, 1.6, 5); g.fillStyle = '#e53935'; circ(g, 5, -1, 1.6); g.fill(); g.fillStyle = '#3b82f6'; circ(g, 7.5, 1.5, 1.6); g.fill(); break;
    case 'ball': g.fillStyle = c; circ(g, 0, 0, 8.5); g.fill(); g.stroke(); g.fillStyle = key === 'bola' ? '#222' : '#3b82f6'; if (key === 'bola') { g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * 3.5, Math.sin(a) * 3.5); } g.fill(); } else { g.lineWidth = 2; g.strokeStyle = '#3b82f6'; g.beginPath(); g.arc(-8, 0, 9, -.8, .8); g.stroke(); g.beginPath(); g.arc(8, 0, 9, Math.PI - .8, Math.PI + .8); g.stroke(); } break;
    case 'bone': g.fillStyle = c; g.fillRect(-6, -2, 12, 4); for (const a of [-6, 6]) for (const b of [-2.5, 2.5]) { circ(g, a, b, 2.8); g.fill(); } break;
    case 'note': g.fillStyle = c; rr(g, -9, -7, 18, 14, 2); g.fill(); g.stroke(); heart(g, 0, -4, 8, '#e0245e'); break;
  }
  g.restore();
}
function iconCanvas(key, size = 40) {
  const c = document.createElement('canvas'); const d = Math.min(2, devicePixelRatio || 1); c.width = c.height = size * d;
  const g = c.getContext('2d'); g.scale(d, d); drawIcon(g, key, size / 2, size / 2, size * .8); return c;
}
