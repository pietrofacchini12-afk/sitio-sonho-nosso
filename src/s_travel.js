// ===================== VIAGENS PELO MUNDO (lugares de verdade pra andar e explorar) =====================
// 8 destinos em 7 países (2 vilas na Itália). Cada um: mapa andável, moradores, comida típica, lembrança escondida,
// ponto de foto a dois e 4 missões no capítulo 14.
const R_ = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

Object.assign(IT, {
  pastelnata: { n: 'Pastel de nata', ic: 'cake', c: '#f2c14e', p: 70, food: 1, gift: 1 },
  gelato: { n: 'Gelato de pistache', ic: 'cake', c: '#a5d6a7', p: 75, food: 1, gift: 1 },
  pizza: { n: 'Pizza napolitana', ic: 'plate', c: '#e53935', p: 90, food: 1, gift: 1 },
  croissant: { n: 'Croissant', ic: 'bread', c: '#e6a84b', p: 70, food: 1, gift: 1 },
  fondue: { n: 'Fondue de queijo', ic: 'cheese', c: '#ffd54f', p: 110, food: 1, gift: 1 },
  gyros: { n: 'Gyros grego', ic: 'sandwich', c: '#d7a86e', p: 85, food: 1, gift: 1 },
  mochi: { n: 'Mochi com matcha', ic: 'sushi', c: '#8bc34a', p: 90, food: 1, gift: 1 },
  barbagiuan: { n: 'Barbagiuan', ic: 'bread', c: '#d9a441', p: 95, food: 1, gift: 1 }
});
Object.assign(CHAPTERS, { 14: 'Pelo mundo' });

// ---------- estilos de casa ----------
const HSTY = {
  branca: { walls: ['#f7f4ec', '#fbf8f0'], band: ['#2f6db5', '#e9b72a'], roof: 'terra', sh: ['#2f6db5', '#e9b72a'], door: '#5b3a24', floors: [1, 1, 2], bouga: 1 },
  toscana: { walls: ['#d9b98a', '#cfa877', '#e0c79e'], tex: 'stone', roof: 'terra', sh: ['#4e7a4a', '#6b8f5a'], door: '#6b4426', floors: [2, 2, 3], arch: 1 },
  amalfi: { walls: ['#f6c89f', '#f7e08b', '#f4b6b0', '#fbe3c8', '#f1a77e'], roof: 'flat', sh: ['#3f8fb5', '#2f7d6d'], door: '#2e6f8e', floors: [2, 2, 3], bal: 1, lemon: 1 },
  provence: { walls: ['#e3cfa6', '#d8c094', '#ead9b6'], tex: 'stone', roof: 'terra', sh: ['#8aa9c9', '#a99bc9', '#8fb8a6'], door: '#7f9cba', floors: [1, 2, 2], lav: 1 },
  chalet: { walls: ['#7a4a2a', '#8a5530', '#6e4226'], tex: 'plank', base: '#e8e4dc', roof: 'chalet', sh: ['#3a2416'], door: '#4a2c18', floors: [2, 2, 2], ger: 1 },
  cicladica: { walls: ['#fbfbf8', '#f6f4ee'], roof: 'flat', dome: .5, sh: ['#1f5fbf', '#2a78c9'], door: '#1f5fbf', floors: [1, 1, 2], round: 1, bouga: 1 },
  machiya: { walls: ['#5a3a26', '#4e3221', '#634030'], tex: 'lattice', roof: 'jp', sh: ['#3a261a'], door: '#2b1b12', floors: [1, 1, 2], noren: 1 },
  riviera: { walls: ['#f3dcc0', '#f2c6a8', '#f6e7b0', '#eac3b5'], roof: 'terra', sh: ['#3d6b4f', '#6b8fa0'], door: '#3b2a20', floors: [3, 3, 2], bal: 1 }
};
function houseH(st, seed) { const S = HSTY[st]; const fl = S.floors[Math.floor(hash(seed, 13) * S.floors.length)]; return fl; }
function drawEuroHouse(g, cx, base, st, seed, w = 120) {
  const S = HSTY[st], night = isNight();
  const wall = S.walls[Math.floor(hash(seed, 11) * S.walls.length)], shut = S.sh[Math.floor(hash(seed, 12) * S.sh.length)];
  const fl = houseH(st, seed), fh = fl * 34 + 12, x0 = Math.round(cx - w / 2), y0 = Math.round(base - fh);
  softShadow(g, cx, base - 2, w / 2 + 8, 8, .22);
  // parede
  R_(g, x0, y0, w, fh, wall);
  if (S.tex === 'stone') for (let i = 0; i < 46; i++) { const rx = x0 + 2 + hash(seed, i, 1) * (w - 10), ry = y0 + 2 + hash(seed, i, 2) * (fh - 8); R_(g, rx, ry, 5 + hash(seed, i, 3) * 4, 3, shade(wall, hash(seed, i, 4) < .5 ? -.08 : .07)); }
  if (S.tex === 'plank') { for (let y = y0 + 4; y < base; y += 5) R_(g, x0, y, w, 1, shade(wall, -.22)); }
  if (S.tex === 'lattice') { for (let x = x0 + 3; x < x0 + w; x += 4) R_(g, x, y0, 1, fh, shade(wall, .18)); R_(g, x0, y0 + fh / 2, w, 2, shade(wall, -.25)); }
  if (S.base) R_(g, x0, base - 12, w, 12, S.base), R_(g, x0, base - 12, w, 1, '#bdb7ab');
  if (S.band) { const bc = S.band[Math.floor(hash(seed, 14) * S.band.length)]; R_(g, x0, base - 9, w, 9, bc); R_(g, x0, y0, 4, fh, bc); R_(g, x0 + w - 4, y0, 4, fh, bc); }
  R_(g, x0 + w - 5, y0, 5, fh, 'rgba(0,0,0,.08)'); R_(g, x0, base - 3, w, 3, 'rgba(0,0,0,.22)');
  // janelas
  const glass = night ? '#ffd88a' : '#35506a', refl = night ? '#fff1c4' : '#9cc6e2';
  for (let f = 0; f < fl; f++) {
    const wy = base - 12 - (f + 1) * 34 + 10;
    for (let i = 0; i < 3; i++) {
      if (f === 0 && i === 1) continue;
      const wx = Math.round(x0 + w * (i + .5) / 3 - 6);
      if (S.round) { R_(g, wx - 1, wy - 1, 14, 18, shade(wall, -.12)); }
      R_(g, wx, wy, 12, 16, glass); R_(g, wx + 2, wy + 2, 2, 7, refl);
      if (S.arch || S.round) { R_(g, wx, wy - 3, 12, 3, glass); R_(g, wx + 1, wy - 4, 10, 1, glass); R_(g, wx, wy - 4, 1, 1, wall); R_(g, wx + 11, wy - 4, 1, 1, wall); }
      if (S.tex === 'lattice') { for (let k = 1; k < 4; k++) R_(g, wx + k * 3, wy, 1, 16, '#c9a77a'); }
      else { R_(g, wx + 5, wy, 2, 16, shade(wall, -.25)); R_(g, wx, wy + 7, 12, 1, shade(wall, -.25)); }
      if (S.sh && !S.round && S.tex !== 'lattice') { R_(g, wx - 6, wy, 5, 16, shut); R_(g, wx + 13, wy, 5, 16, shut); for (let k = 2; k < 16; k += 3) { R_(g, wx - 6, wy + k, 5, 1, shade(shut, -.25)); R_(g, wx + 13, wy + k, 5, 1, shade(shut, -.25)); } }
      if (S.bal && f > 0 && i === 1) { R_(g, wx - 10, wy + 16, 32, 3, '#3a3a3a'); for (let k = 0; k < 32; k += 4) R_(g, wx - 10 + k, wy + 8, 1, 9, '#3a3a3a'); R_(g, wx - 10, wy + 8, 32, 1, '#3a3a3a'); }
      else if (S.ger || S.lav || (hash(seed, f, i) < .5 && !S.noren)) {
        R_(g, wx - 2, wy + 16, 16, 4, '#7a4a2a');
        const fc = S.ger ? '#e53935' : S.lav ? '#9575cd' : pick2(['#e0458f', '#ff7043', '#f5f5f5'], seed + f + i);
        for (let k = 0; k < 5; k++) { R_(g, wx - 1 + k * 3, wy + 13 + (k % 2), 3, 3, fc); R_(g, wx + k * 3, wy + 16, 2, 1, '#4caf50'); }
      }
    }
  }
  // porta
  const dx = Math.round(cx - 9), dy = base - 28;
  R_(g, dx - 2, dy - 2, 22, 30, shade(wall, -.18)); R_(g, dx, dy, 18, 28, S.door);
  if (S.arch || S.round) { R_(g, dx - 2, dy - 5, 22, 3, shade(wall, -.18)); R_(g, dx + 1, dy - 3, 16, 3, S.door); }
  R_(g, dx + 2, dy + 2, 6, 24, shade(S.door, .12)); R_(g, dx + 10, dy + 2, 6, 24, shade(S.door, .06)); R_(g, dx + 13, dy + 14, 2, 2, '#e8c15a');
  R_(g, dx - 3, base - 2, 24, 3, '#9e9e9e');
  if (S.noren) { R_(g, dx - 4, dy - 2, 26, 11, '#22376b'); for (let k = 0; k < 3; k++) R_(g, dx - 4 + k * 9 + 8, dy - 2, 1, 11, '#5a3a26'); R_(g, cx - 2, dy + 2, 4, 4, '#f5f5f5'); lantern(g, x0 + 10, dy + 4); }
  if (S.lav) { for (const s of [-1, 1]) { const px = cx + s * 20; R_(g, px - 5, base - 9, 10, 8, '#b5651d'); for (let k = 0; k < 4; k++) R_(g, px - 4 + k * 2.5, base - 16 + (k % 2) * 2, 2, 7, '#8e6cc9'); } }
  // telhado
  if (S.roof === 'terra') {
    const rc = '#c4643a', ry = y0 - 30;
    R_(g, x0 - 6, ry, w + 12, 32, rc);
    for (let r = 0; r < 6; r++) { const yy = ry + 2 + r * 5; R_(g, x0 - 6, yy + 3, w + 12, 2, shade(rc, -.22)); for (let x = x0 - 6 + (r % 2) * 4; x < x0 + w + 6; x += 8) R_(g, x, yy, 1, 4, shade(rc, -.15)), R_(g, x + 2, yy, 3, 1, shade(rc, .18)); }
    R_(g, x0 - 6, ry - 2, w + 12, 4, '#9c4528'); R_(g, x0 - 6, y0 + 1, w + 12, 3, 'rgba(0,0,0,.25)');
    if (hash(seed, 21) < .6) { const chx = x0 + 18 + hash(seed, 22) * (w - 40); R_(g, chx, ry - 14, 10, 16, shade(wall, -.1)); R_(g, chx - 1, ry - 16, 12, 3, '#9c4528'); }
  } else if (S.roof === 'flat') {
    R_(g, x0 - 2, y0 - 10, w + 4, 10, shade(wall, .05)); R_(g, x0 - 2, y0 - 10, w + 4, 2, shade(wall, -.06)); R_(g, x0 - 2, y0 - 1, w + 4, 2, 'rgba(0,0,0,.12)');
    if (S.dome && hash(seed, 15) < S.dome) { const dcx = cx + (hash(seed, 16) - .5) * 40; g.fillStyle = '#1f5fbf'; g.beginPath(); g.arc(dcx, y0 - 10, 18, Math.PI, 0); g.fill(); g.fillStyle = '#3b7fe0'; g.beginPath(); g.arc(dcx - 5, y0 - 16, 6, Math.PI, 0); g.fill(); R_(g, dcx - 1, y0 - 36, 2, 9, '#fff'); R_(g, dcx - 4, y0 - 33, 8, 2, '#fff'); }
    else if (S.lemon) { R_(g, x0 + 6, y0 - 22, w - 12, 2, '#7a4a2a'); for (let k = 0; k < 8; k++) { R_(g, x0 + 10 + k * (w - 24) / 7, y0 - 26, 6, 6, '#5d9b3a'); if (k % 2) R_(g, x0 + 12 + k * (w - 24) / 7, y0 - 23, 3, 3, '#ffe14d'); } }
  } else if (S.roof === 'chalet') {
    const ov = 12, top = y0 - 46;
    g.fillStyle = wall; g.beginPath(); g.moveTo(x0, y0); g.lineTo(cx, top + 8); g.lineTo(x0 + w, y0); g.fill();
    for (let y = top + 12; y < y0; y += 5) R_(g, cx - (y - top) * w / 2 / 46, y, (y - top) * w / 46, 1, shade(wall, -.22));
    R_(g, cx - 5, y0 - 26, 10, 12, glass);
    g.strokeStyle = '#3a2416'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 - ov, y0 + 4); g.lineTo(cx, top); g.lineTo(x0 + w + ov, y0 + 4); g.stroke();
    if (winterArt()) { g.strokeStyle = '#f4f8ff'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 - ov + 2, y0); g.lineTo(cx, top - 3); g.lineTo(x0 + w + ov - 2, y0); g.stroke(); }
    g.lineCap = 'butt';
  } else if (S.roof === 'jp') {
    const rc = '#4a4f57', ry = y0 - 22;
    R_(g, x0 - 8, ry, w + 16, 22, rc); for (let x = x0 - 8; x < x0 + w + 8; x += 4) R_(g, x, ry, 1, 22, shade(rc, .15));
    R_(g, x0 - 10, y0 - 2, w + 20, 4, '#2f3338'); R_(g, x0 - 12, y0 - 5, 4, 3, '#2f3338'); R_(g, x0 + w + 8, y0 - 5, 4, 3, '#2f3338');
    R_(g, x0 - 8, ry - 3, w + 16, 4, '#2f3338');
  }
  if (S.bouga && hash(seed, 31) < .7) { const bx = hash(seed, 32) < .5 ? x0 + 2 : x0 + w - 26; for (let k = 0; k < 18; k++) R_(g, bx + hash(seed, k, 5) * 24, y0 - 4 + hash(seed, k, 6) * 22, 4, 4, k % 3 ? '#e0458f' : '#c2185b'); for (let k = 0; k < 6; k++) R_(g, bx + hash(seed, k, 7) * 24, y0 + hash(seed, k, 8) * 18, 3, 3, '#4c8c3a'); }
  if (gameClock().m === 11 && !S.noren) xmasLights(g, x0 + 2, x0 + w - 2, y0 + 3, gtime, 3);
}
function pick2(a, s) { return a[Math.floor(hash(s, 99) * a.length)]; }
function lantern(g, x, y) { R_(g, x - 1, y - 4, 2, 3, '#222'); g.fillStyle = isNight() ? '#ff6b4a' : '#e53935'; g.beginPath(); g.ellipse(x, y + 4, 5, 7, 0, 0, 7); g.fill(); R_(g, x - 4, y + 1, 8, 1, 'rgba(0,0,0,.25)'); R_(g, x - 4, y + 6, 8, 1, 'rgba(0,0,0,.25)'); if (isNight()) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,140,80,.25)'; circ(g, x, y + 4, 14); g.fill(); g.globalCompositeOperation = 'source-over'; } }

// ---------- marcos (landmarks) ----------
function stoneBlocks(g, x, y, w, h, c, seed, n = 60) { R_(g, x, y, w, h, c); for (let i = 0; i < n; i++) R_(g, x + hash(seed, i, 1) * (w - 6), y + hash(seed, i, 2) * (h - 3), 4 + hash(seed, i, 3) * 5, 3, shade(c, hash(seed, i, 4) < .5 ? -.1 : .08)); }
function crenel(g, x, y, w, c) { for (let k = 0; k < w; k += 10) R_(g, x + k, y - 6, 6, 6, c); }
const MARKS = {
  castelo(g, cx, b) { // Castelo de Óbidos
    const c = '#cdbf9f';
    stoneBlocks(g, cx - 100, b - 90, 200, 90, c, 1, 90); crenel(g, cx - 100, b - 90, 200, c);
    for (const s of [-1, 1]) { const tx = cx + s * 88 - 18; stoneBlocks(g, tx, b - 128, 36, 128, shade(c, -.04), 2 + s, 40); crenel(g, tx, b - 128, 36, shade(c, -.04)); R_(g, tx + 14, b - 110, 8, 12, '#3b3226'); }
    stoneBlocks(g, cx - 28, b - 160, 56, 160, shade(c, .03), 5, 60); crenel(g, cx - 28, b - 160, 56, shade(c, .03));
    R_(g, cx - 3, b - 198, 2, 38, '#555'); g.fillStyle = '#c62828'; g.fillRect(cx - 1, b - 198, 18, 7); g.fillStyle = '#2e7d32'; g.fillRect(cx - 1, b - 191, 7, 5);
    R_(g, cx - 16, b - 40, 32, 40, '#3b3226'); g.fillStyle = '#3b3226'; g.beginPath(); g.arc(cx, b - 40, 16, Math.PI, 0); g.fill();
    for (const s of [-1, 1]) R_(g, cx + s * 14 - 3, b - 130, 6, 14, '#3b3226');
    R_(g, cx - 100, b - 3, 200, 3, 'rgba(0,0,0,.2)');
    for (let k = 0; k < 10; k++) R_(g, cx - 96 + hash(k, 3) * 190, b - 70 + hash(k, 4) * 60, 5, 5, k % 2 ? '#e0458f' : '#4c8c3a');
  },
  torres(g, cx, b) { // San Gimignano
    const c = '#b89a74';
    for (const [dx, w, h, s] of [[-70, 30, 190, 1], [-20, 26, 220, 2], [40, 32, 175, 3], [78, 22, 140, 4]]) {
      stoneBlocks(g, cx + dx - w / 2, b - h, w, h, shade(c, (s % 2 ? -.05 : .04)), s * 7, h / 4);
      R_(g, cx + dx - w / 2, b - h - 3, w, 4, shade(c, -.2)); R_(g, cx + dx + w / 2 - 4, b - h, 4, h, 'rgba(0,0,0,.12)');
      for (let y = b - h + 16; y < b - 70; y += 26) R_(g, cx + dx - 3, y, 6, 9, '#2e261d');
    }
    // Collegiata (fachada simples com escadaria)
    stoneBlocks(g, cx - 46, b - 70, 92, 70, '#d2b48c', 9, 40);
    g.fillStyle = '#d2b48c'; g.beginPath(); g.moveTo(cx - 50, b - 70); g.lineTo(cx, b - 96); g.lineTo(cx + 50, b - 70); g.fill();
    R_(g, cx - 50, b - 72, 100, 3, '#a67c52'); circ(g, cx, b - 78, 7); g.fillStyle = '#5d4632'; g.fill();
    for (const s of [-1, 0, 1]) R_(g, cx + s * 26 - 7, b - 42, 14, 26, '#4a3424');
    for (let k = 0; k < 4; k++) R_(g, cx - 54 + k * 2, b - 16 + k * 4, 108 - k * 4, 4, shade('#cfc6b6', -k * .04));
  },
  cupula(g, cx, b) { // Positano: Santa Maria Assunta
    // cúpula de majólica
    const dcx = cx + 30, dy = b - 112;
    R_(g, dcx - 38, dy, 76, 20, '#f3e6cf');
    for (let r = 0; r < 38; r++) { const ww = Math.sqrt(38 * 38 - r * r) * 2; for (let x = -ww / 2; x < ww / 2; x += 6) R_(g, dcx + x, dy - r, 6, 1, ((Math.floor(x / 6) + Math.floor(r / 5)) % 3 === 0) ? '#f6c945' : ((Math.floor(x / 6) + Math.floor(r / 5)) % 3 === 1 ? '#2f8f6a' : '#2a6fb0')); }
    R_(g, dcx - 3, dy - 52, 6, 14, '#f3e6cf'); R_(g, dcx - 1, dy - 62, 2, 10, '#e0c15a'); R_(g, dcx - 4, dy - 58, 8, 2, '#e0c15a');
    // fachada
    R_(g, cx - 70, b - 92, 110, 92, '#f7efe0'); R_(g, cx - 70, b - 92, 110, 4, '#e2d3b6');
    g.fillStyle = '#f7efe0'; g.beginPath(); g.moveTo(cx - 74, b - 92); g.lineTo(cx - 15, b - 120); g.lineTo(cx + 44, b - 92); g.fill();
    R_(g, cx - 28, b - 44, 26, 44, '#6b4426'); g.fillStyle = '#6b4426'; g.beginPath(); g.arc(cx - 15, b - 44, 13, Math.PI, 0); g.fill();
    circ(g, cx - 15, b - 92, 8); g.fillStyle = '#9cc6e2'; g.fill();
    for (const s of [-1, 1]) R_(g, cx - 15 + s * 36 - 5, b - 70, 10, 18, '#35506a');
    // campanário
    R_(g, cx - 108, b - 150, 34, 150, '#efe2c9'); R_(g, cx - 108, b - 150, 34, 4, '#c9b38f'); R_(g, cx - 100, b - 136, 18, 22, '#3b3226'); R_(g, cx - 94, b - 130, 6, 8, '#d4a23a');
    g.fillStyle = '#c4643a'; g.beginPath(); g.moveTo(cx - 112, b - 150); g.lineTo(cx - 91, b - 176); g.lineTo(cx - 70, b - 150); g.fill();
  },
  chateau(g, cx, b) { // Gordes
    const c = '#d8c094';
    stoneBlocks(g, cx - 80, b - 130, 160, 130, c, 31, 100); crenel(g, cx - 80, b - 130, 160, c);
    for (const s of [-1, 1]) { const tx = cx + s * 80; g.fillStyle = shade(c, -.04); g.fillRect(tx - 20, b - 150, 40, 150); for (let i = 0; i < 30; i++) R_(g, tx - 18 + hash(i, s, 1) * 34, b - 148 + hash(i, s, 2) * 146, 5, 3, shade(c, -.12)); R_(g, tx - 20, b - 150, 6, 150, 'rgba(255,255,255,.12)'); R_(g, tx + 14, b - 150, 6, 150, 'rgba(0,0,0,.12)'); g.fillStyle = '#8c7a5e'; g.beginPath(); g.moveTo(tx - 24, b - 150); g.lineTo(tx, b - 182); g.lineTo(tx + 24, b - 150); g.fill(); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) R_(g, cx - 54 + i * 32, b - 108 + r * 42, 10, 16, '#4a3c2c');
    R_(g, cx - 14, b - 36, 28, 36, '#6b5338'); g.fillStyle = '#6b5338'; g.beginPath(); g.arc(cx, b - 36, 14, Math.PI, 0); g.fill();
  },
  igrejasuica(g, cx, b) { // Grindelwald
    R_(g, cx - 64, b - 70, 100, 70, '#f6f3ee'); R_(g, cx + 30, b - 70, 6, 70, 'rgba(0,0,0,.08)');
    g.fillStyle = '#5b5f66'; g.beginPath(); g.moveTo(cx - 72, b - 66); g.lineTo(cx - 14, b - 104); g.lineTo(cx + 44, b - 66); g.fill();
    if (winterArt()) { g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(cx - 68, b - 68); g.lineTo(cx - 14, b - 102); g.lineTo(cx + 40, b - 68); g.lineTo(cx - 14, b - 94); g.fill(); }
    for (let i = 0; i < 3; i++) { R_(g, cx - 50 + i * 30, b - 54, 10, 20, '#35506a'); R_(g, cx - 50 + i * 30, b - 57, 10, 3, '#35506a'); }
    R_(g, cx + 36, b - 130, 34, 130, '#f6f3ee'); R_(g, cx + 64, b - 130, 6, 130, 'rgba(0,0,0,.08)');
    R_(g, cx + 45, b - 118, 16, 16, '#fff'); circ(g, cx + 53, b - 110, 7); g.fillStyle = '#222'; g.fill(); R_(g, cx + 52, b - 116, 2, 6, '#fff');
    g.fillStyle = '#3e3a36'; g.beginPath(); g.moveTo(cx + 32, b - 130); g.lineTo(cx + 53, b - 210); g.lineTo(cx + 74, b - 130); g.fill();
    g.fillStyle = '#56504a'; g.beginPath(); g.moveTo(cx + 53, b - 210); g.lineTo(cx + 74, b - 130); g.lineTo(cx + 60, b - 130); g.fill();
    R_(g, cx + 52, b - 222, 2, 12, '#d4a23a'); R_(g, cx - 24, b - 32, 20, 32, '#6b4426');
  },
  azul(g, cx, b) { // Oia: igrejinha de cúpula azul
    R_(g, cx - 70, b - 80, 120, 80, '#fbfbf8'); R_(g, cx + 44, b - 80, 6, 80, 'rgba(0,0,0,.06)');
    g.fillStyle = '#1f5fbf'; g.beginPath(); g.arc(cx - 10, b - 80, 44, Math.PI, 0); g.fill(); g.fillStyle = '#3b7fe0'; g.beginPath(); g.arc(cx - 22, b - 92, 16, Math.PI, 0); g.fill();
    for (let k = -3; k <= 3; k++) R_(g, cx - 10 + k * 12, b - 84 - Math.sqrt(Math.max(0, 1936 - k * k * 144)) * .9, 1, Math.sqrt(Math.max(0, 1936 - k * k * 144)) * .9, 'rgba(0,0,0,.12)');
    R_(g, cx - 12, b - 140, 4, 20, '#fff'); R_(g, cx - 17, b - 134, 14, 3, '#fff');
    R_(g, cx - 22, b - 38, 24, 38, '#1f5fbf'); g.fillStyle = '#1f5fbf'; g.beginPath(); g.arc(cx - 10, b - 38, 12, Math.PI, 0); g.fill();
    // campanário de arcos com sinos
    R_(g, cx + 50, b - 120, 46, 120, '#fbfbf8');
    for (const [ax, ay] of [[0, -100], [-1, -72], [1, -72]]) { const x = cx + 73 + ax * 12 - 6, y = b + ay; R_(g, x, y, 12, 18, '#bcd7f5'); g.fillStyle = '#bcd7f5'; g.beginPath(); g.arc(x + 6, y, 6, Math.PI, 0); g.fill(); g.fillStyle = '#d4a23a'; g.beginPath(); g.arc(x + 6, y + 6, 4, Math.PI, 0); g.fill(); }
    R_(g, cx + 72, b - 136, 3, 16, '#fff'); R_(g, cx + 67, b - 131, 13, 3, '#fff');
  },
  pagode(g, cx, b) { // Kyoto: pagode de 5 andares
    const wood = '#b23a2a', roof = '#3d4148';
    R_(g, cx - 56, b - 10, 112, 10, '#9e9e9e'); R_(g, cx - 60, b - 14, 120, 4, '#bdbdbd');
    let y = b - 14; let w = 84;
    for (let i = 0; i < 5; i++) {
      const h = 26; R_(g, cx - w / 2 + 8, y - h, w - 16, h, wood); for (let k = cx - w / 2 + 12; k < cx + w / 2 - 12; k += 8) R_(g, k, y - h + 4, 2, h - 6, shade(wood, -.3));
      R_(g, cx - w / 2 + 8, y - h, w - 16, 3, '#f1e4c8');
      y -= h; const rw = w + 22; R_(g, cx - rw / 2, y - 8, rw, 8, roof); R_(g, cx - rw / 2 - 4, y - 2, 6, 3, roof); R_(g, cx + rw / 2 - 2, y - 2, 6, 3, roof); R_(g, cx - rw / 2 - 6, y - 5, 4, 3, roof); R_(g, cx + rw / 2 + 2, y - 5, 4, 3, roof);
      for (let k = cx - rw / 2; k < cx + rw / 2; k += 4) R_(g, k, y - 8, 1, 6, shade(roof, .18));
      y -= 8; w -= 10;
    }
    R_(g, cx - 2, y - 44, 4, 44, '#b8860b'); for (let k = 0; k < 6; k++) R_(g, cx - 5, y - 40 + k * 6, 10, 2, '#d4a23a');
  },
  cassino(g, cx, b) { // Monte Carlo
    const c = '#efe0c2';
    R_(g, cx - 96, b - 86, 192, 86, c); R_(g, cx - 96, b - 86, 192, 6, '#d9c59c'); R_(g, cx - 96, b - 46, 192, 3, '#d9c59c');
    for (let i = 0; i < 9; i++) { const x = cx - 86 + i * 21; R_(g, x, b - 78, 10, 24, isNight() ? '#ffd88a' : '#4d6a80'); R_(g, x, b - 38, 10, 30, isNight() ? '#ffd88a' : '#4d6a80'); g.fillStyle = isNight() ? '#ffd88a' : '#4d6a80'; g.beginPath(); g.arc(x + 5, b - 78, 5, Math.PI, 0); g.fill(); }
    for (const s of [-1, 1]) { const tx = cx + s * 80; R_(g, tx - 16, b - 132, 32, 50, c); R_(g, tx - 16, b - 132, 32, 4, '#d9c59c'); g.fillStyle = '#5fae8f'; g.beginPath(); g.moveTo(tx - 18, b - 132); g.quadraticCurveTo(tx, b - 176, tx + 18, b - 132); g.fill(); R_(g, tx - 1, b - 168, 2, 10, '#d4a23a'); R_(g, tx - 6, b - 118, 12, 18, '#4d6a80'); }
    R_(g, cx - 24, b - 112, 48, 30, c); circ(g, cx, b - 98, 10); g.fillStyle = '#fff'; g.fill(); R_(g, cx - 1, b - 104, 2, 7, '#222'); R_(g, cx, b - 99, 5, 2, '#222');
    g.fillStyle = '#5fae8f'; g.beginPath(); g.moveTo(cx - 30, b - 112); g.quadraticCurveTo(cx, b - 136, cx + 30, b - 112); g.fill();
    R_(g, cx - 20, b - 30, 40, 30, '#3b2a20'); R_(g, cx - 34, b - 34, 68, 4, '#c62828');
    for (const s of [-1, 1]) palm(g, cx + s * 120, b + 4);
  }
};
function palm(g, x, y) { softShadow(g, x, y, 12, 4, .2); for (let i = 0; i < 9; i++) R_(g, x - 3 + Math.sin(i * .3) * 3, y - 8 - i * 9, 6, 9, i % 2 ? '#8d6e4a' : '#7a5c3c'); const tx = x + Math.sin(2.7) * 3, ty = y - 88; g.fillStyle = '#3f8f3a'; for (let a = 0; a < 7; a++) { const an = a / 7 * Math.PI * 2 + Math.sin(gtime + x) * .05; g.beginPath(); g.ellipse(tx + Math.cos(an) * 18, ty + Math.sin(an) * 7 + 4, 22, 5, an, 0, 7); g.fill(); } }

// ---------- enfeites temáticos ----------
function drawVines(g, x0, y, w, lav) {
  for (let x = x0; x < x0 + w; x += 16) {
    if (lav) { R_(g, x, y - 3, 16, 4, '#5e7d3a'); g.fillStyle = '#6a4bb0'; g.beginPath(); g.ellipse(x + 8, y - 10, 10, 11, 0, 0, 7); g.fill(); g.fillStyle = '#8e6cc9'; g.beginPath(); g.ellipse(x + 7, y - 14, 7, 7, 0, 0, 7); g.fill(); g.fillStyle = '#b39ddb'; for (let k = 0; k < 4; k++) R_(g, x + 2 + k * 3.5, y - 22 + (k % 2) * 3, 2, 3, '#b39ddb'); continue; }
    R_(g, x + 7, y - 20, 2, 20, '#6b4a2a'); g.fillStyle = '#4f8f3a'; g.beginPath(); g.ellipse(x + 8, y - 16, 10, 7, 0, 0, 7); g.fill(); g.fillStyle = '#62a548'; g.beginPath(); g.ellipse(x + 5, y - 19, 5, 4, 0, 0, 7); g.fill();
    if (hash(x, y) < .6) { R_(g, x + 9, y - 13, 3, 3, '#5b2a6e'); R_(g, x + 11, y - 11, 3, 3, '#6a3580'); }
  }
  R_(g, x0, y - 17, w, 1, 'rgba(60,40,20,.6)');
}
function drawUmbrella(g, x, y, c) { R_(g, x - 1, y - 30, 2, 30, '#ddd'); g.fillStyle = c; g.beginPath(); g.moveTo(x - 22, y - 26); g.quadraticCurveTo(x, y - 46, x + 22, y - 26); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 8, y - 29); g.quadraticCurveTo(x, y - 46, x + 8, y - 29); g.fill(); R_(g, x - 14, y - 4, 22, 9, pick2(['#ff7043', '#4fc3f7', '#ffd54f'], x)); }
function drawBoat(g, x, y, c, t, yacht) {
  const by = y + Math.sin(t * 1.6 + x) * 1.5;
  if (yacht) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x, by + 2, 50, 6, 0, 0, 7); g.fill(); g.fillStyle = '#fafafa'; g.beginPath(); g.moveTo(x - 46, by - 10); g.lineTo(x + 50, by - 10); g.lineTo(x + 38, by); g.lineTo(x - 40, by); g.fill(); R_(g, x - 30, by - 20, 50, 10, '#fff'); R_(g, x - 26, by - 18, 40, 4, '#263238'); R_(g, x - 46, by - 10, 96, 2, c); R_(g, x - 10, by - 28, 20, 8, '#eceff1'); return; }
  g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(x, by + 2, 26, 4, 0, 0, 7); g.fill();
  g.fillStyle = c; g.beginPath(); g.moveTo(x - 24, by - 9); g.lineTo(x + 24, by - 9); g.lineTo(x + 16, by); g.lineTo(x - 16, by); g.fill(); R_(g, x - 22, by - 9, 44, 2, '#fff'); R_(g, x - 18, by - 7, 36, 3, '#8d6e4a');
}
function drawWindmill(g, x, y, t) { softShadow(g, x, y, 20, 5, .2); R_(g, x - 16, y - 50, 32, 50, '#fbfbf8'); R_(g, x + 10, y - 50, 6, 50, 'rgba(0,0,0,.07)'); g.fillStyle = '#b08850'; g.beginPath(); g.moveTo(x - 18, y - 50); g.lineTo(x, y - 70); g.lineTo(x + 18, y - 50); g.fill(); R_(g, x - 5, y - 18, 10, 18, '#1f5fbf'); const a = t * .6; g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const an = a + i * Math.PI / 3; g.beginPath(); g.moveTo(x, y - 56); g.lineTo(x + Math.cos(an) * 30, y - 56 + Math.sin(an) * 30); g.stroke(); g.fillStyle = 'rgba(250,250,240,.85)'; g.save(); g.translate(x, y - 56); g.rotate(an); g.fillRect(8, 0, 20, 6); g.restore(); } }
function drawTorii(g, x, y) { softShadow(g, x, y, 26, 5, .2); for (const s of [-1, 1]) R_(g, x + s * 20 - 3, y - 54, 6, 54, '#d84315'); R_(g, x - 32, y - 62, 64, 6, '#263238'); R_(g, x - 34, y - 64, 4, 4, '#263238'); R_(g, x + 30, y - 64, 4, 4, '#263238'); R_(g, x - 26, y - 56, 52, 5, '#d84315'); R_(g, x - 24, y - 44, 48, 4, '#d84315'); R_(g, x - 3, y - 52, 6, 8, '#d84315'); }
function drawStoneLantern(g, x, y) { softShadow(g, x, y, 10, 3, .2); R_(g, x - 7, y - 6, 14, 6, '#9e9e9e'); R_(g, x - 3, y - 20, 6, 14, '#a8a8a8'); R_(g, x - 8, y - 30, 16, 10, '#b0b0b0'); R_(g, x - 4, y - 27, 8, 5, isNight() ? '#ffd27a' : '#555'); R_(g, x - 11, y - 34, 22, 4, '#8e8e8e'); R_(g, x - 2, y - 38, 4, 4, '#8e8e8e'); }
function drawCurb(g, x0, y, w) { for (let x = x0; x < x0 + w; x += 16) R_(g, x, y, 16, 5, (x / 16) % 2 ? '#f5f5f5' : '#d32f2f'); }
function drawF1(g, x, y, t) {
  softShadow(g, x, y, 40, 6, .3);
  R_(g, x - 38, y - 12, 76, 8, '#c62828'); R_(g, x - 46, y - 10, 10, 6, '#c62828'); R_(g, x - 50, y - 18, 6, 12, '#212121'); R_(g, x + 36, y - 14, 14, 4, '#212121');
  R_(g, x - 8, y - 18, 22, 6, '#c62828'); R_(g, x - 2, y - 22, 10, 5, '#ffd54f'); R_(g, x + 2, y - 20, 4, 3, '#212121'); R_(g, x - 10, y - 12, 40, 2, '#fff');
  for (const wx of [-28, 26]) { R_(g, wx + x - 8, y - 14, 16, 14, '#1b1b1b'); R_(g, wx + x - 4, y - 10, 8, 6, '#555'); }
  g.font = '700 7px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('1', x + 22, y - 6);
}
function drawStall(g, x, y, D, t) {
  softShadow(g, x, y, 34, 6, .2);
  R_(g, x - 30, y - 22, 60, 22, '#8d6e4a'); R_(g, x - 30, y - 22, 60, 3, '#b08a5e'); R_(g, x - 30, y - 1, 60, 2, 'rgba(0,0,0,.25)');
  for (const s of [-1, 1]) R_(g, x + s * 27 - 2, y - 58, 4, 36, '#6b4a2a');
  for (let i = 0; i < 6; i++) R_(g, x - 34 + i * 12, y - 66, 12, 12, i % 2 ? '#fff' : D.aw); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff' : D.aw; g.beginPath(); g.arc(x - 28 + i * 12, y - 54, 6, 0, Math.PI); g.fill(); }
  drawIcon(g, D.food, x - 12, y - 30, 16); drawIcon(g, D.food, x + 10, y - 30, 16);
  plaque(g, x, y - 76, IT[D.food].n, 8);
}
function drawDreamTrain(g, x, y, t) {
  softShadow(g, x, y, 44, 7, .22);
  R_(g, x - 44, y - 8, 88, 8, '#9e9e9e'); R_(g, x - 44, y - 2, 88, 2, '#6d6d6d');
  for (const s of [-1, 1]) R_(g, x + s * 34 - 2, y - 56, 4, 50, '#4a5568');
  R_(g, x - 44, y - 64, 88, 10, '#2b6cb0'); R_(g, x - 44, y - 64, 88, 2, '#5a9be0');
  g.font = '700 9px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('TREM DOS SONHOS', x, y - 56);
  g.fillStyle = '#ffcc33'; circ(g, x, y - 34, 8 + Math.sin(t * 3)); g.fill(); g.fillStyle = '#2b6cb0'; g.font = '700 10px Fredoka'; g.fillText('🏡', x, y - 30);
}
function drawPhotoSpot(g, x, y, t) {
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y, 22, 9, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,92,138,.85)'; const s = 1 + Math.sin(t * 3) * .08; g.save(); g.translate(x, y - 1); g.scale(s, s * .5);
  g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-14, -2, -8, -12, 0, -5); g.bezierCurveTo(8, -12, 14, -2, 0, 8); g.fill(); g.restore();
}
function drawSouvSpark(g, x, y, t) {
  const by = Math.round(y - 8 + Math.sin(t * 2.5 + x) * 2);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(140,220,255,.28)'; circ(g, x, by - 4, 10 + Math.sin(t * 4) * 2); g.fill(); g.globalCompositeOperation = 'source-over';
  R_(g, x - 5, by - 9, 10, 9, '#c0392b'); R_(g, x - 5, by - 6, 10, 2, '#ffd54f'); R_(g, x - 1, by - 9, 2, 9, '#ffd54f');
  if (Math.sin(t * 3 + x) > .6) { R_(g, x + 6, by - 14, 1, 3, '#fff'); R_(g, x + 5, by - 13, 3, 1, '#fff'); }
}
function drawMountains(g, w, t) {
  { const gr = g.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, '#c9d8ec'); gr.addColorStop(1, '#a9bdd6'); g.fillStyle = gr; g.fillRect(0, 0, w, 172); }
  const L = [['#8fa3bf', 0, 150, 30], ['#7489a8', 40, 120, 17], ['#617796', 90, 95, 5]];
  for (const [c, off, hh, sd] of L) {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, 170);
    for (let x = 0; x <= w; x += 40) { const p = (Math.sin(x * .006 + sd) * .5 + .5) * hh + Math.sin(x * .021 + sd) * 18; g.lineTo(x, 170 - p - off * .2); }
    g.lineTo(w, 170); g.fill();
    if (c === '#8fa3bf') { g.fillStyle = '#f5f8ff'; for (let x = 0; x <= w; x += 40) { const p = (Math.sin(x * .006 + sd) * .5 + .5) * hh + Math.sin(x * .021 + sd) * 18; if (p > 95) { g.beginPath(); g.moveTo(x - 22, 170 - p + 24); g.lineTo(x, 170 - p - 6); g.lineTo(x + 22, 170 - p + 24); g.fill(); } } }
  }
}
function drawCliffs(g, w) { { const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#6f604c'); gr.addColorStop(1, '#8d7b60'); g.fillStyle = gr; g.fillRect(0, 0, w, 162); for (let i = 0; i < 60; i++) R_(g, hash(i, 9) * w, hash(i, 8) * 70, 18 + hash(i, 7) * 20, 3, 'rgba(0,0,0,.12)'); } g.fillStyle = '#9c8a6e'; g.beginPath(); g.moveTo(0, 162); for (let x = 0; x <= w; x += 32) g.lineTo(x, 70 + Math.sin(x * .013) * 30 + Math.sin(x * .05) * 8); g.lineTo(w, 162); g.fill(); g.fillStyle = '#4f7d3a'; for (let i = 0; i < 70; i++) { const x = hash(i, 1) * w; g.beginPath(); g.ellipse(x, 90 + hash(i, 2) * 55, 10, 6, 0, 0, 7); g.fill(); } for (let i = 0; i < 34; i++) { const x = hash(i, 3) * w, y = 96 + hash(i, 4) * 48; R_(g, x, y, 12, 9, pick2(['#f6c89f', '#f7e08b', '#f4b6b0', '#fbe3c8'], i)); R_(g, x, y, 12, 2, '#fff'); } }
function drawHills(g, w, c1, c2) {
  { const gr = g.createLinearGradient(0, 0, 0, 165); gr.addColorStop(0, '#9cc4a0'); gr.addColorStop(1, '#6f9a58'); g.fillStyle = gr; g.fillRect(0, 0, w, 168); }
  const L = [['#86ac74', 40, 22, 1], [c1, 82, 24, 2], [c2, 122, 16, 3]];
  for (const [c, y0, a, sd] of L) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 168); for (let x = 0; x <= w; x += 24) g.lineTo(x, y0 + Math.sin(x * .008 + sd * 2) * a + Math.sin(x * .03 + sd) * 5); g.lineTo(w, 168); g.fill();
    for (let i = 0; i < 26; i++) { const x = hash(i, sd, 4) * w, yy = y0 + 14 + hash(i, sd, 5) * 26 + Math.sin(x * .008 + sd * 2) * a; g.fillStyle = shade(c, -.28); g.beginPath(); g.ellipse(x, yy, 3 + sd, 7 + sd * 2, 0, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(40,70,30,.25)'; g.fillRect(0, 164, w, 4);
}
function drawWallSeg(g, x0, y, w) { stoneBlocks(g, x0, y - 30, w, 30, '#cdbf9f', x0, w / 3); crenel(g, x0, y - 30, w, '#cdbf9f'); R_(g, x0, y - 2, w, 2, 'rgba(0,0,0,.2)'); }

// ---------- destinos ----------
const DEST = [
  { id: 'obidos', n: 'Óbidos', pais: 'Portugal', lvl: 3, cost: 300, st: 'branca', mark: 'castelo', markN: 'Castelo de Óbidos', food: 'pastelnata', price: 18, aw: '#2f6db5', souv: 'Galo de Barcelos', back: 'hills', theme: 'muralha', sky: ['#a8d8ff', '#fff3d6'], souvAt: [37, 23],
    npc: [{ id: 'joaquina', n: 'Dona Joaquina', x: 20, y: 14, look: { body: 'f', old: 1, skin: '#f3c9a6', hair: 'coque', hairC: '#c9c9c9', top: 'vestido', topC: '#2f6db5', pat: 'flores', patC: '#fff', bot: 'saia', botC: '#2f6db5', shoe: 'sandalia', shoeC: '#5b3a24', gl: 'redondo', glC: '#5b3a24' }, lines: ['Bem-vindos a Óbidos, meus queridos!', 'Provem o pastel de nata ali da banquinha. Quentinho é outra coisa.'] },
      { id: 'tiago', n: 'Tiago', x: 30, y: 21, look: { skin: '#e9b48a', hair: 'curto', hairC: '#3a2418', top: 'social', topC: '#f5f5f5', bot: 'calca', botC: '#37474f', shoe: 'tenis', shoeC: '#5b3a24', beard: 'barba' }, lines: ['Aqui é Vila Literária: tem livraria até dentro de igreja!', 'Dá a volta na muralha no fim da tarde. É de tirar o fôlego.'] }],
    talk: [['joaquina', 'Sabem por que chamam Óbidos de "vila das rainhas"?'], ['joaquina', 'Em 1282 o rei Dom Dinis deu a vila de presente de casamento pra rainha Isabel. Depois disso, por séculos, ela foi presente das rainhas de Portugal.'], ['ana', 'Gente... uma cidade de presente de casamento!'], ['pietro', 'Anota aí: próximo aniversário de casamento eu vejo o que dá pra fazer.']],
    spot: { x: 27, y: 21, label: 'Livraria na igreja antiga', act: 'read', lines: [['narr', 'Uma igreja antiga cheia de livros do chão até o teto. A Ana Julia some lá dentro por meia hora.']] },
    photo: [['ana', 'Neco, uma vila inteira que era presente de casamento.'], ['pietro', 'Então hoje ela é nossa também, Piquituxa. Só por hoje.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] },
  { id: 'sangimignano', n: 'San Gimignano', pais: 'Itália (Toscana)', lvl: 4, cost: 380, st: 'toscana', mark: 'torres', markN: 'Torres medievais', food: 'gelato', price: 20, aw: '#4e7a4a', souv: 'Torre de cerâmica', back: 'hills', theme: 'vinhas', sky: ['#9fd0ff', '#ffe9c2'], souvAt: [2, 24],
    npc: [{ id: 'giulia', n: 'Giulia', x: 21, y: 14, look: { body: 'f', skin: '#f0c6a0', hair: 'liso', hairC: '#3a2418', len: .8, top: 'vestido', topC: '#c0392b', bot: 'saia', botC: '#c0392b', shoe: 'sandalia', shoeC: '#5b3a24', lips: '#c2185b', earr: 1 }, lines: ['Ciao! Benvenuti a San Gimignano!', 'O gelato daqui já ganhou campeonato mundial, sabia?'] },
      { id: 'enzo', n: 'Nonno Enzo', x: 10, y: 21, look: { old: 1, skin: '#e3b08a', hair: 'raspado', hairC: '#d6d6d6', top: 'social', topC: '#8d6e4a', bot: 'calca', botC: '#4e342e', shoe: 'tenis', shoeC: '#3e2723', hat: 'chapeu', hatC: '#6d4c41', beard: 'bigode' }, lines: ['Essas vinhas são do meu bisavô. Uva boa é paciência.', 'Casamento é igual vinha: cuida todo dia que dá fruto a vida inteira.'] }],
    talk: [['giulia', 'Olhem pra cima! Viram as torres?'], ['giulia', 'Na Idade Média as famílias ricas competiam pra ver quem fazia a torre mais alta. Chegaram a ter 72. Hoje restam 14.'], ['pietro', 'Isso é engenharia por pura rivalidade. Eu respeito.'], ['ana', 'Neco, a gente não vai construir uma torre no sítio.'], ['pietro', '...uma pequenininha?']],
    spot: { x: 29, y: 22, label: 'Colher uva com o Nonno', act: 'harvest', lines: [['enzo', 'Isso! Corta pelo cabinho, com carinho. Bravissimi!']] },
    photo: [['pietro', 'Piquituxa, a torre mais alta daqui não chega nem perto do quanto eu te amo.'], ['ana', 'Neco! Que brega! ...fala de novo.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] },
  { id: 'positano', n: 'Positano', pais: 'Itália (Costa Amalfitana)', lvl: 5, cost: 460, st: 'amalfi', mark: 'cupula', markN: 'Igreja de Santa Maria Assunta', food: 'pizza', price: 26, aw: '#2a6fb0', souv: 'Limão de cerâmica', back: 'cliffs', theme: 'mar', sky: ['#8fd3ff', '#fff1d6'], souvAt: [37, 19],
    npc: [{ id: 'chiara', n: 'Chiara', x: 19, y: 14, look: { body: 'f', skin: '#d9a07a', hair: 'cacheadolongo', hairC: '#2b1d16', top: 'cropped', topC: '#ffe14d', bot: 'saialonga', botC: '#f5f5f5', shoe: 'sandalia', shoeC: '#c9a26a', earr: 1, lips: '#d6455d' }, lines: ['Ciao, ragazzi! Positano é toda escada, então come pizza pra ter energia!', 'Aqui tudo tem limão: doce, sabonete, até cerâmica.'] },
      { id: 'marco', n: 'Marco', x: 12, y: 19, look: { skin: '#c98d5f', hair: 'curto', hairC: '#1b1b1b', top: 'camiseta', topC: '#1f5fbf', pat: 'listras', patC: '#fff', bot: 'bermuda', botC: '#f5f5f5', shoe: 'sandalia', shoeC: '#5b3a24' }, lines: ['Meu barco leva vocês pra ver a costa. Mas hoje o mar tá pra mergulho!', 'Pescador de Positano acorda antes do sol. E dorme depois da lua.'] }],
    talk: [['chiara', 'Vocês sabem a lenda do nome Positano?'], ['chiara', 'Dizem que Poseidon, o deus do mar, criou a vila por amor a uma ninfa chamada Pasitea. Uma cidade inteira feita por amor.'], ['ana', 'Tá vendo, Neco? Isso que é declaração.'], ['pietro', 'Eu fiz uma horta inteira de morango pra você, tá?']],
    spot: { x: 26, y: 20, label: 'Mergulhar no mar', act: 'swim', lines: [['narr', 'A água é tão azul que parece de mentira. Vocês boiam olhando as casinhas coloridas no morro.']] },
    photo: [['ana', 'Neco... olha essas casinhas subindo o morro. Parece pintura.'], ['pietro', 'Vou pintar isso no ateliê quando a gente voltar. Com você no meio.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] },
  { id: 'gordes', n: 'Gordes', pais: 'França (Provence)', lvl: 6, cost: 520, st: 'provence', mark: 'chateau', markN: 'Château de Gordes', food: 'croissant', price: 16, aw: '#8e6cc9', souv: 'Sachê de lavanda', back: 'hills', theme: 'lavanda', sky: ['#b5dcff', '#ffe3f0'], souvAt: [3, 20],
    npc: [{ id: 'amelie', n: 'Amélie', x: 18, y: 14, look: { body: 'f', skin: '#f6d2b4', hair: 'franja', hairC: '#a0522d', top: 'social', topC: '#f5f5f5', pat: 'listras', patC: '#1f3a6b', bot: 'saia', botC: '#1f3a6b', shoe: 'salto', shoeC: '#c62828', lips: '#c62828', hat: 'chapeu', hatC: '#1f3a6b' }, lines: ['Bonjour! Croissant quentinho, do forno da padaria da esquina.', 'Ana Julia, essa sua blusa é de onde? Très chic!'] },
      { id: 'louis', n: 'Louis', x: 28, y: 22, look: { skin: '#e9b48a', hair: 'topete', hairC: '#6d4c41', top: 'camiseta', topC: '#8e6cc9', bot: 'calca', botC: '#37474f', shoe: 'tenis', shoeC: '#fff', gl: 'redondo', glC: '#333' }, lines: ['Esse campo de lavanda é da minha família. O perfume vai longe, né?', 'As abelhas adoram. O mel de lavanda é o melhor do mundo.'] }],
    talk: [['amelie', 'Gordes é uma vila "empoleirada": construída em cima do morro, de pedra, pra se proteger.'], ['amelie', 'E de junho a agosto os campos de lavanda ficam roxinhos. Os casais vêm do mundo inteiro tirar foto.'], ['ana', 'Neco, a gente vai tirar a foto. Não discute.'], ['pietro', 'Quem disse que eu ia discutir?']],
    spot: { x: 10, y: 23, label: 'Colher lavanda', act: 'lav', lines: [['narr', 'Vocês colhem um buquezinho de lavanda. O cheiro fica na mão o dia inteiro.']] },
    photo: [['pietro', 'Piquituxa, fica ali no meio da lavanda. Isso. Perfeita.'], ['ana', 'Agora vem você também, Neco! Foto de casal é com os dois.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] },
  { id: 'grindelwald', n: 'Grindelwald', pais: 'Suíça', lvl: 7, cost: 600, st: 'chalet', mark: 'igrejasuica', markN: 'Igreja de Grindelwald', food: 'fondue', price: 30, aw: '#c62828', souv: 'Sininho de vaca', back: 'mountains', theme: 'prado', snow: 1, sky: ['#cfe6ff', '#ffffff'], souvAt: [37, 24],
    npc: [{ id: 'heidi', n: 'Heidi', x: 21, y: 14, look: { body: 'f', skin: '#f6d2b4', hair: 'rabo', hairC: '#e0b25a', top: 'vestido', topC: '#c62828', pat: 'xadrez', patC: '#fff', bot: 'saia', botC: '#c62828', shoe: 'tenis', shoeC: '#5b3a24', blush: 1 }, lines: ['Grüezi! Fondue de queijo na neve é a melhor coisa do mundo.', 'Se perder o pão dentro da fondue, tem que pagar uma prenda!'] },
      { id: 'urs', n: 'Urs', x: 9, y: 22, look: { skin: '#f0c6a0', hair: 'curto', hairC: '#8a5a2b', top: 'social', topC: '#5d4037', bot: 'calca', botC: '#3e2723', shoe: 'tenis', shoeC: '#3e2723', hat: 'chapeu', hatC: '#3e2723', beard: 'barba' }, lines: ['As vacas aqui têm sino pra gente achar elas na montanha.', 'Esse trenó é emprestado. Mas cuidado na curva!'] }],
    talk: [['heidi', 'Tá vendo aquela parede de pedra enorme? É o Eiger.'], ['heidi', 'E dali sai um trem que sobe até Jungfraujoch, a estação de trem mais alta da Europa, no meio das geleiras.'], ['pietro', 'Um trem cavando montanha a mais de três mil metros. Isso é o paraíso do engenheiro.'], ['ana', 'E o meu paraíso é essa vila parecendo cartão de Natal!']],
    spot: { x: 28, y: 22, label: 'Descer de trenó', act: 'sled', lines: [['narr', 'Vocês descem o morrinho de trenó gritando e rindo. Paçoca corre atrás latindo.']] },
    photo: [['ana', 'Neco, parece que a gente tá dentro de um globo de neve.'], ['pietro', 'Então eu nunca mais quero que ninguém chacoalhe.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] },
  { id: 'oia', n: 'Oia', pais: 'Grécia (Santorini)', lvl: 8, cost: 680, st: 'cicladica', mark: 'azul', markN: 'Igreja da cúpula azul', food: 'gyros', price: 24, aw: '#1f5fbf', souv: 'Miniatura de cúpula azul', back: 'none', theme: 'mar', sky: ['#7fc4ff', '#ffd9b0'], souvAt: [2, 19],
    npc: [{ id: 'eleni', n: 'Eleni', x: 22, y: 14, look: { body: 'f', skin: '#d9a07a', hair: 'liso', hairC: '#1b1b1b', len: .9, top: 'vestido', topC: '#f5f5f5', bot: 'saialonga', botC: '#f5f5f5', shoe: 'sandalia', shoeC: '#c9a26a', earr: 1 }, lines: ['Kalimera! O gyros daqui é feito na hora, com tzatziki.', 'Volta no fim da tarde. Vocês vão entender por que todo mundo vem pra Oia.'] },
      { id: 'nikos', n: 'Nikos', x: 32, y: 19, look: { old: 1, skin: '#c98d5f', hair: 'raspado', hairC: '#9e9e9e', top: 'camiseta', topC: '#1f5fbf', bot: 'calca', botC: '#263238', shoe: 'sandalia', shoeC: '#5b3a24', hat: 'bone', hatC: '#263238', beard: 'bigode' }, lines: ['Esse moinho é mais velho que eu. E olha que eu sou velho!', 'Pescar no mar Egeu é conversar com Poseidon.'] }],
    talk: [['eleni', 'Por que as casas são brancas e as cúpulas azuis? O branco reflete o sol e deixa a casa fresquinha.'], ['eleni', 'E o pôr do sol de Oia é tão famoso que, quando o sol some no mar, o povo aplaude.'], ['ana', 'Aplaude o sol? Que coisa mais linda.'], ['pietro', 'Eu aplaudo você todo dia e ninguém fala nada.']],
    spot: { x: 14, y: 20, label: 'Ver o pôr do sol', act: 'sunset', lines: [['narr', 'O céu fica laranja, depois rosa, depois roxo. Quando o sol encosta no mar, todo mundo em volta aplaude. Vocês também.']] },
    photo: [['pietro', 'Piquituxa, branco e azul... igual o dia do nosso casamento, lembra do céu?'], ['ana', 'Lembro de tudo, Neco. Principalmente de você chorando.'], ['pietro', 'Era alergia.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] },
  { id: 'kyoto', n: 'Kyoto', pais: 'Japão', lvl: 9, cost: 820, st: 'machiya', mark: 'pagode', markN: 'Pagode Yasaka', food: 'mochi', price: 22, aw: '#c62828', souv: 'Omamori do amor', back: 'none', theme: 'jardim', sky: ['#ffd6e7', '#fff6e0'], souvAt: [37, 22],
    npc: [{ id: 'sakura', n: 'Sakura', x: 19, y: 14, look: { body: 'f', skin: '#ffe0c7', hair: 'coque', hairC: '#111', top: 'vestido', topC: '#e57399', pat: 'flores', patC: '#fff', bot: 'saialonga', botC: '#e57399', shoe: 'sandalia', shoeC: '#8d6e4a', lips: '#d6455d' }, lines: ['Konnichiwa! Mochi de matcha, feito com chá verde de Uji.', 'Vocês vieram em época de cerejeira. Que sorte!'] },
      { id: 'kenji', n: 'Kenji', x: 30, y: 22, look: { old: 1, skin: '#f1d0b0', hair: 'raspado', hairC: '#d6d6d6', top: 'terno', topC: '#3e4a5a', bot: 'calca', botC: '#3e4a5a', shoe: 'sandalia', shoeC: '#3e2723', gl: 'redondo', glC: '#333' }, lines: ['As carpas do lago vivem muitos anos. Paciência é o segredo de tudo.', 'Os portões vermelhos se chamam torii. Passar por eles é entrar num lugar sagrado.'] }],
    talk: [['sakura', 'Kyoto foi a capital do Japão por mais de mil anos. Tem templo em cada esquina.'], ['sakura', 'Na primavera o povo faz hanami: piquenique embaixo das cerejeiras pra ver as flores caindo.'], ['ana', 'Piquenique, comida japonesa e flor? Eu moro aqui agora.'], ['pietro', 'E o sítio? E o Paçoca?'], ['ana', 'Traz eles!']],
    spot: { x: 10, y: 22, label: 'Hanami (piquenique)', act: 'hanami', lines: [['narr', 'Vocês estendem uma toalhinha embaixo da cerejeira. As pétalas caem devagar no cabelo da Ana Julia.']] },
    photo: [['ana', 'Neco, sabia que aqui tem templo só pra pedir amor?'], ['pietro', 'Não preciso pedir, Piquituxa. Já ganhei.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] },
  { id: 'montecarlo', n: 'Monte Carlo', pais: 'Mônaco', lvl: 10, cost: 950, st: 'riviera', mark: 'cassino', markN: 'Praça do Cassino', food: 'barbagiuan', price: 28, aw: '#c62828', souv: 'Miniatura de carro de F1', back: 'cliffs', theme: 'porto', sky: ['#8fd3ff', '#ffffff'], souvAt: [2, 20],
    npc: [{ id: 'lea', n: 'Léa', x: 22, y: 14, look: { body: 'f', skin: '#f6d2b4', hair: 'liso', hairC: '#e0b25a', len: .8, top: 'vestido', topC: '#111', bot: 'saia', botC: '#111', shoe: 'salto', shoeC: '#c62828', lips: '#c62828', earr: 1, gl: 'gatinho', glC: '#111' }, lines: ['Bonjour! Já provaram barbagiuan? É o pastelzinho típico de Mônaco.', 'As lojas aqui são lindas, Ana Julia. Mas olhar é de graça!'] },
      { id: 'max', n: 'Max', x: 9, y: 13, look: { skin: '#e9b48a', hair: 'curto', hairC: '#6d4c41', top: 'futebol', topC: '#c62828', bot: 'calca', botC: '#111', shoe: 'tenis', shoeC: '#111', hat: 'bone', hatC: '#c62828' }, lines: ['Sou mecânico de equipe! Nessa rua aqui passa o Grande Prêmio.', 'A curva do grampo é tão fechada que o carro quase para.'] }],
    talk: [['max', 'Pietro! Tu é fã de F1? Tá pisando na pista mais famosa do mundo.'], ['max', 'Mônaco é o segundo menor país do mundo, e o Grande Prêmio corre nessas ruas desde 1929.'], ['pietro', 'Eu tô... eu tô na pista de Mônaco. Piquituxa, me belisca.'], ['ana', 'Pronto. Agora sorri que eu vou filmar.']],
    spot: { x: 31, y: 12, label: 'Sentar no carro de F1', act: 'f1', lines: [['narr', 'O Pietro senta no cockpit e não quer mais sair. A Ana Julia tira umas cinquenta fotos.'], ['pietro', 'Vrum vrummm!']] },
    photo: [['pietro', 'Piquituxa, eu sonhava com Mônaco desde criança.'], ['ana', 'E agora?'], ['pietro', 'Agora o sonho é qualquer lugar que você estiver.'], ['narr', 'Clique! A foto vai pro álbum do casal.']] }
];
const DEST_ID = {}; DEST.forEach(D => DEST_ID[D.id] = D);
for (const D of DEST) for (const N of D.npc) { NPCS[N.id] = { n: N.n, look: N.look, s: N.look.old ? .95 : 1, map: D.id, x: N.x, y: N.y }; NPC_LINES[N.id] = N.lines; }

// ---------- missões do capítulo 14 ----------
for (const D of DEST) {
  const c = () => !!W.trips[D.id], k = 'tr_' + D.id + '_';
  MISSIONS.push(
    { id: k + 1, ch: 14, who: 'any', t: D.n + ': conhecer a vila', d: 'Converse com ' + D.npc[0].n + ' na praça de ' + D.n + '.', on: 'talk', it: D.npc[0].id, n: 1, lvl: D.lvl, xp: 60, $: 40, cond: c, end: D.talk },
    { id: k + 2, ch: 14, who: 'any', t: D.n + ': sabor local', d: 'Coma ' + IT[D.food].n + ' na barraquinha da praça.', on: 'eat', it: D.food, n: 1, lvl: D.lvl, xp: 50, $: 20, cond: c },
    { id: k + 3, ch: 14, who: 'any', t: D.n + ': lembrança escondida', d: 'Tem uma lembrança brilhando em algum canto de ' + D.n + '. Ache!', on: 'souv', it: D.id, n: 1, lvl: D.lvl, xp: 70, $: 30, cond: c },
    { id: k + 4, ch: 14, who: 'coop', near: 1, t: D.n + ': foto do casal', d: 'Vão juntos ao coração rosa na frente do ' + D.markN + ' e tirem uma foto.', on: 'photo', it: D.id, n: 1, lvl: D.lvl, xp: 150, $: 80, cond: c, pres: [k + 1], end: D.photo }
  );
}
function stampOk(D) { return [1, 2, 3, 4].every(i => W.done['tr_' + D.id + '_' + i]); }
ACH.push(
  { id: 'w1', t: 'Primeiro carimbo', d: 'Complete as 4 missões de um destino pelo mundo.', ok: () => DEST.some(stampOk), $: 200 },
  { id: 'w2', t: 'Mochileiros', d: 'Visite 4 destinos pelo mundo.', ok: () => DEST.filter(D => W.trips[D.id]).length >= 4, $: 400 },
  { id: 'w3', t: 'Volta ao mundo de verdade', d: 'Carimbe os 8 destinos do passaporte.', ok: () => DEST.every(stampOk), $: 2500 }
);

// ---------- construir os mapas ----------
function buildDest(D) {
  const W_ = 40, H_ = 27, m = mkMap(D.id, W_, H_, T.GRASS);
  m.name = D.n + ', ' + D.pais.replace(/ \(.*\)/, ''); m.abroad = 1; m.snow = D.snow ? 1 : 0;
  m.rect(0, 10, 39, 12, T.PATH); m.rect(16, 7, 23, 17, T.STONE);
  for (let x = 0; x < W_; x++) { m.block(x, 0, x, 0); m.block(x, H_ - 1, x, H_ - 1); } m.block(0, 0, 0, H_ - 1); m.block(W_ - 1, 0, W_ - 1, H_ - 1);
  const treeK = D.snow ? 1 : 0;
  const TR = (x, y, k = treeK, s = 0) => addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => (D.theme === 'vinhas' || D.theme === 'lavanda') && k === 9 ? spr(g, winterArt() ? 'wcypress' : 'cypress', tc(x), tc(y) + 12, .5, 1) : D.theme === 'jardim' && k === 8 ? (softShadow(g, tc(x) + 3, tc(y) + 8, 24, 8, .2), spr(g, 'ipeP_' + ['oak1', 'oak2', 'bushTree'][s % 3], tc(x), tc(y) + 12, .5, 1, .9)) : drawTree(g, tc(x), tc(y) + 10, t, k, x * 7 + y + s) });
  // fundo (morros / montanhas / falésias) atrás das casas do norte
  if (D.back !== 'none') addObj(m, { x: W_ * TS / 2, y: -200, noBox: 1, always: 1, draw: g => { if (D.back === 'mountains') drawMountains(g, W_ * TS); else if (D.back === 'cliffs') drawCliffs(g, W_ * TS); else drawHills(g, W_ * TS, '#7aa35a', '#8fb86a'); } });
  for (let x = 1; x < W_ - 1; x++) m.block(x, 1, x, 4);
  if (D.back === 'none') for (let x = 1; x < W_ - 1; x += 2) if ((x < 15 || x > 25) && hash(x, 3, 9) < .8) TR(x, 3 + (x % 4 === 1 ? 1 : 0), D.theme === 'jardim' ? 8 : 0, x);
  // bordas: árvores nas laterais
  for (let y = 5; y < H_ - 1; y++) for (const x of [0, W_ - 1]) if ((y < 9 || y > 13) && hash(x, y, 6) < .55 && !((D.theme === 'mar' || D.theme === 'porto') && y > 18)) TR(x, y, D.theme === 'jardim' ? 8 : D.theme === 'vinhas' || D.theme === 'lavanda' ? 9 : treeK, y);
  // casas
  const NS = [4, 9, 25, 30, 35];
  NS.forEach((sx, i) => {
    const seed = hash(i, 3, D.lvl) * 1000 | 0, cx = (sx + 2) * TS, by = 9 * TS + 28;
    addObj(m, { x: cx, y: by, box: [114, 40], draw: g => drawEuroHouse(g, cx, by, D.st, seed) });
    addObj(m, { x: cx, y: by + 14, label: 'Porta', act: () => houseDoor(D), r: 22, noDraw: 1 });
    m.lights.push([cx, by - 40]);
    const seed2 = hash(i, 4, D.lvl) * 1000 | 0, by2 = 17 * TS + 28;
    addObj(m, { x: cx, y: by2, box: [114, 40], draw: g => drawEuroHouse(g, cx, by2, D.st, seed2) });
  });
  // marco
  const mx = 20 * TS, mb = 7 * TS + 18;
  addObj(m, { x: mx, y: mb, box: [190, 44], draw: g => { softShadow(g, mx, mb - 2, 110, 12, .2); MARKS[D.mark](g, mx, mb); plaque(g, mx, mb + 6, D.markN, 8); } });
  addObj(m, { x: mx, y: 8 * TS + 22, floor: 1, label: 'Ponto de foto do casal', act: () => photoAct(D), r: 36, draw: (g, t) => drawPhotoSpot(g, mx, 8 * TS + 22, t) });
  // estação (voltar pra casa)
  addObj(m, { x: tc(2), y: 9 * TS + 26, box: [60, 12], draw: (g, t) => drawDreamTrain(g, tc(2), 9 * TS + 26, t) });
  addObj(m, { x: tc(2), y: 9 * TS + 40, label: 'Trem dos sonhos (voltar pro sítio)', act: () => goHomeAct(D), r: 34, noDraw: 1 });
  // barraquinha
  addObj(m, { x: tc(17) + 4, y: 16 * TS + 26, box: [60, 16], draw: (g, t) => drawStall(g, tc(17) + 4, 16 * TS + 26, D, t) });
  addObj(m, { x: tc(17) + 4, y: 16 * TS + 40, label: IT[D.food].n, act: () => stallAct(D), r: 30, noDraw: 1 });
  // postes, bancos, flores
  for (const [x, y] of [[7, 13], [14, 13], [26, 13], [33, 13], [24, 9], [15, 9]]) { addObj(m, { x: tc(x), y: tc(y) + 8, box: [6, 4], draw: (g, t) => D.theme === 'jardim' ? drawStoneLantern(g, tc(x), tc(y) + 8) : drawLamp(g, tc(x), tc(y) + 8, t) }); m.lights.push([tc(x), tc(y) - 34]); }
  addObj(m, { x: tc(21) + 16, y: tc(16) + 14, box: [36, 8], draw: g => drawBench(g, tc(21) + 16, tc(16) + 14) });
  for (const [x, y] of [[3, 14], [13, 14], [24, 14], [36, 14]]) addObj(m, { x: tc(x), y: tc(y) + 6, box: [16, 8], draw: (g, t) => drawBush(g, tc(x), tc(y) + 6, t, '#4caf50', D.theme === 'lavanda' ? '#8b5cf6' : D.theme === 'jardim' ? '#ff9ecf' : pick2(['#ff6b6b', '#ffcc33', '#ff9ecf', '#fff'], x)) });
  // tema da parte de baixo
  buildTheme(m, D, TR);
  // lembrança escondida
  const [sx, sy] = D.souvAt;
  addObj(m, { x: tc(sx), y: tc(sy) + 6, label: 'Algo brilhando...', act: () => souvAct(D), r: 30, cond: () => !W.done['tr_' + D.id + '_3'] && !(W.souv && W.souv[D.souv]), draw: (g, t) => drawSouvSpark(g, tc(sx), tc(sy) + 6, t) });
  // passeio especial do lugar
  const S = D.spot; addObj(m, { x: tc(S.x), y: tc(S.y) + 6, label: S.label, act: () => spotAct(D), r: 36, box: S.act === 'f1' || S.act === 'swim' ? null : [26, 10], noDraw: S.act === 'f1' ? 1 : 0, draw: (g, t) => drawSpot(g, D, tc(S.x), tc(S.y) + 6, t) });
  m.spawn = { x: tc(3), y: tc(11) };
  return m;
}
function buildTheme(m, D, TR) {
  const th = D.theme;
  if (th === 'mar' || th === 'porto') {
    m.rect(1, 19, 38, 20, T.SAND); m.rect(0, 21, 39, 26, T.WATER);
    if (th === 'porto') { m.rect(1, 19, 38, 20, T.STONE); m.rect(8, 21, 9, 24, T.DOCK); m.rect(24, 21, 25, 24, T.DOCK); }
    else m.rect(12, 21, 13, 23, T.DOCK);
    for (let x = 0; x < 40; x++) if (m.get(x, 21) === T.WATER) m.block(x, 21, x, 21);
    if (th === 'mar') for (const [x, c] of [[4, '#e53935'], [8, '#1e88e5'], [17, '#fdd835'], [21, '#e53935'], [30, '#1e88e5'], [35, '#43a047']]) addObj(m, { x: tc(x), y: tc(19) + 18, box: [8, 6], draw: g => drawUmbrella(g, tc(x), tc(19) + 18, c) });
    const boats = th === 'porto' ? [[5, 23, '#1e88e5', 1], [15, 24, '#c62828', 1], [30, 23, '#263238', 1], [36, 25, '#1e88e5', 0]] : [[7, 23, '#1e88e5', 0], [18, 24, '#e53935', 0], [27, 23, '#43a047', 0], [34, 25, '#fdd835', 0]];
    for (const [x, y, c, yt] of boats) addObj(m, { x: tc(x), y: tc(y), noBox: 1, draw: (g, t) => drawBoat(g, tc(x), tc(y), c, t, yt) });
    if (D.id === 'oia') { for (const [x, y] of [[14.4, 6], [37.4, 19]]) addObj(m, { x: x * TS, y: y * TS + 20, box: [30, 14], draw: (g, t) => drawWindmill(g, x * TS, y * TS + 20, t) }); }
    if (th === 'porto') { drawTrackObjs(m); for (const x of [3, 12, 27, 36]) addObj(m, { x: tc(x), y: tc(19) + 20, box: [10, 6], draw: g => palm(g, tc(x), tc(19) + 20) }); }
  } else if (th === 'vinhas' || th === 'lavanda') {
    for (let y = 20; y <= 24; y += 2) for (const [x0, x1] of [[2, 15], [24, 37]]) { const yy = y; addObj(m, { x: tc((x0 + x1) / 2), y: tc(yy) + 12, box: [(x1 - x0 + 1) * TS - 6, 10], draw: g => drawVines(g, x0 * TS + 6, tc(yy) + 12, (x1 - x0 + 1) * TS - 12, th === 'lavanda') }); }
    for (const x of [2, 6, 10, 14, 25, 29, 33, 37]) TR(x, 19, 9, x);
    if (th === 'lavanda') for (const x of [18, 21]) addObj(m, { x: tc(x), y: tc(22), box: [22, 14], draw: g => { softShadow(g, tc(x), tc(22), 16, 5); for (let i = 0; i < 4; i++) R_(g, tc(x) - 14 + i * 8, tc(22) - 10 - (i % 2) * 6, 8, 10, i % 2 ? '#f4c430' : '#e2b12a'); R_(g, tc(x) - 14, tc(22) - 2, 32, 2, 'rgba(0,0,0,.2)'); } });
  } else if (th === 'muralha') {
    for (const [x0, x1] of [[1, 17], [22, 38]]) addObj(m, { x: tc((x0 + x1) / 2), y: tc(19) + 30, box: [(x1 - x0 + 1) * TS, 22], draw: g => drawWallSeg(g, x0 * TS, tc(19) + 30, (x1 - x0 + 1) * TS) });
    for (const [x, y] of [[4, 22], [9, 24], [14, 22], [26, 24], [33, 22], [36, 25]]) TR(x, y, 0, x);
    for (let x = 18; x <= 21; x++) for (let y = 20; y <= 25; y++) m.set(x, y, T.PATH);
  } else if (th === 'prado') {
    for (let x = 2; x <= 37; x += 1) if (x < 17 || x > 22) addObj(m, { x: tc(x), y: tc(19) + 6, box: [32, 6], draw: g => drawFence(g, tc(x), tc(19) + 6, true) });
    for (const [x, y, d] of [[6, 22, 1], [13, 24, 2], [33, 22, 1]]) addObj(m, { x: tc(x), y: tc(y), box: [40, 14], draw: (g, t) => drawCow(g, tc(x), tc(y), t, d, false) });
    for (const [x, y] of [[3, 24], [17, 24], [24, 21], [36, 24], [22, 25]]) TR(x, y, 1, x);
  } else if (th === 'jardim') {
    m.rect(4, 21, 13, 24, T.WATER);
    m.rect(8, 21, 9, 24, T.DOCK);
    for (const [x, y] of [[3, 20], [15, 20], [15, 25], [2, 25], [36, 20], [37, 25]]) TR(x, y, 8, x);
    for (const x of [24, 28, 32]) addObj(m, { x: tc(x), y: tc(22) + 10, box: [8, 6], draw: g => drawTorii(g, tc(x), tc(22) + 10) });
    for (let x = 22; x <= 35; x++) m.set(x, 22, T.PATH), m.set(x, 23, T.PATH);
    for (const [x, y] of [[4, 20], [13, 20], [20, 21], [35, 24]]) addObj(m, { x: tc(x), y: tc(y) + 8, box: [12, 6], draw: g => drawStoneLantern(g, tc(x), tc(y) + 8) });
    addObj(m, { x: 0, y: 0, noBox: 1, floor: 1, always: 1, draw: (g, t) => { for (let i = 0; i < 6; i++) { const kx = tc(5) + ((t * 14 + i * 47) % (8 * TS)), ky = tc(22) + Math.sin(t + i) * 26; R_(g, kx, ky, 9, 4, i % 2 ? '#ff8a3d' : '#fff'); R_(g, kx + 3, ky, 3, 4, '#ff5722'); } } });
  }
}
function drawTrackObjs(m) {
  addObj(m, { x: 0, y: 0, floor: 1, noBox: 1, always: 1, draw: g => { drawCurb(g, 0, 10 * TS - 2, 40 * TS); drawCurb(g, 0, 13 * TS - 3, 40 * TS); g.fillStyle = 'rgba(255,255,255,.7)'; for (let x = 2; x < 40; x += 3) g.fillRect(x * TS, 11.5 * TS - 1, 40, 2); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(28 * TS + (i % 2) * 8, 10 * TS + i * 12, 8, 12); g.fillStyle = i % 2 ? '#fff' : '#111'; g.fillRect(28 * TS + ((i + 1) % 2) * 8, 10 * TS + i * 12, 8, 12); } } });
  addObj(m, { x: tc(31), y: tc(11) + 12, box: [92, 14], draw: (g, t) => drawF1(g, tc(31), tc(11) + 12, t) });
}

function drawSpot(g, D, x, y, t) {
  const a = D.spot.act;
  if (a === 'read') { softShadow(g, x, y, 34, 7); R_(g, x - 30, y - 50, 60, 50, '#f7f4ec'); R_(g, x - 30, y - 9, 60, 9, '#2f6db5'); g.fillStyle = '#c4643a'; g.beginPath(); g.moveTo(x - 36, y - 48); g.lineTo(x, y - 74); g.lineTo(x + 36, y - 48); g.fill(); R_(g, x - 2, y - 88, 4, 16, '#fff'); R_(g, x - 7, y - 83, 14, 3, '#fff'); R_(g, x - 9, y - 30, 18, 30, '#5b3a24'); R_(g, x - 24, y - 40, 10, 14, '#35506a'); R_(g, x + 14, y - 40, 10, 14, '#35506a'); plaque(g, x, y - 60, 'Livraria', 7); for (let k = 0; k < 4; k++) R_(g, x - 7 + k * 4, y - 24, 3, 8, ['#c62828', '#2e7d32', '#1f5fbf', '#f9a825'][k]); }
  else if (a === 'harvest' || a === 'lav') { softShadow(g, x, y, 14, 4); R_(g, x - 12, y - 14, 24, 14, '#a0703f'); for (let k = 0; k < 6; k++) R_(g, x - 12, y - 14 + k * 2.4, 24, 1, '#7a4a24'); g.strokeStyle = '#7a4a24'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 14, 10, Math.PI, 0); g.stroke(); for (let k = 0; k < 6; k++) R_(g, x - 9 + k * 3, y - 18 - (k % 2) * 2, 3, 4, a === 'lav' ? '#8e6cc9' : '#5b2a6e'); }
  else if (a === 'swim') { R_(g, x - 2, y - 30, 4, 30, '#eee'); R_(g, x - 18, y - 46, 36, 16, '#fff'); R_(g, x - 18, y - 46, 36, 3, '#e53935'); g.font = '700 8px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#1f5fbf'; g.fillText('MERGULHO', x, y - 34); }
  else if (a === 'sled') { softShadow(g, x, y, 20, 4); R_(g, x - 18, y - 8, 36, 5, '#b23a2a'); R_(g, x - 20, y - 2, 40, 2, '#6b4a2a'); R_(g, x + 18, y - 6, 4, 4, '#6b4a2a'); R_(g, x - 14, y - 4, 2, 3, '#6b4a2a'); R_(g, x + 10, y - 4, 2, 3, '#6b4a2a'); }
  else if (a === 'sunset') { drawBench(g, x, y); plaque(g, x, y - 34, 'Mirante', 7); }
  else if (a === 'hanami') { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) R_(g, x - 24 + i * 8, y - 16 + j * 5, 8, 5, (i + j) % 2 ? '#e53935' : '#fff'); R_(g, x - 6, y - 14, 12, 8, '#3e2723'); R_(g, x - 5, y - 13, 10, 3, '#8bc34a'); }
}
// ---------- ações ----------
function travelAbroad(D) {
  closeModal(); patch({ trips: { [D.id]: (W.trips[D.id] || 0) + 1 } }); addXp(30); ev('trip', { it: D.id });
  const first = (W.trips[D.id] || 0) <= 1;
  goMap(D.id, 3, 11, 2);
  setTimeout(() => {
    toast('✈ ' + D.n + ' · ' + D.pais, 2600); sfx('win');
    if (first) say([['narr', 'O trem dos sonhos apita e, num piscar de olhos, vocês estão em ' + D.n + ', ' + D.pais + '.'], [ME, ME === 'ana' ? 'Neco! A gente tá em ' + D.n + '!' : 'Piquituxa, olha onde a gente veio parar!'], ['narr', 'Dica: explore a vila, fale com ' + D.npc[0].n + ' na praça e veja as missões de "Pelo mundo".']]);
  }, 700);
}
function goHomeAct(D) {
  say([['narr', 'Voltar pro sítio? (A passagem de volta já está paga.)', [['Voltar pra casa', () => { sfx('coin'); goMap('farm', 43, 10, 0); }], ['Ficar mais um pouco', () => { }]]]]);
}
function houseDoor(D) {
  const L = { obidos: 'Uma senhora acena da janela: "Bom dia, meninos!"', sangimignano: 'Cheiro de molho de tomate saindo pela porta. Alguém tá cozinhando pra família inteira.', positano: 'Na porta tem um vasinho de limão-siciliano. Que cheiro bom.', gordes: 'Tem um gatinho dormindo no degrau. Ele nem liga pra vocês.', grindelwald: 'Sai um calorzinho de lareira pela fresta da porta.', oia: 'A porta azul é tão azul que parece o mar.', kyoto: 'Do lado de dentro, alguém prepara chá com todo o cuidado.', montecarlo: 'Um porteiro elegante dá boa tarde em francês.' };
  toast(L[D.id] || 'Ninguém em casa.');
}
function stallAct(D) {
  const I = IT[D.food];
  const b = openModal(I.n, `<div style="display:flex;gap:12px;align-items:center"><canvas id="stIc" width="64" height="64"></canvas><p style="margin:0">Comida típica de ${esc(D.n)}. R$ ${D.price} cada.</p></div><div class="row" style="margin-top:10px"><button class="pri" id="stEat">Comer aqui (R$ ${D.price})</button><button id="stTake">Levar pra casa (R$ ${D.price})</button><button id="stBack">Agora não</button></div>`);
  const cv = $('stIc'); if (cv) { const g = cv.getContext('2d'); drawIcon(g, D.food, 32, 32, 48); }
  $('stEat').onclick = () => { if (!spend(D.price)) return; closeModal(); sfx('coin'); burst(player.x, player.y - 40, 'heart', 8); const k = 'eat_' + D.id + '_' + gameClock().dayN; if (!W.flags[k]) { patch({ flags: { [k]: 1 } }); addXp(8); } toast(pick(['Hmmm! Que delícia!', 'Melhor coisa que já comi.', 'Precisa aprender a fazer isso em casa!'])); ev('eat', { it: D.food }); };
  $('stTake').onclick = () => { if (!spend(D.price)) return; invAdd(D.food, 1); sfx('coin'); toast(I.n + ' na mochila! (dá pra presentear ou vender)'); };
  $('stBack').onclick = closeModal;
}
function souvAct(D) {
  sfx('gift'); burst(player.x, player.y - 30, 'conf', 18);
  patch({ souv: { [D.souv]: 1 } }); addXp(10);
  say([['narr', 'Vocês acharam: ' + D.souv + '! Vai direto pra estante de lembranças.']], () => ev('souv', { it: D.id }));
}
function spotAct(D) {
  const k = 'spot_' + D.id + '_' + gameClock().dayN, S = D.spot;
  if (D.id === 'oia') { const h = gameClock().hour; if (h < 16 || h > 20) { toast('O pôr do sol de Oia é no fim da tarde (16h às 20h). Volta mais tarde!'); return; } }
  say(S.lines, () => {
    if (W.flags[k]) { toast('Já fizeram isso hoje. Mas foi bom de novo!'); return; }
    patch({ flags: { [k]: 1 } }); addXp(20); sfx('win'); burst(player.x, player.y - 40, 'heart', 10);
    if (S.act === 'read') ev('read'); if (S.act === 'harvest') { invAdd('uva', 3); toast('+3 uvas'); } if (S.act === 'lav') { invAdd('fibra', 2); toast('+2 fibras (lavanda seca)'); }
  });
}
function photoAct(D) {
  // flash
  const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:.9;z-index:60;pointer-events:none;transition:opacity .6s'; document.body.appendChild(f); setTimeout(() => f.style.opacity = '0', 40); setTimeout(() => f.remove(), 700);
  sfx('win'); burst(player.x, player.y - 40, 'heart', 14);
  const before = Object.keys(W.done).length; ev('photo', { it: D.id });
  if (Object.keys(W.done).length === before) {
    const k = 'selfie_' + D.id + '_' + gameClock().dayN; if (!W.flags[k]) { patch({ flags: { [k]: 1 } }); addXp(5); }
    const M = MISSIONS.find(x => x.id === 'tr_' + D.id + '_4'); if (!M || !missionVisible(M) || partnerNear(7)) toast(partnerNear(7) ? 'Foto linda dos dois!' : 'Selfie pro álbum!');
  }
}

// ---------- passaporte ----------
function drawStamp(g, D, x, y, r, on) {
  g.save(); g.translate(x, y); g.rotate((hash(D.lvl, 2) - .5) * .5);
  const c = on ? ['#c62828', '#1f5fbf', '#2e7d32', '#6a1b9a'][D.lvl % 4] : 'rgba(120,110,90,.35)';
  g.strokeStyle = c; g.lineWidth = 3; circ(g, 0, 0, r); g.stroke(); g.lineWidth = 1.2; circ(g, 0, 0, r - 6); g.stroke();
  g.fillStyle = c; g.textAlign = 'center'; g.font = '700 ' + Math.round(r * .3) + 'px Fredoka'; g.fillText(D.n.toUpperCase(), 0, -2);
  g.font = '600 ' + Math.round(r * .2) + 'px Fredoka'; g.fillText(D.pais.replace(/ \(.*\)/, ''), 0, r * .32);
  if (on) { g.font = '700 ' + Math.round(r * .22) + 'px Fredoka'; g.fillText('★ 2030 ★', 0, -r * .48); }
  g.restore();
}
function openPassport() {
  const n = DEST.filter(stampOk).length;
  let h = `<p style="margin-top:0">Cada destino ganha um carimbo quando vocês completam as 4 missões de lá. <b>${n} de ${DEST.length}</b> carimbos.</p><div class="grid">`;
  DEST.forEach((D, i) => { const done = [1, 2, 3, 4].filter(j => W.done['tr_' + D.id + '_' + j]).length; h += `<div class="it" style="text-align:center"><canvas data-st="${i}" width="200" height="200" style="width:110px;height:110px"></canvas><b>${esc(D.n)}</b><small>${esc(D.pais)}<br>${W.trips[D.id] ? done + '/4 missões' : 'Ainda não visitado'}${W.souv && W.souv[D.souv] ? '<br>🎁 ' + esc(D.souv) : ''}</small></div>`; });
  const b = openModal('🛂 Passaporte do casal', h + '</div>');
  b.querySelectorAll('canvas[data-st]').forEach(c => { const D = DEST[+c.dataset.st], g = c.getContext('2d'); g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 200, 200); drawStamp(g, D, 100, 100, 74, stampOk(D)); });
}
// prévia de destino na estação
function drawDestCard(g, D, w, h, t) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D.sky[0]); gr.addColorStop(1, D.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.save(); const s = h / 280; g.scale(s, s); const W2 = w / s;
  if (D.back === 'mountains') { g.save(); g.translate(0, 20); drawMountains(g, W2, t); g.restore(); }
  else if (D.back === 'cliffs') { g.save(); g.translate(0, 40); drawCliffs(g, W2); g.restore(); }
  else if (D.back === 'hills') { g.save(); g.translate(0, 60); drawHills(g, W2, '#7aa35a', '#8fb86a'); g.restore(); }
  const ground = D.theme === 'mar' || D.theme === 'porto' ? '#3a9ad9' : D.snow ? '#eef4fb' : D.theme === 'lavanda' ? '#8e6cc9' : '#6aa84f';
  g.fillStyle = D.theme === 'porto' ? '#cfc6b6' : D.snow ? '#eef4fb' : '#c9b48a'; g.fillRect(0, 230, W2, 20);
  g.fillStyle = ground; g.fillRect(0, 250, W2, 40);
  MARKS[D.mark](g, W2 / 2, 236);
  if (D.theme === 'mar' || D.theme === 'porto') drawBoat(g, W2 * .2, 266, '#e53935', t, D.theme === 'porto');
  g.restore();
}

// ===================== COLEÇÃO (álbum de tudo que vocês já conseguiram) =====================
const COL_TIERS = [[10, 150, 40], [25, 400, 80], [50, 1000, 150], [75, 2500, 300], [100, 8000, 600]];
function colItems() { return Object.keys(IT).filter(k => !k.startsWith('muda_') && !/^sem_|_sem$|seed/i.test(k)); }
function colPct() { const all = colItems(), got = all.filter(k => W.col && W.col[k]).length; return { all: all.length, got, pct: Math.floor(got / Math.max(1, all.length) * 100) }; }
function colNew(k) { if (!colItems().includes(k)) return; toast('📚 Novo na coleção: ' + IT[k].n + '! (' + colPct().got + '/' + colPct().all + ')', 1800); }
function openAlbum() {
  const P = colPct(), all = colItems();
  let h = `<p style="margin-top:0">Tudo que vocês já colheram, pescaram, cozinharam, compraram ou ganharam. <b>${P.got} de ${P.all}</b> (${P.pct}%).</p><div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">`;
  COL_TIERS.forEach(([pc, $, xp]) => { const k = 'col_' + pc, ok = P.pct >= pc, got = W.flags[k]; h += `<button ${ok && !got ? 'class="pri"' : ''} data-ct="${pc}" ${!ok || got ? 'disabled' : ''}>${pc}%: R$ ${$} + ${xp} XP ${got ? '✓' : ok ? '· Resgatar!' : '🔒'}</button>`; });
  h += '</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px">';
  all.forEach(k => { const have = W.col && W.col[k]; h += `<div title="${have ? esc(IT[k].n) : '???'}" style="text-align:center;background:rgba(255,255,255,.06);border-radius:8px;padding:4px"><canvas data-ck="${k}" data-h="${have ? 1 : 0}" width="40" height="40" style="width:40px;height:40px${have ? '' : ';filter:brightness(0) opacity(.35)'}"></canvas><div style="font-size:10px;line-height:1.1;opacity:${have ? .95 : .5}">${have ? esc(IT[k].n) : '???'}</div></div>`; });
  const b = openModal('📚 Coleção do casal', h + '</div>');
  b.querySelectorAll('canvas[data-ck]').forEach(c => { try { drawIcon(c.getContext('2d'), c.dataset.ck, 20, 20, 28); } catch (e) { } });
  b.querySelectorAll('[data-ct]').forEach(x => x.onclick = () => { const pc = +x.dataset.ct, T_ = COL_TIERS.find(t => t[0] === pc); if (W.flags['col_' + pc]) return; patch({ flags: { ['col_' + pc]: 1 } }); earn(T_[1]); addXp(T_[2]); sfx('win'); celebrate(); toast('Recompensa da coleção: R$ ' + T_[1] + '!'); openAlbum(); });
}
ACH.push({ id: 'c1', t: 'Colecionadores', d: 'Complete 50% da coleção.', ok: () => colPct().pct >= 50, $: 500 }, { id: 'g1', t: 'Mão de ouro', d: 'Tenha 5 colheitas de ouro.', ok: () => (W.st.gold || 0) >= 5, $: 300 });
