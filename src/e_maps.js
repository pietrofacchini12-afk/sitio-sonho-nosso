// ===================== MAPAS =====================
const T = { GRASS: 0, PATH: 1, WATER: 2, SAND: 3, SOIL: 4, WOOD: 5, TILE: 6, CARPET: 7, WALL: 8, STONE: 9, DOCK: 10, COURT: 11, VOID: 12 };
const MAPS = {};
let curMap = null;

function mkMap(id, w, h, fill) {
  const m = { id, w, h, tiles: new Uint8Array(w * h).fill(fill), solid: new Uint8Array(w * h), objs: [], exits: [], lights: [], indoor: false, wallC: {} };
  m.set = (x, y, t) => { if (x >= 0 && y >= 0 && x < w && y < h) m.tiles[y * w + x] = t; };
  m.get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? T.VOID : m.tiles[y * w + x];
  m.rect = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.set(x, y, t); };
  m.block = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < w && y < h) m.solid[y * w + x] = 1; };
  MAPS[id] = m; return m;
}
// objeto: x,y em px (base, centro); box [w,h] de colisão; draw(g,t); act(); label
function addObj(m, o) { o.r = o.r || 30; m.objs.push(o); return o; }
const tc = (tx) => tx * TS + TS / 2; // centro do tile

// ---------- árvores e enfeites ----------
function drawTree(g, x, y, t, kind = 0, seed = 0) {
  const sw = Math.sin(t * 1.3 + seed) * 1.5;
  g.fillStyle = 'rgba(0,0,0,.22)'; ell(g, x + 4, y + 2, 20, 7); g.fill();
  g.fillStyle = '#7a5134'; rr(g, x - 4, y - 22, 8, 24, 3); g.fill(); g.fillStyle = '#5d3c24'; g.fillRect(x + 1, y - 22, 3, 24);
  if (kind === 1) { // pinheiro
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#2f7d4a' : '#276b3f'; g.beginPath(); g.moveTo(x + sw * (i / 4), y - 70 + i * 12); g.lineTo(x - 22 + i * 2, y - 30 + i * 4); g.lineTo(x + 22 - i * 2, y - 30 + i * 4); g.fill(); }
    if (snowing()) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + sw * .2, y - 70); g.lineTo(x - 8, y - 56); g.lineTo(x + 8, y - 56); g.fill(); }
    return;
  }
  const cols = kind === 2 ? ['#f2c230', '#ffd84d', '#e0a81c'] : kind === 3 ? ['#e86aa6', '#ff9ccb', '#c94f8b'] : ['#3f9b4b', '#56b45a', '#2f7d3c'];
  const blobs = [[-12, -40, 15], [12, -42, 15], [0, -55, 17], [-6, -32, 12], [9, -30, 12]];
  for (let k = 0; k < 3; k++) for (const [bx, by, br] of blobs) { g.fillStyle = cols[2 - k] || cols[0]; circ(g, x + bx + sw * (k * .4), y + by - k * 2, br - k * 3); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.18)'; circ(g, x - 6 + sw, y - 58, 6); g.fill();
  if (kind === 0 && seed % 3 === 0) { g.fillStyle = '#ff6b6b'; for (let i = 0; i < 5; i++) { circ(g, x - 12 + hash(seed, i) * 24 + sw, y - 50 + hash(i, seed) * 22, 2.2); g.fill(); } }
  if (snowing() && kind === 0) { g.fillStyle = 'rgba(255,255,255,.9)'; for (const [bx, by, br] of blobs.slice(0, 3)) { g.beginPath(); g.ellipse(x + bx + sw, y + by - br * .55, br * .7, 4, 0, 0, Math.PI * 2); g.fill(); } }
}
function drawBush(g, x, y, t, c = '#4caf50', fl) {
  g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x, y + 1, 12, 4); g.fill();
  g.fillStyle = shade(c, -.15); circ(g, x - 6, y - 6, 8); g.fill(); circ(g, x + 6, y - 6, 8); g.fill(); g.fillStyle = c; circ(g, x, y - 10, 9); g.fill();
  if (fl) { g.fillStyle = fl; for (let i = 0; i < 5; i++) { circ(g, x - 8 + i * 4, y - 8 - (i % 2) * 5, 1.8); g.fill(); } }
}
function drawLamp(g, x, y, t) {
  g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x, y + 1, 6, 2.5); g.fill();
  g.fillStyle = '#2d3748'; g.fillRect(x - 1.5, y - 40, 3, 40); rr(g, x - 6, y - 50, 12, 11, 3); g.fill();
  g.fillStyle = isNight() ? '#ffe9a8' : '#cfe8ff'; rr(g, x - 4, y - 48, 8, 7, 2); g.fill();
}
function drawFence(g, x, y, horiz) {
  g.fillStyle = '#9c6b43'; if (horiz) { g.fillRect(x - 16, y - 14, 32, 3); g.fillRect(x - 16, y - 7, 32, 3); g.fillStyle = '#b5814f'; g.fillRect(x - 3, y - 20, 6, 20); }
  else { g.fillRect(x - 2, y - 32, 4, 32); g.fillStyle = '#b5814f'; g.fillRect(x - 3, y - 20, 6, 20); }
  if (snowing()) { g.fillStyle = '#fff'; g.fillRect(x - 3, y - 22, 6, 2.5); }
}
function drawSign(g, x, y, txt) {
  g.fillStyle = '#7a5134'; g.fillRect(x - 2, y - 26, 4, 26); g.fillStyle = '#c99a63'; rr(g, x - 26, y - 40, 52, 16, 4); g.fill();
  g.fillStyle = '#3a2410'; g.font = '600 9px Fredoka'; g.textAlign = 'center'; g.fillText(txt, x, y - 29);
}
function drawBench(g, x, y) { g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x, y + 1, 18, 4); g.fill(); g.fillStyle = '#8a5a35'; g.fillRect(x - 18, y - 14, 36, 4); g.fillRect(x - 18, y - 22, 36, 4); g.fillStyle = '#333'; g.fillRect(x - 16, y - 10, 3, 10); g.fillRect(x + 13, y - 10, 3, 10); }

// ---------- construções ----------
function roofTiles(g, x, y, w, h, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x - 10, y + h); g.lineTo(x + 18, y); g.lineTo(x + w - 18, y); g.lineTo(x + w + 10, y + h); g.closePath(); g.fill();
  g.strokeStyle = shade(c, -.2); g.lineWidth = 1.5;
  for (let j = y + 8; j < y + h; j += 8) { const f = (j - y) / h; g.beginPath(); g.moveTo(x + 18 - 28 * f, j); g.lineTo(x + w - 18 + 28 * f, j); g.stroke(); }
  for (let i = x; i < x + w; i += 10) { g.beginPath(); g.moveTo(i, y + 2); g.lineTo(i + (i - x - w / 2) * .2, y + h); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 18, y, w - 36, 5);
  if (snowing()) { g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.moveTo(x + 4, y + h * .45); g.lineTo(x + 18, y); g.lineTo(x + w - 18, y); g.lineTo(x + w - 4, y + h * .45); for (let i = x + w - 4; i > x + 4; i -= 9) g.lineTo(i, y + h * .45 + (i % 18 ? 3 : -1)); g.fill(); }
}
function windowAt(g, x, y, w, h, lit) {
  g.fillStyle = '#5d3c24'; rr(g, x - 2, y - 2, w + 4, h + 4, 3); g.fill();
  const gr = g.createLinearGradient(x, y, x + w, y + h); if (lit) { gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(1, '#ffc965'); } else { gr.addColorStop(0, '#bfe6ff'); gr.addColorStop(1, '#7fb8e6'); }
  g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#5d3c24'; g.fillRect(x + w / 2 - 1, y, 2, h); g.fillRect(x, y + h / 2 - 1, w, 2);
  if (!lit) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(x + 2, y + h - 2); g.lineTo(x + w * .45, y + 2); g.lineTo(x + w * .45 + 4, y + 2); g.lineTo(x + 6, y + h - 2); g.fill(); }
}
function drawFarmHouse(g, x0, y0, t) {
  const w = 11 * TS, wy = y0 + 3 * TS, wh = 4 * TS, after = W && W.after;
  const night = isNight();
  g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, x0 - 6, wy + wh - 10, w + 12, 18, 9); g.fill();
  // paredes
  g.fillStyle = after ? '#fff3e6' : '#f6e3c8'; g.fillRect(x0, wy, w, wh);
  g.fillStyle = '#e9cfa9'; for (let i = 0; i < wh; i += 9) g.fillRect(x0, wy + i, w, 1);
  g.fillStyle = '#9c6b43'; g.fillRect(x0, wy, 6, wh); g.fillRect(x0 + w - 6, wy, 6, wh); g.fillRect(x0, wy + wh - 8, w, 8);
  // janelas
  for (const wx of [x0 + 24, x0 + 80, x0 + w - 104, x0 + w - 48]) { windowAt(g, wx, wy + 30, 26, 30, night); g.fillStyle = '#9c6b43'; g.fillRect(wx - 4, wy + 62, 34, 6); for (let k = 0; k < 6; k++) { g.fillStyle = ['#ff6b6b', '#ffcc33', '#ff9ecf'][k % 3]; circ(g, wx + 1 + k * 5, wy + 61, 2.6); g.fill(); } }
  // porta
  const dx = x0 + 5 * TS + 2; g.fillStyle = '#7a4a2a'; rr(g, dx, wy + wh - 62, 28, 54, [12, 12, 0, 0]); g.fill(); g.fillStyle = '#5d3620'; g.fillRect(dx + 13, wy + wh - 58, 2, 50); g.fillStyle = '#ffcc33'; circ(g, dx + 22, wy + wh - 32, 2); g.fill();
  if (W && W.deco.arvore || (gameClock().m === 11)) { g.strokeStyle = '#2f7d3c'; g.lineWidth = 5; circ(g, dx + 14, wy + wh - 44, 8); g.stroke(); g.fillStyle = '#e53935'; circ(g, dx + 14, wy + wh - 36, 2.5); g.fill(); }
  // telhado
  roofTiles(g, x0, y0 + 10, w, 3 * TS - 10, after ? '#3f6fb5' : '#c8553d');
  // chaminé
  g.fillStyle = '#8d5a3b'; g.fillRect(x0 + w - 70, y0 - 6, 20, 34); g.fillStyle = '#6d4428'; g.fillRect(x0 + w - 73, y0 - 10, 26, 6);
  // placa do sítio
  g.fillStyle = '#7a5134'; rr(g, x0 + w / 2 - 70, y0 + 52, 140, 20, 6); g.fill(); g.fillStyle = '#ffe9a8'; g.font = '600 12px Fredoka'; g.textAlign = 'center'; g.fillText('Sítio Sonho Nosso', x0 + w / 2, y0 + 66);
  if (after) { g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(x0 + w / 2, y0 - 10); g.lineTo(x0 + w / 2 - 6, y0 + 12); g.lineTo(x0 + w / 2 + 6, y0 + 12); g.fill(); star(g, x0 + w / 2, y0 - 14, 6, '#ffcc33'); }
  // pisca-pisca
  if (W && (W.deco.luzes || after)) for (let i = 0; i < 24; i++) { const lx = x0 - 4 + i * (w + 8) / 23, ly = y0 + 3 * TS + Math.sin(i * .9) * 3; const on = (Math.floor(t * 3) + i) % 3; g.fillStyle = ['#ff4d4d', '#ffd84d', '#4dd2ff', '#7bd65a'][(i + on) % 4]; circ(g, lx, ly, on === 0 ? 3 : 2.2); g.fill(); }
}
function drawShop(g, x0, y0, w, h, wall, roof, name, t, awning) {
  const night = isNight();
  g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, x0 - 4, y0 + h - 8, w + 8, 14, 7); g.fill();
  g.fillStyle = wall; g.fillRect(x0, y0 + h * .38, w, h * .62);
  g.fillStyle = shade(wall, -.1); g.fillRect(x0, y0 + h - 6, w, 6);
  roofTiles(g, x0 + 6, y0, w - 12, h * .4, roof);
  windowAt(g, x0 + 12, y0 + h * .55, 30, 26, night); windowAt(g, x0 + w - 42, y0 + h * .55, 30, 26, night);
  // toldo
  const ay = y0 + h * .45; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : awning; g.beginPath(); g.moveTo(x0 + i * w / 8, ay); g.lineTo(x0 + (i + 1) * w / 8, ay); g.lineTo(x0 + (i + 1) * w / 8, ay + 10); g.arc(x0 + (i + .5) * w / 8, ay + 10, w / 16, 0, Math.PI); g.fill(); }
  g.fillStyle = '#6d4428'; rr(g, x0 + w / 2 - 13, y0 + h - 46, 26, 40, [10, 10, 0, 0]); g.fill(); g.fillStyle = '#ffcc33'; circ(g, x0 + w / 2 + 7, y0 + h - 24, 1.8); g.fill();
  // placa
  g.font = '600 11px Fredoka'; const tw = g.measureText(name).width + 16;
  g.fillStyle = '#2b1d16'; rr(g, x0 + w / 2 - tw / 2, y0 + h * .3 - 4, tw, 18, 6); g.fill(); g.fillStyle = '#ffe9a8'; g.textAlign = 'center'; g.fillText(name, x0 + w / 2, y0 + h * .3 + 9);
  if (gameClock().m === 11) for (let i = 0; i < 10; i++) { g.fillStyle = ['#ff4d4d', '#ffd84d', '#4dd2ff', '#7bd65a'][(i + Math.floor(t * 2)) % 4]; circ(g, x0 + 4 + i * (w - 8) / 9, ay - 2 + Math.sin(i) * 2, 2); g.fill(); }
}
function drawChurch(g, x0, y0, t) {
  const w = 10 * TS, h = 9 * TS; const night = isNight();
  g.fillStyle = 'rgba(0,0,0,.22)'; rr(g, x0 - 4, y0 + h - 10, w + 8, 16, 8); g.fill();
  g.fillStyle = '#f4f1ea'; g.fillRect(x0, y0 + h * .4, w, h * .6);
  roofTiles(g, x0 + 10, y0 + h * .22, w - 20, h * .2, '#7a4e9e');
  // torre
  const tx = x0 + w / 2 - 28; g.fillStyle = '#f4f1ea'; g.fillRect(tx, y0 + 18, 56, h * .5); g.fillStyle = '#7a4e9e'; g.beginPath(); g.moveTo(tx - 6, y0 + 22); g.lineTo(tx + 28, y0 - 22); g.lineTo(tx + 62, y0 + 22); g.fill();
  g.fillStyle = '#ffcc33'; g.fillRect(tx + 26, y0 - 40, 4, 20); g.fillRect(tx + 20, y0 - 34, 16, 4);
  g.fillStyle = '#5b4636'; circ(g, tx + 28, y0 + 50, 10); g.fill(); g.fillStyle = '#fff8e1'; circ(g, tx + 28, y0 + 50, 8); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx + 28, y0 + 50); g.lineTo(tx + 28 + Math.cos(t * .2) * 6, y0 + 50 + Math.sin(t * .2) * 6); g.stroke();
  // vitral
  for (const [vx, vc] of [[x0 + 30, '#ff6b6b'], [x0 + w - 56, '#4dd2ff']]) { g.fillStyle = '#4a3a6a'; rr(g, vx - 2, y0 + h * .5 - 2, 30, 50, [14, 14, 2, 2]); g.fill(); const gr = g.createLinearGradient(vx, y0 + h * .5, vx + 26, y0 + h * .5 + 46); gr.addColorStop(0, vc); gr.addColorStop(.5, '#ffd84d'); gr.addColorStop(1, '#8b5cf6'); g.fillStyle = gr; rr(g, vx, y0 + h * .5, 26, 46, [13, 13, 0, 0]); g.fill(); }
  g.fillStyle = '#6d4428'; rr(g, x0 + w / 2 - 22, y0 + h - 64, 44, 58, [22, 22, 0, 0]); g.fill(); g.fillStyle = '#5d3620'; g.fillRect(x0 + w / 2 - 1, y0 + h - 60, 2, 54);
  g.fillStyle = '#e7e2d6'; g.fillRect(x0, y0 + h - 6, w, 6);
}

// ======================= FAZENDA =======================
function buildFarm() {
  const m = mkMap('farm', 46, 34, T.GRASS); m.name = 'Sítio Sonho Nosso';
  // caminhos
  m.rect(4, 10, 44, 11, T.PATH); m.rect(21, 9, 23, 33, T.PATH); m.rect(8, 12, 10, 13, T.PATH);
  // lago
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const d = ((x - 34) / 7.2) ** 2 + ((y - 23.5) / 4.8) ** 2; if (d < 1) m.set(x, y, T.WATER); else if (d < 1.32 && m.get(x, y) === T.GRASS) m.set(x, y, T.SAND); }
  for (let x = 26; x <= 30; x++) m.set(x, 23, T.DOCK); m.rect(24, 22, 25, 24, T.SAND);
  // horta
  m.rect(5, 14, 13, 19, T.SOIL);
  // árvores na borda
  const trees = [];
  for (let x = 0; x < m.w; x++) for (const y of [0, 1, m.h - 1]) if (!(x >= 20 && x <= 24 && y >= m.h - 1)) trees.push([x, y]);
  for (let y = 2; y < m.h - 1; y++) for (const x of [0, 1, m.w - 1]) if (!(y >= 9 && y <= 12 && x === m.w - 1)) trees.push([x, y]);
  for (const [x, y] of trees) if (hash(x, y) < .62 || y === 0 || x === 0) { const k = hash(y, x) < .35 ? 1 : 0; addObj(m, { x: tc(x) + (hash(x, y, 2) - .5) * 10, y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, k, x + y), tree: 1 }); }
  m.block(0, 0, m.w - 1, 0); m.block(0, 0, 0, m.h - 1); m.block(m.w - 1, 0, m.w - 1, 8); m.block(m.w - 1, 13, m.w - 1, m.h - 1); m.block(0, m.h - 1, 19, m.h - 1); m.block(25, m.h - 1, m.w - 1, m.h - 1);
  // ipês e árvores espalhadas
  for (const [x, y, k] of [[14, 4, 2], [29, 13, 3], [3, 25, 0], [8, 28, 0], [15, 30, 1], [40, 30, 0], [43, 18, 1], [12, 8, 0], [42, 4, 0], [18, 24, 3], [5, 6, 2]]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, k, x * 7 + y) });
  for (const [x, y, c, f] of [[16, 8, '#4caf50', '#ff6b6b'], [28, 8, '#4caf50', '#ffcc33'], [19, 26, '#5cb85c'], [3, 20, '#4caf50', '#ff9ecf'], [41, 13, '#5cb85c', '#fff']]) addObj(m, { x: tc(x), y: tc(y) + 8, box: [16, 8], draw: (g, t) => drawBush(g, tc(x), tc(y) + 8, t, c, f) });
  // casa
  addObj(m, { x: 17 * TS + 5.5 * TS, y: 9 * TS - 2, box: [11 * TS - 8, 4 * TS - 18], boxY: -2 * TS + 10, draw: (g, t) => drawFarmHouse(g, 17 * TS, 2 * TS, t), smoke: [17 * TS + 11 * TS - 60, 2 * TS - 12] });
  m.exits.push({ x: 22, y: 9, to: 'house', tx: 6, ty: 17, dir: 3 });
  m.lights.push([19 * TS, 7 * TS], [26 * TS, 7 * TS]);
  // caixa de correio
  addObj(m, { x: tc(25), y: tc(10) + 6, box: [10, 6], label: 'Caixa de correio', act: () => openMailbox(), draw: (g, t) => { g.fillStyle = '#7a5134'; g.fillRect(tc(25) - 2, tc(10) - 12, 4, 18); g.fillStyle = '#3b82f6'; rr(g, tc(25) - 9, tc(10) - 24, 18, 13, [7, 7, 2, 2]); g.fill(); const has = GIFTS.some(x => x.to === ME && !x.opened); g.fillStyle = has ? '#ff4d4d' : '#999'; g.fillRect(tc(25) + 8, tc(10) - (has ? 32 : 22), 2.5, has ? 12 : 6); if (has) heart(g, tc(25), tc(10) - 44 + Math.sin(t * 4) * 2, 9, '#ff5c8a'); } });
  // caixa de vendas
  addObj(m, { x: tc(15), y: tc(13) + 8, box: [24, 12], label: 'Caixa de vendas', act: () => openSell(), draw: (g) => { const x = tc(15), y = tc(13) + 8; g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x, y + 1, 16, 4); g.fill(); g.fillStyle = '#b5814f'; rr(g, x - 15, y - 20, 30, 20, 3); g.fill(); g.fillStyle = '#8a5a35'; g.fillRect(x - 15, y - 13, 30, 2); g.fillRect(x - 15, y - 6, 30, 2); g.fillStyle = '#ffcc33'; g.font = '700 8px Fredoka'; g.textAlign = 'center'; g.fillText('VENDAS', x, y - 22); } });
  // casinha do cachorro
  addObj(m, { x: tc(15) + 8, y: tc(10) + 4, box: [26, 12], label: 'Casinha dos cachorros', act: () => openDogs(), draw: (g) => { const x = tc(15) + 8, y = tc(10) + 4; g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x, y + 2, 18, 5); g.fill(); g.fillStyle = '#d4954a'; g.fillRect(x - 14, y - 22, 28, 22); g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(x - 18, y - 20); g.lineTo(x, y - 36); g.lineTo(x + 18, y - 20); g.fill(); g.fillStyle = '#3a2410'; g.beginPath(); g.arc(x, y - 6, 7, Math.PI, 0); g.fillRect(x - 7, y - 6, 14, 6); g.fill(); g.fillStyle = '#fff'; g.font = '600 6px Fredoka'; g.textAlign = 'center'; g.fillText('AU AU', x, y - 23); } });
  // cerca da horta + canteiros
  for (let x = 4; x <= 14; x++) { if (x !== 9) { addObj(m, { x: tc(x), y: 13 * TS + 22, box: [32, 6], draw: g => drawFence(g, tc(x), 13 * TS + 22, 1) }); } addObj(m, { x: tc(x), y: 20 * TS + 10, box: [32, 6], draw: g => drawFence(g, tc(x), 20 * TS + 10, 1) }); }
  for (let y = 14; y <= 19; y++) for (const x of [4, 14]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [6, 30], draw: g => drawFence(g, tc(x), tc(y) + 10, 0) });
  for (let i = 0; i < 54; i++) { const px = 5 + i % 9, py = 14 + Math.floor(i / 9); addObj(m, { x: tc(px), y: tc(py) + 10, plot: i, label: 'Canteiro', act: () => plotAct(i), draw: (g, t) => drawPlot(g, i, tc(px), tc(py), t), r: 20 }); }
  // galinheiro e curral
  for (let x = 30; x <= 41; x++) { addObj(m, { x: tc(x), y: 2 * TS + 24, box: [32, 6], draw: g => drawFence(g, tc(x), 2 * TS + 24, 1) }); if (x !== 35 && x !== 36) addObj(m, { x: tc(x), y: 9 * TS + 24, box: [32, 6], draw: g => drawFence(g, tc(x), 9 * TS + 24, 1) }); }
  for (let y = 3; y <= 9; y++) for (const x of [30, 41]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [6, 30], draw: g => drawFence(g, tc(x), tc(y) + 10, 0) });
  addObj(m, { x: tc(33), y: 6 * TS + 20, box: [100, 34], label: 'Galinheiro', act: () => collectAnimal('chick'), r: 44, draw: (g, t) => { const x0 = 31 * TS, y0 = 3 * TS; g.fillStyle = 'rgba(0,0,0,.2)'; rr(g, x0, y0 + 76, 100, 12, 6); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(x0 + 6, y0 + 30, 88, 52); g.fillStyle = '#fff'; g.fillRect(x0 + 6, y0 + 30, 88, 4); g.fillRect(x0 + 6, y0 + 78, 88, 4); g.fillRect(x0 + 6, y0 + 30, 4, 52); g.fillRect(x0 + 90, y0 + 30, 4, 52); roofTiles(g, x0 + 6, y0 + 6, 88, 28, '#7a5134'); g.fillStyle = '#3a2410'; rr(g, x0 + 38, y0 + 48, 24, 34, [10, 10, 0, 0]); g.fill(); const rd = animalReady('chick'); if (rd) { g.fillStyle = '#fff4e0'; ell(g, x0 + 50, y0 + 14 + Math.sin(t * 4) * 2, 6, 8); g.fill(); g.strokeStyle = '#c9a76a'; g.lineWidth = 1; g.stroke(); } if (W && W.done.t_2 && !W.done.t_3) { drawDog(g, x0 + 50, y0 + 96, 'caramelo', 0, t, false, true); } } });
  m.cow = { x: tc(38), y: tc(7), tx: tc(38), ty: tc(7), dir: 1 };
  addObj(m, { x: tc(38), y: tc(7), box: [30, 10], label: 'Vaca Mimosa', act: () => collectAnimal('cow'), dyn: () => m.cow, draw: (g, t) => { drawCow(g, m.cow.x, m.cow.y, t); if (animalReady('cow')) { g.fillStyle = '#fff'; rr(g, m.cow.x - 5, m.cow.y - 50 + Math.sin(t * 4) * 2, 10, 13, 3); g.fill(); g.fillStyle = '#3b82f6'; g.fillRect(m.cow.x - 5, m.cow.y - 44 + Math.sin(t * 4) * 2, 10, 3); } } });
  m.chickens = []; for (let i = 0; i < 5; i++) m.chickens.push({ x: tc(36 + i % 4), y: tc(5 + (i % 3)) + 5, tx: 0, ty: 0, f: i });
  // píer
  addObj(m, { x: tc(30), y: tc(23), label: 'Pescar', act: () => startFishing(), r: 40, noDraw: 1 });
  addObj(m, { x: tc(27), y: tc(23), label: 'Píer', act: () => dockAct(), r: 26, noDraw: 1 });
  addObj(m, { x: tc(26), y: tc(20) + 6, box: [36, 8], draw: g => drawBench(g, tc(26), tc(20) + 6) });
  // placas
  addObj(m, { x: tc(43), y: tc(9) + 6, box: [8, 6], label: 'Estação de viagens', act: () => openTravel(), r: 40, draw: (g, t) => { const x = tc(43), y = tc(9) + 6; g.fillStyle = '#4a5568'; g.fillRect(x - 24, y - 50, 4, 50); g.fillRect(x + 20, y - 50, 4, 50); g.fillStyle = '#2b6cb0'; rr(g, x - 30, y - 62, 60, 18, 5); g.fill(); g.fillStyle = '#fff'; g.font = '600 10px Fredoka'; g.textAlign = 'center'; g.fillText('ESTAÇÃO', x, y - 49); g.fillStyle = '#ffcc33'; circ(g, x, y - 30, 7 + Math.sin(t * 3)); g.fill(); g.fillStyle = '#2b6cb0'; g.font = '700 9px Fredoka'; g.fillText('✈', x, y - 27); } });
  addObj(m, { x: tc(24) + 10, y: tc(31), box: [6, 4], draw: g => drawSign(g, tc(24) + 10, tc(31), 'Vila ↓') });
  m.exits.push({ x: 20, y: 33, w: 5, to: 'town', tx: 25, ty: 2, dir: 0 });
  // postes
  for (const [x, y] of [[20, 12], [26, 12], [20, 20], [24, 27], [36, 12], [11, 12]]) { addObj(m, { x: tc(x), y: tc(y) + 8, box: [6, 4], draw: (g, t) => drawLamp(g, tc(x), tc(y) + 8, t) }); m.lights.push([tc(x), tc(y) - 34]); }
  // decoração comprada
  addObj(m, { x: tc(27), y: tc(14), box: [30, 10], cond: () => W.deco.churrasqueira || W.after, label: 'Churrasqueira', act: () => hobby('churras', 'Fazer um churrasquinho no quintal', 8), draw: (g, t) => { const x = tc(27), y = tc(14); g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x, y + 1, 18, 4); g.fill(); g.fillStyle = '#b5532f'; g.fillRect(x - 16, y - 26, 32, 26); g.fillStyle = '#333'; g.fillRect(x - 13, y - 22, 26, 6); g.fillStyle = '#8d5a3b'; g.fillRect(x - 4, y - 46, 8, 20); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(200,200,200,${.3 - i * .08})`; circ(g, x + Math.sin(t * 2 + i) * 3, y - 52 - i * 9 - (t * 10 % 9), 4 + i * 2); g.fill(); } } });
  addObj(m, { x: tc(29) + 20, y: tc(14) + 6, cond: () => W.deco.balanco || W.after, label: 'Balanço no ipê', act: () => swingAct(), noBox: 1, draw: (g, t) => { const x = tc(29) + 20, y = tc(14) + 6, sw = Math.sin(t * 2) * 6; g.strokeStyle = '#7a5134'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 8, y - 40); g.lineTo(x - 8 + sw, y - 8); g.moveTo(x + 8, y - 40); g.lineTo(x + 8 + sw, y - 8); g.stroke(); g.fillStyle = '#9c6b43'; g.fillRect(x - 11 + sw, y - 9, 22, 4); } });
  addObj(m, { x: tc(39), y: tc(29), box: [70, 20], cond: () => W.deco.gazebo || W.after, label: 'Gazebo', act: () => dockAct(), r: 50, draw: (g, t) => { const x = tc(39), y = tc(29); g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x, y + 2, 44, 10); g.fill(); g.fillStyle = '#f4f1ea'; for (const k of [-36, -12, 12, 36]) g.fillRect(x + k - 3, y - 50, 6, 50); g.fillStyle = '#d9c4a0'; ell(g, x, y - 2, 44, 8); g.fill(); g.fillStyle = W.after ? '#3f6fb5' : '#c8553d'; g.beginPath(); g.moveTo(x - 50, y - 48); g.lineTo(x, y - 82); g.lineTo(x + 50, y - 48); g.fill(); for (let i = 0; i < 9; i++) { g.fillStyle = (Math.floor(t * 2) + i) % 2 ? '#ffe9a8' : '#ffcc33'; circ(g, x - 48 + i * 12, y - 46, 2); g.fill(); } } });
  // boneco de neve
  addObj(m, { x: tc(27), y: tc(17), cond: () => snowing(), box: [14, 6], label: W => 'Boneco de neve', act: () => snowmanAct(), draw: (g, t) => { const x = tc(27), y = tc(17); const built = W.flags['snow' + gameClock().year]; g.fillStyle = '#fff'; if (!built) { ell(g, x, y - 4, 14, 7); g.fill(); return; } circ(g, x, y - 9, 10); g.fill(); circ(g, x, y - 24, 7.5); g.fill(); circ(g, x, y - 35, 5.5); g.fill(); g.fillStyle = '#f08a24'; g.beginPath(); g.moveTo(x, y - 35); g.lineTo(x + 7, y - 34); g.lineTo(x, y - 33); g.fill(); g.fillStyle = '#222'; circ(g, x - 2, y - 37, .9); g.fill(); circ(g, x + 2, y - 37, .9); g.fill(); g.fillStyle = '#e9c46a'; ell(g, x, y - 40, 10, 2.5); g.fill(); g.fillRect(x - 5, y - 45, 10, 5); } });
  // pistas do Paçoca
  for (const [i, x, y] of [[0, 31, 18], [1, 37, 11], [2, 29, 28]]) addObj(m, { x: tc(x), y: tc(y), cond: () => W.done.t_1 && !W.done.t_2, label: 'Pegadas', act: () => clueAct(i), noBox: 1, draw: (g, t) => { for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(80,50,30,.7)'; circ(g, tc(x) - 8 + k * 6, tc(y) - (k % 2) * 4, 2.2); g.fill(); } star(g, tc(x), tc(y) - 18 + Math.sin(t * 4) * 3, 4, '#ffcc33'); } });
  // gato que fala
  addObj(m, { x: tc(14) + 4, y: tc(13) + 4, cond: () => level() >= 8 && isNight(), label: 'Gato misterioso', act: () => talkNPC('gato'), noBox: 1, draw: (g, t) => drawCat(g, tc(14) + 4, tc(13) - 14, t) });
  m.spawn = { x: tc(22), y: tc(11) };
  return m;
}

// ======================= VILA =======================
const SHOPS = [
  { id: 'mercado', n: 'Mercado da Cida', x: 2, y: 26, wall: '#ffd9a8', roof: '#c8553d', aw: '#e53935' },
  { id: 'boutique', n: 'Boutique Brilho', x: 9, y: 26, wall: '#ffd1e8', roof: '#8b5cf6', aw: '#ff5c8a' },
  { id: 'salao', n: 'Salão Cachos & Cia', x: 16, y: 26, wall: '#e9d5ff', roof: '#c2417a', aw: '#8b5cf6' },
  { id: 'decor', n: 'Casa & Decor', x: 31, y: 26, wall: '#d1fae5', roof: '#2f855a', aw: '#0f766e' },
  { id: 'pet', n: 'Pet Shop Patinhas', x: 38, y: 26, wall: '#fff3c4', roof: '#d97706', aw: '#f59e0b' },
  { id: 'lanche', n: 'Lanchonete do Zé', x: 44, y: 26, wall: '#fee2e2', roof: '#b91c1c', aw: '#ffcc33', w: 5 },
  { id: 'sushi', n: 'Sushi Hana', x: 41, y: 15, wall: '#fef3c7', roof: '#1f2937', aw: '#dc2626' },
  { id: 'cinema', n: 'Cinema Estrela', x: 31, y: 3, wall: '#1e3a8a', roof: '#111827', aw: '#ffcc33' },
  { id: 'galeria', n: 'Galeria do Sítio', x: 38, y: 3, wall: '#f4f1ea', roof: '#6b7280', aw: '#111827' },
  { id: 'flores', n: 'Floricultura', x: 15, y: 3, wall: '#dcfce7', roof: '#be185d', aw: '#22c55e' }
];
function buildTown() {
  const m = mkMap('town', 50, 36, T.GRASS); m.name = 'Vila Aurora';
  m.rect(24, 0, 26, 35, T.PATH); m.rect(1, 11, 48, 13, T.PATH); m.rect(1, 24, 48, 25, T.PATH);
  m.rect(18, 15, 32, 23, T.STONE); m.rect(3, 15, 14, 22, T.COURT);
  for (let x = 0; x < m.w; x++) { if (x < 23 || x > 27) m.block(x, 0, x, 0); m.block(x, m.h - 1, x, m.h - 1); }
  m.block(0, 0, 0, m.h - 1); m.block(m.w - 1, 0, m.w - 1, m.h - 1);
  for (let x = 0; x < m.w; x++) for (const y of [0, m.h - 1]) if ((x < 22 || x > 28) && hash(x, y, 5) < .7) addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, hash(x, y) < .3 ? 1 : 0, x) });
  for (let y = 1; y < m.h - 1; y++) for (const x of [0, m.w - 1]) if (hash(x, y, 6) < .6 && (y < 10 || y > 14) && (y < 23 || y > 26)) addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, 0, y) });
  // igreja
  addObj(m, { x: 3 * TS + 5 * TS, y: 10 * TS - 2, box: [10 * TS - 8, 5 * TS], boxY: -2.5 * TS, draw: (g, t) => drawChurch(g, 3 * TS, 1 * TS, t) });
  addObj(m, { x: tc(8), y: tc(10) + 4, label: 'Igreja Nossa Senhora do Sonho', act: () => churchAct(), r: 34, noDraw: 1 });
  // lojas
  for (const s of SHOPS) {
    const w = (s.w || 6) * TS, h = 6 * TS, x0 = s.x * TS, y0 = s.y * TS - (s.id === 'cinema' || s.id === 'galeria' || s.id === 'flores' ? 0 : 0);
    addObj(m, { x: x0 + w / 2, y: y0 + h - 2, box: [w - 8, h * .5], boxY: -h * .25 + 2, draw: (g, t) => drawShop(g, x0, y0, w, h, s.wall, s.roof, s.n, t, s.aw) });
    addObj(m, { x: x0 + w / 2, y: y0 + h + 10, label: s.n, act: () => openShop(s.id), r: 26, noDraw: 1 });
    m.lights.push([x0 + w / 2, y0 + h - 30]);
  }
  // fonte
  addObj(m, { x: tc(25), y: tc(19) + 16, box: [76, 34], boxY: -10, label: 'Fonte da praça', act: () => fountainAct(), r: 50, draw: (g, t) => { const x = tc(25), y = tc(19) + 10; g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x, y + 8, 44, 14); g.fill(); g.fillStyle = '#b8b0a2'; ell(g, x, y, 42, 18); g.fill(); g.fillStyle = '#3a9ad9'; ell(g, x, y - 2, 36, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) { ell(g, x + Math.cos(t + i) * 22, y - 2 + Math.sin(t * 1.3 + i) * 7, 5, 1.6); g.fill(); } g.fillStyle = '#cfc6b8'; g.fillRect(x - 5, y - 34, 10, 32); ell(g, x, y - 34, 14, 5); g.fill(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, k = (t * 1.5 + i * .1) % 1; g.fillStyle = `rgba(180,225,255,${1 - k})`; circ(g, x + Math.cos(a) * k * 22, y - 38 + k * k * 34 - k * 20, 1.8); g.fill(); } } });
  // árvore de natal da praça
  addObj(m, { x: tc(30), y: tc(17), box: [20, 10], cond: () => gameClock().m === 11 || gameClock().m === 0, draw: (g, t) => drawXmasTree(g, tc(30), tc(17), t, 1.6) });
  // quadra
  addObj(m, { x: tc(8) + 16, y: tc(19) + 4, box: [6, 6], label: 'Quadra (vôlei e futebol)', act: () => courtAct(), r: 60, draw: (g, t) => { const x0 = 3 * TS, y0 = 15 * TS, w = 12 * TS, h = 8 * TS; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12); g.beginPath(); g.moveTo(x0 + w / 2, y0 + 6); g.lineTo(x0 + w / 2, y0 + h - 6); g.stroke(); circ(g, x0 + w / 2, y0 + h / 2, 24); g.stroke(); g.fillStyle = '#ddd'; g.fillRect(x0 + w / 2 - 1.5, y0 + h / 2 - 50, 3, 100); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(x0 + w / 2 - 6, y0 + h / 2 - 46 + i * 8); g.lineTo(x0 + w / 2 + 6, y0 + h / 2 - 46 + i * 8); g.stroke(); } } });
  // enfeites
  for (const [x, y] of [[20, 15], [30, 15], [20, 23], [30, 23], [5, 13], [45, 13], [15, 24], [35, 24], [24, 6], [27, 30]]) { addObj(m, { x: tc(x), y: tc(y) + 8, box: [6, 4], draw: (g, t) => drawLamp(g, tc(x), tc(y) + 8, t) }); m.lights.push([tc(x), tc(y) - 34]); }
  for (const [x, y] of [[19, 19], [31, 19]]) addObj(m, { x: tc(x), y: tc(y), box: [36, 8], draw: g => drawBench(g, tc(x), tc(y)) });
  for (const [x, y, c, f] of [[22, 15, '#4caf50', '#ff6b6b'], [28, 15, '#4caf50', '#ffcc33'], [22, 23, '#4caf50', '#ff9ecf'], [28, 23, '#4caf50', '#8b5cf6'], [14, 12, '#4caf50'], [36, 12, '#4caf50', '#fff'], [44, 8, '#5cb85c'], [2, 10, '#4caf50', '#ffcc33']]) addObj(m, { x: tc(x), y: tc(y) + 6, box: [16, 8], draw: (g, t) => drawBush(g, tc(x), tc(y) + 6, t, c, f) });
  for (const [x, y, k] of [[46, 7, 2], [36, 19, 3], [16, 19, 0], [2, 33, 0], [47, 33, 1], [21, 32, 2], [29, 32, 0]]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, k, x * 3 + y) });
  m.exits.push({ x: 23, y: 0, w: 5, to: 'farm', tx: 22, ty: 31, dir: 3 });
  m.spawn = { x: tc(25), y: tc(2) };
  return m;
}
function drawXmasTree(g, x, y, t, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, 0, 2, 16, 5); g.fill(); g.fillStyle = '#7a5134'; g.fillRect(-3, -8, 6, 9);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#2f7d4a' : '#276b3f'; g.beginPath(); g.moveTo(0, -58 + i * 11); g.lineTo(-18 + i * 1, -10 - (3 - i) * 4); g.lineTo(18 - i * 1, -10 - (3 - i) * 4); g.fill(); }
  for (let i = 0; i < 14; i++) { const on = (Math.floor(t * 3) + i) % 3; g.fillStyle = ['#ff4d4d', '#ffd84d', '#4dd2ff', '#ff9ecf'][(i + on) % 4]; circ(g, -14 + hash(i, 3) * 28 * (1 - (hash(i, 9) * .7)), -14 - hash(i, 9) * 40, on ? 2 : 2.8); g.fill(); }
  star(g, 0, -60, 6 + Math.sin(t * 3), '#ffd84d');
  g.fillStyle = '#e53935'; rr(g, -14, -6, 8, 7, 1); g.fill(); g.fillStyle = '#3b82f6'; rr(g, 6, -5, 8, 6, 1); g.fill();
  g.restore();
}

// ======================= CASA (interior) =======================
function buildHouse() {
  const m = mkMap('house', 28, 19, T.WALL); m.indoor = true; m.name = 'Casa';
  m.rect(1, 1, 9, 7, T.CARPET); m.rect(11, 1, 15, 7, T.TILE); m.rect(17, 1, 26, 7, T.WOOD);
  m.rect(1, 9, 13, 17, T.WOOD); m.rect(15, 9, 26, 17, T.TILE);
  for (const [x, y] of [[5, 8], [12, 8], [21, 8], [14, 13]]) m.set(x, y, T.WOOD);
  m.set(6, 18, T.WOOD);
  for (let i = 0; i < m.tiles.length; i++) if (m.tiles[i] === T.WALL) m.solid[i] = 1;
  m.solid[18 * 28 + 6] = 0;
  m.rooms = [['Quarto', 1, 1, 9, 7], ['Banheiro', 11, 1, 15, 7], ['Ateliê e escritório', 17, 1, 26, 7], ['Sala', 1, 9, 13, 17], ['Cozinha', 15, 9, 26, 17]];
  m.wallpaper = (x, y) => y <= 8 ? (x < 10 ? '#f9c6d0' : x < 16 ? '#cfe8f3' : '#fde68a') : (x < 14 ? '#d9f0c8' : '#ffe4c4');
  const F = (o) => addObj(m, o);
  // QUARTO
  F({ x: tc(5), y: 4 * TS + 28, box: [90, 70], boxY: -30, label: 'Cama', act: () => bedAct(), r: 46, draw: (g, t) => drawBed(g, tc(5), 1 * TS + 6, t) });
  F({ x: tc(2), y: tc(2) + 10, box: [24, 14], draw: g => drawNightstand(g, tc(2), tc(2) + 10) });
  F({ x: tc(8), y: tc(2) + 10, box: [24, 14], draw: g => drawNightstand(g, tc(8), tc(2) + 10) });
  F({ x: tc(8), y: tc(6) + 8, box: [44, 14], label: 'Guarda-roupa', act: () => openCustom('closet'), r: 34, draw: g => drawWardrobe(g, tc(8), tc(6) + 8) });
  F({ x: tc(2), y: tc(6) + 6, box: [14, 8], cond: () => W.deco.plantas, draw: (g, t) => drawPotPlant(g, tc(2), tc(6) + 6, t) });
  // BANHEIRO
  F({ x: tc(13), y: tc(2) + 12, box: [80, 28], label: 'Banheira', act: () => hobby('banho', 'Banho de espuma relaxante', 6), r: 36, draw: g => drawTub(g, tc(13), tc(2) + 12) });
  F({ x: tc(15), y: tc(5) + 8, box: [20, 10], label: 'Espelho', act: () => openCustom('mirror'), r: 28, draw: g => drawSink(g, tc(15), tc(5) + 8) });
  F({ x: tc(11), y: tc(6) + 6, box: [18, 12], draw: g => drawToilet(g, tc(11), tc(6) + 6) });
  // ATELIÊ
  F({ x: tc(19), y: tc(4) + 6, box: [24, 10], label: 'Cavalete: pintar um quadro', act: () => openPaint(), r: 30, draw: (g, t) => drawEasel(g, tc(19), tc(4) + 6, t) });
  F({ x: tc(24), y: tc(2) + 8, box: [56, 14], label: 'Computador (programar)', act: () => jobAct('pietro'), r: 32, draw: (g, t) => drawDesk(g, tc(24), tc(2) + 8, t, 'pc') });
  F({ x: tc(24), y: tc(6) + 4, box: [56, 14], label: 'Mesa de advocacia', act: () => jobAct('ana'), r: 32, draw: (g, t) => drawDesk(g, tc(24), tc(6) + 4, t, 'law') });
  F({ x: tc(17) + 4, y: tc(7) + 2, box: [16, 8], draw: g => { for (let i = 0; i < 3; i++) { g.fillStyle = ['#fff', '#ffe4ec', '#e0f2fe'][i]; g.fillRect(tc(17) - 6 + i * 3, tc(7) - 24 + i * 2, 18, 24); g.strokeStyle = '#7a5134'; g.strokeRect(tc(17) - 6 + i * 3, tc(7) - 24 + i * 2, 18, 24); } } });
  F({ x: tc(21), y: 1 * TS - 2, cond: () => W.done.e_relogio && !W.done.e_porta, label: 'Porta misteriosa', act: () => doorAct(), r: 36, noBox: 1, draw: (g, t) => { const x = tc(21), y = 1 * TS; g.fillStyle = '#2a1b4a'; rr(g, x - 14, y - 30, 28, 32, [12, 12, 0, 0]); g.fill(); const gr = g.createRadialGradient(x, y - 14, 2, x, y - 14, 30); gr.addColorStop(0, 'rgba(180,140,255,' + (.5 + Math.sin(t * 3) * .3) + ')'); gr.addColorStop(1, 'rgba(180,140,255,0)'); g.fillStyle = gr; circ(g, x, y - 14, 30); g.fill(); g.fillStyle = '#ffcc33'; circ(g, x + 7, y - 12, 2); g.fill(); } });
  // SALA
  F({ x: tc(8), y: tc(9) + 4, box: [60, 10], label: 'TV e videogame', act: () => tvAct(), r: 40, draw: (g, t) => drawTV(g, tc(8), tc(9) + 4, t) });
  F({ x: tc(8), y: tc(12) + 14, box: [84, 22], label: 'Sofá', act: () => hobby('sofa', 'Cochilar no sofá', 4), r: 40, draw: g => drawSofa(g, tc(8), tc(12) + 14) });
  F({ x: tc(2), y: tc(10) + 4, box: [44, 16], label: 'Estante de livros', act: () => readAct(), r: 32, draw: g => drawBookshelf(g, tc(2), tc(10) + 4) });
  F({ x: tc(11), y: 9 * TS - 6, label: 'Relógio da sala', act: () => clockAct(), r: 30, noBox: 1, draw: (g, t) => drawClock(g, tc(11), 9 * TS - 18, t) });
  F({ x: tc(7), y: tc(15), noBox: 1, cond: () => W.deco.tapete || W.after, draw: g => { g.fillStyle = '#c2417a'; ell(g, tc(7), tc(15) - 6, 54, 22); g.fill(); g.strokeStyle = '#ffcc33'; g.lineWidth = 2; ell(g, tc(7), tc(15) - 6, 46, 17); g.stroke(); }, floor: 1 });
  F({ x: tc(1) + 6, y: tc(16) + 8, box: [30, 14], cond: () => W.deco.aquario, label: 'Aquário', act: () => hobby('aquario', 'Ficar olhando os peixinhos', 3), draw: (g, t) => drawAquarium(g, tc(1) + 8, tc(16) + 8, t) });
  F({ x: tc(12), y: tc(16) + 8, box: [36, 16], cond: () => W.deco.piano, label: 'Piano', act: () => hobby('piano', 'Tocar uma música no piano', 8), draw: g => drawPiano(g, tc(12), tc(16) + 8) });
  F({ x: tc(12), y: tc(11) + 6, box: [24, 14], cond: () => W.deco.vitrola, label: 'Vitrola', act: () => hobby('vitrola', 'Dançar um sertanejo na sala', 6), draw: (g, t) => drawVitrola(g, tc(12), tc(11) + 6, t) });
  F({ x: tc(4), y: tc(9) + 4, box: [36, 10], cond: () => W.deco.trofeus, label: 'Estante de troféus e lembranças', act: () => showSouvenirs(), draw: g => drawTrophies(g, tc(4), tc(9) + 4) });
  F({ x: tc(2), y: tc(14) + 8, box: [24, 12], cond: () => W.deco.arvore, draw: (g, t) => drawXmasTree(g, tc(2), tc(14) + 8, t, 1) });
  F({ x: tc(12), y: tc(14), box: [14, 8], cond: () => W.deco.plantas, draw: (g, t) => drawPotPlant(g, tc(12), tc(14), t) });
  F({ x: tc(7), y: tc(10), noBox: 1, cond: () => W.deco.baloes, draw: (g, t) => { for (let i = 0; i < 7; i++) { const bx = tc(1) + 10 + i * 50, by = 9 * TS - 18 + Math.sin(t * 2 + i) * 3; g.strokeStyle = '#999'; g.lineWidth = .8; g.beginPath(); g.moveTo(bx, by + 10); g.lineTo(bx + 2, by + 26); g.stroke(); g.fillStyle = ['#ff5c8a', '#ffcc33', '#3b82f6', '#8b5cf6', '#7bd65a'][i % 5]; ell(g, bx, by, 7, 9); g.fill(); } } });
  // quadros na parede da sala
  m.frames = [[2, 8], [3, 8], [7, 8], [9, 8], [10, 8], [18, 0], [24, 0]];
  // COZINHA
  F({ x: tc(16), y: tc(9) + 6, box: [26, 14], label: 'Geladeira', act: () => openInventory(), r: 30, draw: g => drawFridge(g, tc(16), tc(9) + 6) });
  F({ x: tc(18) + 16, y: tc(9) + 6, box: [60, 14], label: 'Fogão', act: () => openCook(), r: 36, draw: (g, t) => drawStove(g, tc(18) + 16, tc(9) + 6, t) });
  F({ x: tc(22) + 16, y: tc(9) + 6, box: [94, 14], draw: g => drawCounter(g, tc(22) + 16, tc(9) + 6) });
  F({ x: tc(21) + 16, y: tc(14) + 10, box: [90, 30], boxY: -6, label: 'Mesa de jantar', act: () => tableAct(), r: 44, draw: g => drawTable(g, tc(21) + 16, tc(14) + 10) });
  F({ x: tc(26), y: tc(16) + 6, box: [14, 8], cond: () => W.deco.plantas, draw: (g, t) => drawPotPlant(g, tc(26), tc(16) + 6, t) });
  m.exits.push({ x: 6, y: 18, to: 'farm', tx: 22, ty: 10, dir: 0 });
  m.lights.push([tc(5), tc(4)], [tc(13), tc(4)], [tc(21), tc(4)], [tc(7), tc(13)], [tc(20), tc(13)]);
  m.spawn = { x: tc(6), y: tc(17) };
  return m;
}
// ---------- móveis ----------
function drawBed(g, x, y, t) {
  const big = W && W.deco.camaking, w = big ? 100 : 86;
  g.fillStyle = '#7a4a2a'; rr(g, x - w / 2 - 4, y - 6, w + 8, 18, 6); g.fill();
  g.fillStyle = '#fff'; rr(g, x - w / 2, y + 4, w, 84, 6); g.fill();
  g.fillStyle = '#ffffff'; rr(g, x - w / 2 + 6, y + 8, w / 2 - 10, 16, 6); g.fill(); rr(g, x + 4, y + 8, w / 2 - 10, 16, 6); g.fill();
  g.fillStyle = big ? '#8b5cf6' : '#ff9ecf'; rr(g, x - w / 2, y + 32, w, 56, 6); g.fill();
  patternFill(g, 'bolinhas', 'rgba(255,255,255,.5)', x - w / 2, y + 32, w, 56);
  g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x - w / 2, y + 32, w, 4);
  heart(g, x, y - 10 + Math.sin(t * 2), 8, '#ff5c8a');
}
function drawNightstand(g, x, y) { g.fillStyle = '#9c6b43'; rr(g, x - 11, y - 20, 22, 20, 3); g.fill(); g.fillStyle = '#7a5134'; g.fillRect(x - 9, y - 12, 18, 1.5); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(x - 6, y - 28); g.lineTo(x + 6, y - 28); g.lineTo(x + 4, y - 36); g.lineTo(x - 4, y - 36); g.fill(); g.fillStyle = '#555'; g.fillRect(x - 1, y - 28, 2, 8); }
function drawWardrobe(g, x, y) { g.fillStyle = '#b07a4a'; rr(g, x - 22, y - 56, 44, 56, 4); g.fill(); g.fillStyle = '#9c6b43'; g.fillRect(x - 1, y - 54, 2, 52); g.fillStyle = '#ffcc33'; circ(g, x - 5, y - 28, 2); g.fill(); circ(g, x + 5, y - 28, 2); g.fill(); g.fillStyle = '#ff9ecf'; g.fillRect(x - 18, y - 62, 10, 6); g.fillStyle = '#3b82f6'; g.fillRect(x - 6, y - 64, 10, 8); }
function drawTub(g, x, y) { g.fillStyle = '#fff'; rr(g, x - 40, y - 28, 80, 30, 14); g.fill(); g.fillStyle = '#9ed8f5'; rr(g, x - 34, y - 24, 68, 20, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) { circ(g, x - 28 + i * 7, y - 22 + (i % 3) * 3, 4); g.fill(); } g.fillStyle = '#ffcc33'; circ(g, x + 20, y - 18, 3); g.fill(); }
function drawSink(g, x, y) { g.fillStyle = '#9ed8f5'; rr(g, x - 9, y - 50, 18, 22, 4); g.fill(); g.strokeStyle = '#ccc'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; rr(g, x - 11, y - 22, 22, 14, 5); g.fill(); g.fillStyle = '#e5e7eb'; g.fillRect(x - 3, y - 10, 6, 10); }
function drawToilet(g, x, y) { g.fillStyle = '#fff'; rr(g, x - 8, y - 24, 16, 10, 3); g.fill(); ell(g, x, y - 8, 9, 8); g.fill(); g.fillStyle = '#ddd'; ell(g, x, y - 9, 6, 5); g.fill(); }
function drawEasel(g, x, y, t) {
  g.strokeStyle = '#7a5134'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x, y - 46); g.lineTo(x + 12, y); g.moveTo(x, y - 46); g.lineTo(x, y); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(x - 15, y - 42, 30, 22); const p = PAINTINGS[0]; if (p) drawPaintingImg(g, p, x - 14, y - 41, 28, 20); else { g.fillStyle = '#ff9ecf'; circ(g, x - 4, y - 32, 5); g.fill(); g.fillStyle = '#ffcc33'; circ(g, x + 6, y - 30, 4); g.fill(); }
  g.fillStyle = '#9c6b43'; g.fillRect(x - 17, y - 20, 34, 3);
}
function drawDesk(g, x, y, t, kind) {
  g.fillStyle = '#9c6b43'; rr(g, x - 28, y - 22, 56, 10, 3); g.fill(); g.fillRect(x - 26, y - 12, 4, 12); g.fillRect(x + 22, y - 12, 4, 12);
  if (kind === 'pc') { g.fillStyle = '#222'; rr(g, x - 14, y - 46, 28, 20, 3); g.fill(); g.fillStyle = '#0d1117'; g.fillRect(x - 12, y - 44, 24, 16); g.fillStyle = '#7bd65a'; for (let i = 0; i < 4; i++) g.fillRect(x - 10 + ((i * 3) % 5), y - 42 + i * 3.5, 6 + ((t * 3 + i) % 8), 1.5); g.fillStyle = '#555'; g.fillRect(x - 2, y - 26, 4, 4); g.fillStyle = '#ddd'; g.fillRect(x - 10, y - 20, 20, 3); }
  else { for (let i = 0; i < 5; i++) { g.fillStyle = ['#1e3a8a', '#7f1d1d', '#065f46', '#1e3a8a', '#78350f'][i]; g.fillRect(x - 24 + i * 6, y - 38, 5, 16); } g.fillStyle = '#fff'; g.fillRect(x + 4, y - 26, 16, 4); g.fillStyle = '#ffcc33'; g.fillRect(x + 8, y - 36, 2, 12); g.fillRect(x + 3, y - 36, 12, 2); g.fillStyle = '#ffcc33'; circ(g, x + 3, y - 31, 3); g.fill(); circ(g, x + 15, y - 31, 3); g.fill(); }
}
function drawTV(g, x, y, t) {
  const big = W && W.deco.tvg; const w = big ? 70 : 50;
  g.fillStyle = '#7a5134'; rr(g, x - 34, y - 14, 68, 14, 3); g.fill();
  g.fillStyle = '#111'; rr(g, x - w / 2, y - 14 - (big ? 44 : 34), w, big ? 40 : 30, 3); g.fill();
  const gr = g.createLinearGradient(0, y - 60, 0, y - 18); gr.addColorStop(0, '#3b82f6'); gr.addColorStop(1, '#8b5cf6'); g.fillStyle = gr; g.fillRect(x - w / 2 + 3, y - 11 - (big ? 44 : 34), w - 6, (big ? 40 : 30) - 6);
  g.fillStyle = '#e10600'; g.fillRect(x - 10 + Math.sin(t * 2) * 12, y - 30, 8, 3);
  g.fillStyle = '#333'; rr(g, x + 14, y - 10, 12, 6, 2); g.fill();
}
function drawSofa(g, x, y) { const c = W && (W.deco.sofa2 || W.after) ? '#8b5cf6' : '#3b82f6'; g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x, y + 2, 44, 6); g.fill(); g.fillStyle = shade(c, -.2); rr(g, x - 44, y - 34, 88, 22, 10); g.fill(); g.fillStyle = c; rr(g, x - 40, y - 18, 80, 16, 6); g.fill(); rr(g, x - 48, y - 26, 12, 26, 6); g.fill(); rr(g, x + 36, y - 26, 12, 26, 6); g.fill(); g.fillStyle = '#ffcc33'; rr(g, x - 30, y - 30, 14, 12, 4); g.fill(); g.fillStyle = '#ff9ecf'; rr(g, x + 16, y - 30, 14, 12, 4); g.fill(); }
function drawBookshelf(g, x, y) { g.fillStyle = '#7a5134'; rr(g, x - 22, y - 50, 44, 50, 3); g.fill(); for (let r = 0; r < 3; r++) { g.fillStyle = '#5d3c24'; g.fillRect(x - 20, y - 48 + r * 16, 40, 14); for (let i = 0; i < 7; i++) { g.fillStyle = ['#e53935', '#3b82f6', '#ffcc33', '#7bd65a', '#8b5cf6', '#ff9ecf', '#fff'][(i + r * 2) % 7]; g.fillRect(x - 19 + i * 5.5, y - 46 + r * 16 + (i % 3), 4.5, 12 - (i % 3)); } } }
function drawClock(g, x, y, t) { g.fillStyle = '#7a5134'; circ(g, x, y, 11); g.fill(); g.fillStyle = '#fff8e1'; circ(g, x, y, 9); g.fill(); const rev = W && W.done.e_gato && !W.done.e_porta; const a = rev ? -t * 2 : (gameClock().hour / 12) * Math.PI * 2; g.strokeStyle = '#222'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 5, y - Math.cos(a) * 5); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a * 12) * 7, y - Math.cos(a * 12) * 7); g.stroke(); if (rev) { g.fillStyle = '#8b5cf6'; g.font = '700 7px Fredoka'; g.textAlign = 'center'; g.fillText('acorda', x, y + 20); } }
function drawAquarium(g, x, y, t) { g.fillStyle = '#333'; g.fillRect(x - 15, y - 8, 30, 8); g.fillStyle = 'rgba(120,200,255,.75)'; g.fillRect(x - 15, y - 30, 30, 22); g.strokeStyle = '#ddd'; g.strokeRect(x - 15, y - 30, 30, 22); for (let i = 0; i < 3; i++) { g.fillStyle = ['#ff8a00', '#ff4d4d', '#ffd84d'][i]; ell(g, x + Math.sin(t + i * 2) * 10, y - 24 + i * 6, 3, 1.8); g.fill(); } }
function drawPiano(g, x, y) { g.fillStyle = '#111'; rr(g, x - 18, y - 34, 36, 34, 3); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 16, y - 16, 32, 6); g.fillStyle = '#111'; for (let i = 0; i < 7; i++) g.fillRect(x - 14 + i * 4.5, y - 16, 2, 3.5); }
function drawVitrola(g, x, y, t) { g.fillStyle = '#7a4a2a'; rr(g, x - 12, y - 22, 24, 22, 3); g.fill(); g.fillStyle = '#111'; ell(g, x, y - 24, 10, 4); g.fill(); g.fillStyle = '#e53935'; ell(g, x, y - 24, 3, 1.2); g.fill(); g.fillStyle = '#ffcc33'; g.font = '700 10px Fredoka'; g.fillText('♪', x + 10, y - 32 - (t * 10 % 10)); }
function drawTrophies(g, x, y) { g.fillStyle = '#7a5134'; rr(g, x - 18, y - 40, 36, 40, 3); g.fill(); g.fillStyle = '#ffcc33'; for (let i = 0; i < 3; i++) { g.fillRect(x - 13 + i * 11, y - 36, 6, 7); g.fillRect(x - 11 + i * 11, y - 29, 2, 5); } const n = Object.keys(W.souv || {}).length; for (let i = 0; i < Math.min(6, n); i++) { g.fillStyle = ['#ff9ecf', '#4dd2ff', '#7bd65a', '#fff', '#e10600', '#8b5cf6'][i]; circ(g, x - 13 + (i % 3) * 13, y - 14 + Math.floor(i / 3) * 6, 3); g.fill(); } }
function drawPotPlant(g, x, y, t) { g.fillStyle = '#c2643a'; g.beginPath(); g.moveTo(x - 7, y - 12); g.lineTo(x + 7, y - 12); g.lineTo(x + 5, y); g.lineTo(x - 5, y); g.fill(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#3f9b4b' : '#56b45a'; g.beginPath(); g.ellipse(x + Math.cos(i * 1.05) * 6, y - 18 + Math.sin(i * 1.05) * 4 + Math.sin(t + i) * .5, 6, 2.5, i * 1.05, 0, 7); g.fill(); } }
function drawFridge(g, x, y) { g.fillStyle = '#e5e7eb'; rr(g, x - 13, y - 56, 26, 56, 5); g.fill(); g.fillStyle = '#cbd5e1'; g.fillRect(x - 13, y - 36, 26, 2); g.fillStyle = '#94a3b8'; g.fillRect(x + 7, y - 50, 2, 10); g.fillRect(x + 7, y - 30, 2, 14); g.fillStyle = '#ff5c8a'; heart(g, x - 4, y - 50, 7, '#ff5c8a'); g.fillStyle = '#ffcc33'; g.fillRect(x - 8, y - 28, 8, 8); }
function drawStove(g, x, y, t) {
  g.fillStyle = '#d1d5db'; rr(g, x - 30, y - 30, 60, 30, 3); g.fill(); g.fillStyle = '#374151'; g.fillRect(x - 28, y - 30, 56, 10);
  for (let k = 0; k < 2; k++) { const s = W && W.stove['s' + k]; const bx = x - 14 + k * 28; g.fillStyle = '#111'; circ(g, bx, y - 25, 6); g.fill(); if (s && s.r) { const done = now() - s.t >= RECIPES[s.r].t * 1000; g.fillStyle = '#6b7280'; rr(g, bx - 9, y - 38, 18, 12, 3); g.fill(); if (!done) for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(230,230,230,${.4 - i * .1})`; circ(g, bx + Math.sin(t * 3 + i) * 3, y - 44 - i * 7 - (t * 12 % 7), 3 + i); g.fill(); } else star(g, bx, y - 46 + Math.sin(t * 4) * 2, 4, '#ffcc33'); } }
  g.fillStyle = '#9ca3af'; g.fillRect(x - 24, y - 16, 48, 12); g.fillStyle = '#111'; g.fillRect(x - 20, y - 14, 40, 8);
}
function drawCounter(g, x, y) { g.fillStyle = '#9c6b43'; g.fillRect(x - 47, y - 22, 94, 22); g.fillStyle = '#f3f4f6'; g.fillRect(x - 47, y - 26, 94, 6); g.fillStyle = '#e83a5a'; circ(g, x - 30, y - 30, 4); g.fill(); g.fillStyle = '#ffcc33'; circ(g, x - 22, y - 29, 3.5); g.fill(); g.fillStyle = '#9ed8f5'; rr(g, x + 20, y - 28, 22, 8, 3); g.fill(); }
function drawTable(g, x, y) { g.fillStyle = 'rgba(0,0,0,.15)'; ell(g, x, y + 2, 46, 8); g.fill(); g.fillStyle = '#b07a4a'; for (const k of [-38, 38]) { rr(g, x + k - 7, y - 28, 14, 16, 3); g.fill(); } g.fillStyle = '#c99a63'; rr(g, x - 30, y - 30, 60, 26, 5); g.fill(); g.fillStyle = '#fff'; rr(g, x - 26, y - 27, 52, 20, 4); g.fill(); g.fillStyle = '#ff9ecf'; circ(g, x, y - 18, 4); g.fill(); g.fillStyle = '#7bd65a'; circ(g, x - 4, y - 22, 2.2); g.fill(); }

function drawPlot(g, i, x, y, t) {
  const p = W.plots['p' + i]; const locked = i >= plotsUnlocked();
  if (locked) { g.fillStyle = 'rgba(110,170,70,.92)'; g.fillRect(x - 16, y - 16, 32, 32); g.fillStyle = 'rgba(60,110,40,.5)'; for (let k = 0; k < 4; k++) { g.fillRect(x - 12 + k * 7, y - 4 + (k % 2) * 6, 1.5, 4); } if (plotLevel(i) === level() + 1) { g.fillStyle = 'rgba(30,60,20,.65)'; g.font = '700 8px Fredoka'; g.textAlign = 'center'; g.fillText('nível ' + plotLevel(i), x, y + 3); } return; }
  g.fillStyle = 'rgba(70,40,20,.35)'; rr(g, x - 14, y - 12, 28, 24, 4); g.fill();
  g.strokeStyle = 'rgba(40,20,5,.35)'; g.lineWidth = 1; for (const k of [-6, 0, 6]) { g.beginPath(); g.moveTo(x - 12, y + k); g.lineTo(x + 12, y + k); g.stroke(); }
  if (p && p.c) { const C = CROPS[p.c]; const prog = Math.min(1, (now() - p.t) / (C.t * 1000)); if (p.w) { g.fillStyle = 'rgba(40,20,5,.25)'; rr(g, x - 14, y - 12, 28, 24, 4); g.fill(); } drawCrop(g, x, y + 8, p.c, prog, t); }
}
function plotsUnlocked() { if (!W) return 12; if (W.after) return 54; return Math.min(54, 12 + (level() - 1) * 4); }
function plotLevel(i) { return Math.ceil((i - 12 + 1) / 4) + 1; }
