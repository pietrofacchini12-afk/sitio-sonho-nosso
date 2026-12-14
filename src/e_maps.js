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
  const w = winterArt(); const v = Math.floor(hash(seed, 3) * 3);
  let n;
  if (kind === 1) n = (w ? 'w_' : 't_') + ['pine1', 'pine2', 'pine3'][v];
  else if (kind === 2) n = w ? 'w_oak1' : 'ipeY_' + ['oak1', 'oak2', 'bushTree'][v];
  else if (kind === 3) n = w ? 'w_oak2' : 'ipeP_' + ['oak1', 'oak2', 'bushTree'][v];
  else n = (w ? 'w_' : 't_') + ['oak1', 'oak2', 'bushTree', 'dark1', 'dark2'][Math.floor(hash(seed, 5) * 5)];
  softShadow(g, x + 3, y - 2, 26, 9, .2);
  spr(g, n, x, y + 2, .5, 1, .9);
}
function drawBush(g, x, y, t, c = '#4caf50', fl) {
  const h = hash(Math.round(x), Math.round(y));
  softShadow(g, x, y - 1, 13, 4, .18);
  if (fl) { const i = { '#ff6b6b': 2, '#ffcc33': 5, '#ff9ecf': 1, '#fff': 0, '#8b5cf6': 3 }[fl] ?? Math.floor(h * 9); spr(g, 'flowers' + i, x, y + 2); }
  else spr(g, (winterArt() ? 'wbush' : 'bush') + Math.floor(h * 2), x, y + 2);
}
function drawLamp(g, x, y, t) { softShadow(g, x, y, 8, 3, .2); spr(g, 'streetlamp', x, y + 1, .5, 1, .85); }
function drawFence(g, x, y, horiz) { if (horiz) spr(g, 'fenceH', x, y + 4); else spr(g, 'fenceV0', x, y + 2); }
function drawSign(g, x, y, txt) {
  spr(g, 'sign1', x, y + 2, .5, 1, 1.2);
  g.font = '600 8px Fredoka'; g.textAlign = 'center'; g.fillStyle = 'rgba(40,24,10,.92)'; g.fillText(txt, x, y - 24);
}
function drawBench(g, x, y) {
  softShadow(g, x, y + 1, 20, 4, .2);
  g.fillStyle = '#4a2f1d'; g.fillRect(x - 17, y - 10, 3, 10); g.fillRect(x + 14, y - 10, 3, 10);
  for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#8a5a35' : '#a06a3f'; g.fillRect(x - 19, y - 24 + i * 5, 38, 4); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 19, y - 21 + i * 5, 38, 1); }
  g.fillStyle = '#b07a4a'; g.fillRect(x - 19, y - 12, 38, 4); g.fillStyle = '#5d3c24'; g.fillRect(x - 19, y - 8, 38, 1);
}
function xmasLights(g, x0, x1, y, t, sag = 4) {
  const n = Math.max(4, Math.round((x1 - x0) / 12));
  g.strokeStyle = 'rgba(30,40,30,.8)'; g.lineWidth = 1; g.beginPath();
  for (let i = 0; i <= n; i++) { const lx = x0 + (x1 - x0) * i / n, ly = y + Math.sin(i / n * Math.PI * 2 * Math.max(1, n / 6)) * 0 + Math.abs(Math.sin(i * Math.PI / 3)) * sag; i ? g.lineTo(lx, ly) : g.moveTo(lx, ly); }
  g.stroke();
  for (let i = 0; i <= n; i++) { const lx = x0 + (x1 - x0) * i / n, ly = y + Math.abs(Math.sin(i * Math.PI / 3)) * sag + 2; const on = (Math.floor(t * 3) + i) % 3; const c = ['#ff4d4d', '#ffd84d', '#4dd2ff', '#7bd65a'][(i + on) % 4]; g.fillStyle = c; g.fillRect(Math.round(lx) - 1, Math.round(ly), 3, 3); if (on === 0) { g.fillStyle = c + '55'; g.fillRect(Math.round(lx) - 3, Math.round(ly) - 2, 7, 7); } }
}
function plaque(g, x, y, txt, size = 10) {
  g.font = '700 ' + size + 'px Fredoka'; g.textAlign = 'center'; const w = g.measureText(txt).width + 14, h = size + 8;
  g.fillStyle = '#4a2f1d'; g.fillRect(Math.round(x - w / 2) - 1, Math.round(y - h / 2) - 1, w + 2, h + 2);
  g.fillStyle = '#a0683c'; g.fillRect(Math.round(x - w / 2), Math.round(y - h / 2), w, h);
  g.fillStyle = '#c08550'; g.fillRect(Math.round(x - w / 2), Math.round(y - h / 2), w, 2);
  g.fillStyle = '#fff3d6'; g.fillText(txt, x, y + size * .36);
}
const FARMHOUSE_DOOR = 55; // px do canto esquerdo do sprite até o centro da porta
function drawFarmHouse(g, x0, y0, t) {
  const after = W && W.after, n = after ? 'farmhouse2' : 'farmhouse';
  const left = 22 * TS + 16 - FARMHOUSE_DOOR, base = 9 * TS + 12;
  spr(g, n, left, base, 0, 1);
  const w = sprW(n);
  if (W && (W.deco.arvore || gameClock().m === 11)) spr(g, 'wreath', left + FARMHOUSE_DOOR, base - 86, .5, .5);
  if (W && (W.deco.luzes || after || gameClock().m === 11)) xmasLights(g, left + 4, left + w - 4, base - 118, t, 5);
  plaque(g, left + w / 2 + 40, base + 22, 'Sítio Sonho Nosso', 9);
  if (isNight()) { g.fillStyle = 'rgba(255,214,120,.55)'; for (const [wx, wy] of [[95, 112], [150, 70]]) g.fillRect(left + wx, base - 201 + wy, 18, 16); }
}
const SHOP_SPR = { mercado: 'shop_b0', boutique: 'shop_c1', salao: 'shop_b1', decor: 'shop_c2', pet: 'shop_b2', lanche: 'shop_c0', sushi: 'shop_c2', cinema: 'shop_b1', galeria: 'shop_c0', flores: 'shop_b2' };
function drawShop(g, x0, y0, w, h, wall, roof, name, t, awning, id) {
  const n = SHOP_SPR[id] && OBJ_IDX[SHOP_SPR[id]] ? SHOP_SPR[id] : 'shop_b0';
  const cx = x0 + w / 2, base = y0 + h;
  softShadow(g, cx, base - 3, sprW(n) / 2 - 4, 6, .14);
  spr(g, n, cx, base, .5, 1);
  plaque(g, cx, base - sprH(n) * .52, name, 9);
  if (gameClock().m === 11) xmasLights(g, cx - sprW(n) / 2 + 6, cx + sprW(n) / 2 - 6, base - sprH(n) * .62, t, 3);
  if (isNight()) { g.fillStyle = 'rgba(255,214,120,.35)'; g.fillRect(cx - 50, base - 60, 26, 26); }
}
function drawChurch(g, x0, y0, t) {
  const cx = x0 + 5 * TS, base = y0 + 9 * TS;
  softShadow(g, cx, base - 4, 120, 12, .22);
  spr(g, 'church', cx, base, .5, 1);
  if (gameClock().m === 11) { xmasLights(g, cx - 100, cx + 100, base - 150, t, 4); spr(g, 'wreath', cx + 6, base - 115, .5, .5); }
}
function drawXmasTree(g, x, y, t, s = 1) {
  softShadow(g, x, y, 18 * s, 5 * s, .22);
  spr(g, 'xmasTree', x, y + 2, .5, 1, .62 * s);
  for (let i = 0; i < 6; i++) { const on = (Math.floor(t * 2) + i) % 3 === 0; if (!on) continue; g.fillStyle = 'rgba(255,240,170,.85)'; g.fillRect(Math.round(x - 14 * s + hash(i, 2) * 28 * s), Math.round(y - 12 * s - hash(i, 7) * 50 * s), 2, 2); }
}
function drawBed(g, x, y, t) {
  const big = W && W.deco.camaking, s = big ? 1.35 : 1.2;
  softShadow(g, x, y + 112 * s * .85, 40 * s, 8, .18);
  spr(g, 'bed', x, y, .5, 0, s); spr(g, big ? 'blanket2' : 'blanket', x, y + 44 * s, .5, 0, s * .97);
  heart(g, x, y - 12 + Math.sin(t * 2), 8, '#ff5c8a');
}
function drawNightstand(g, x, y) { spr(g, 'endtable', x, y + 2, .5, 1, 1.1); spr(g, 'lampTable', x, y - 20, .5, 1, .55); }
function drawWardrobe(g, x, y) { spr(g, 'wardrobe', x, y + 2, .5, 1, .78); }
function drawSink(g, x, y) { spr(g, 'vanity', x, y + 4, .5, 1, .8); }
function drawDesk(g, x, y, t, kind) {
  spr(g, 'desk', x, y + 2, .5, 1, 1);
  if (kind === 'pc') { spr(g, 'laptop', x - 6, y - 24, .5, 1, 1); g.fillStyle = 'rgba(123,214,90,.9)'; for (let i = 0; i < 3; i++) g.fillRect(x - 12 + (i * 3) % 5, y - 41 + i * 3, 4 + ((t * 3 + i) % 6), 1); }
  else { for (let i = 0; i < 5; i++) { g.fillStyle = ['#1e3a8a', '#7f1d1d', '#065f46', '#1e3a8a', '#78350f'][i]; g.fillRect(x - 22 + i * 5, y - 40, 4, 14); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 22 + i * 5, y - 38, 4, 1); } spr(g, 'bouquet', x + 14, y - 24, .5, 1); }
}
function drawTV(g, x, y, t) {
  const big = W && W.deco.tvg, s = big ? 1 : .8;
  spr(g, 'shelf', x, y + 2, .5, 1, .8);
  spr(g, 'tv', x, y - 14, .5, 1, s);
  const w = 84 * s - 8, h = 52 * s - 10; const gr = g.createLinearGradient(0, y - 14 - h, 0, y - 18); gr.addColorStop(0, 'rgba(59,130,246,.75)'); gr.addColorStop(1, 'rgba(139,92,246,.75)'); g.fillStyle = gr; g.fillRect(x - w / 2, y - 18 - h, w, h - 2);
  g.fillStyle = '#e10600'; g.fillRect(x - 6 + Math.sin(t * 2) * 14, y - 30, 7, 3);
}
function drawSofa(g, x, y) { const n = W && (W.deco.sofa2 || W.after) ? 'sofaBack2' : 'sofaBack'; softShadow(g, x, y, 46, 6, .16); spr(g, n, x, y + 2, .5, 1, 1); }
function drawBookshelf(g, x, y) { spr(g, 'bookcase', x - 8, y + 2, .5, 1, .62); spr(g, 'bookcase', x + 10, y + 2, .5, 1, .62); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { g.fillStyle = ['#e53935', '#3b82f6', '#ffcc33', '#7bd65a', '#8b5cf6', '#ff9ecf'][(i + r * 2) % 6]; g.fillRect(x - 16 + i * 5 + (i > 2 ? 4 : 0), y - 52 + r * 16, 3, 10); } }
function drawClock(g, x, y, t) { spr(g, 'clock', x, y + 30, .5, 1, .6); const rev = W && W.done.e_gato && !W.done.e_porta; const a = rev ? -t * 2 : (gameClock().hour / 12) * Math.PI * 2; g.strokeStyle = '#222'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + Math.sin(a) * 3, y - 6 - Math.cos(a) * 3); g.stroke(); }
function drawPotPlant(g, x, y, t) { spr(g, 'plantPot', x, y + 2, .5, 1, .55); }
function drawFridge(g, x, y) { spr(g, 'fridge', x, y + 2, .5, 1, .9); heart(g, x - 4, y - 46, 6, '#ff5c8a'); }
function drawCounter(g, x, y) { spr(g, 'counter', x, y + 2, .5, 1, .66); spr(g, 'bouquet', x - 26, y - 22, .5, 1); }
function drawTable(g, x, y) { softShadow(g, x, y, 44, 8, .15); spr(g, 'chair', x - 40, y - 4, .5, 1, .9); spr(g, 'chair', x + 40, y - 4, .5, 1, .9, true); spr(g, 'tableRound', x, y - 2, .5, 1, 1.15); spr(g, 'bouquet', x, y - 22, .5, 1); }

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
// ======================= FAZENDA =======================
// ---------- objetos em pixel art desenhados à mão ----------
function pxRect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
function drawDoghouse(g, x, y, t) {
  x = Math.round(x); y = Math.round(y); softShadow(g, x, y, 20, 5, .22);
  const L = x - 15, T = y - 20;
  pxRect(g, L - 1, T - 1, 32, 22, '#3b2414');
  pxRect(g, L, T, 30, 20, '#c98a4b');
  for (let r = 3; r < 20; r += 4) pxRect(g, L, T + r, 30, 1, '#9a6534');
  pxRect(g, L, T, 30, 1, '#e0a865'); pxRect(g, L, T + 19, 30, 1, '#7a4a24');
  // porta em arco
  const dx = x - 6; pxRect(g, dx - 1, y - 14, 14, 14, '#3b2414');
  for (let r = 0; r < 4; r++) { const w = [6, 10, 12, 12][r]; pxRect(g, x - w / 2, y - 17 + r, w, 1, '#3b2414'); }
  pxRect(g, dx, y - 13, 12, 13, '#21140b'); for (let r = 0; r < 3; r++) { const w = [4, 8, 10][r]; pxRect(g, x - w / 2, y - 16 + r, w, 1, '#21140b'); }
  // telhado escalonado
  for (let r = 0; r < 14; r++) {
    const half = 4 + r * 1.5 | 0, yy = T - 14 + r;
    pxRect(g, x - half - 1, yy, half * 2 + 2, 1, '#4a1712');
    pxRect(g, x - half, yy, half * 2, 1, r % 3 === 2 ? '#8a2f28' : '#b5453a');
    pxRect(g, x - half, yy, 2, 1, '#d9665a');
  }
  pxRect(g, x - 26, T, 52, 2, '#4a1712'); pxRect(g, x - 25, T, 50, 1, '#8a2f28');
  // plaquinha
  pxRect(g, x - 8, T + 2, 16, 6, '#3b2414'); pxRect(g, x - 7, T + 3, 14, 4, '#f2e2b8');
  g.fillStyle = '#7a4a24'; for (let i = 0; i < 5; i++) g.fillRect(x - 5 + i * 2 + (i > 1 ? 1 : 0), T + 4 + (i % 2), 1, 1);
  // tigela
  pxRect(g, x + 9, y - 3, 8, 3, '#2563eb'); pxRect(g, x + 10, y - 4, 6, 1, '#b5814f');
}
function drawMailbox(g, x, y, t, has) {
  x = Math.round(x); y = Math.round(y); softShadow(g, x, y, 7, 2.5, .2);
  pxRect(g, x - 2, y - 16, 4, 16, '#3b2414'); pxRect(g, x - 1, y - 16, 2, 16, '#8a5a35');
  pxRect(g, x - 9, y - 27, 18, 12, '#1e2a4a');
  for (let r = 0; r < 3; r++) { const w = [12, 16, 16][r]; pxRect(g, x - w / 2, y - 29 + r, w, 1, '#1e2a4a'); }
  pxRect(g, x - 8, y - 26, 16, 10, '#3b82f6'); pxRect(g, x - 6, y - 28, 12, 2, '#3b82f6'); pxRect(g, x - 6, y - 28, 12, 1, '#7fb2ff'); pxRect(g, x - 8, y - 26, 2, 10, '#7fb2ff');
  pxRect(g, x - 8, y - 18, 16, 2, '#2459b8'); pxRect(g, x - 3, y - 22, 6, 2, '#1e2a4a');
  if (has) { pxRect(g, x + 8, y - 36, 2, 12, '#3b2414'); pxRect(g, x + 10, y - 36, 6, 4, '#ef4444'); pxRect(g, x + 10, y - 36, 6, 1, '#fca5a5'); heart(g, x, y - 46 + Math.sin(t * 4) * 2, 9, '#ff5c8a'); }
  else { pxRect(g, x + 8, y - 24, 2, 6, '#3b2414'); pxRect(g, x + 8, y - 24, 6, 3, '#9ca3af'); }
}
function drawSellBox(g, x, y, t) {
  softShadow(g, x, y, 18, 4, .22); spr(g, 'crateIso', x, y + 2, .5, 1, 1.15);
  spr(g, 'item_tomate', x - 5, y - 30, .5, 1, .8); spr(g, 'item_milho', x + 6, y - 31, .5, 1, .8);
  plaque(g, x, y - 42, 'VENDAS', 7);
}
function drawGrill(g, x, y, t) {
  x = Math.round(x); y = Math.round(y); softShadow(g, x, y, 20, 4, .22);
  pxRect(g, x - 17, y - 27, 34, 27, '#5a2416');
  for (let r = 0; r < 26; r += 4) for (let c = 0; c < 32; c += 8) pxRect(g, x - 16 + c + (r / 4 % 2 ? 4 : 0) - (c + (r / 4 % 2 ? 4 : 0) >= 32 ? 32 : 0), y - 26 + r, 7, 3, r < 4 ? '#c8644a' : '#b5532f');
  pxRect(g, x - 13, y - 22, 26, 7, '#1a1a1a'); for (let i = 0; i < 6; i++) pxRect(g, x - 12 + i * 4, y - 21, 2, 5, '#3a3a3a');
  const glow = .5 + Math.sin(t * 6) * .2; g.fillStyle = `rgba(255,120,40,${glow})`; g.fillRect(x - 11, y - 18, 22, 2);
  pxRect(g, x - 5, y - 47, 10, 20, '#5a2416'); pxRect(g, x - 4, y - 46, 8, 19, '#a64a2e'); pxRect(g, x - 4, y - 46, 8, 2, '#c8644a');
  for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(210,210,210,${.32 - i * .08})`; const k = (t * .8 + i / 3) % 1; g.fillRect(Math.round(x - 3 + Math.sin(t * 2 + i) * 3), Math.round(y - 52 - k * 26), 5 + i * 2, 5 + i * 2); }
}
function drawCoop(g, x0, y0, t) {
  softShadow(g, x0 + 50, y0 + 84, 50, 8, .2);
  spr(g, 'straw', x0 + 50, y0 + 104, .5, 1, .9);
  spr(g, 'shop_c0', x0 + 50, y0 + 86, .5, 1, .5);
  spr(g, 'barrel', x0 + 6, y0 + 88, .5, 1, .8);
  spr(g, 'crateS', x0 + 96, y0 + 88, .5, 1, 1);
  plaque(g, x0 + 50, y0 + 4, 'GALINHEIRO', 7);
  if (animalReady('chick')) { g.fillStyle = '#fff4e0'; ell(g, x0 + 50, y0 - 10 + Math.sin(t * 4) * 2, 5, 7); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 1; g.stroke(); }
  if (W && W.done.t_2 && !W.done.t_3) drawDog(g, x0 + 50, y0 + 100, myDogBreed(), 0, t, false, true);
}
function drawPlazaFountain(g, x, y, t) {
  softShadow(g, x, y - 6, 52, 14, .22);
  spr(g, 'fountain', x, y, .5, 1, 1.6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, k = (t * 1.2 + i * .37) % 1; g.fillStyle = `rgba(210,240,255,${.9 - k * .9})`; g.fillRect(Math.round(x + Math.cos(a) * k * 26), Math.round(y - 128 + k * k * 60 - k * 14), 2, 2); }
}

function buildFarm() {
  const m = mkMap('farm', 46, 34, T.GRASS); m.name = 'Sítio Sonho Nosso';
  // caminhos
  m.rect(4, 10, 44, 11, T.PATH); m.rect(21, 9, 23, 33, T.PATH); m.rect(8, 12, 10, 13, T.PATH);
  // lago
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const d = ((x - 34) / 7.2) ** 2 + ((y - 23.5) / 4.8) ** 2; if (d < 1) m.set(x, y, T.WATER); else if (d < 1.22 && x <= 28 && m.get(x, y) === T.GRASS) m.set(x, y, T.SAND); }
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
  for (const [x, y, k] of [[14, 4, 2], [29, 13, 3], [18, 24, 3], [5, 6, 2]]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, k, x * 7 + y) });
  for (const [x, y, c, f] of [[16, 8, '#4caf50', '#ff6b6b'], [28, 8, '#4caf50', '#ffcc33'], [19, 26, '#5cb85c'], [3, 20, '#4caf50', '#ff9ecf'], [41, 13, '#5cb85c', '#fff']]) addObj(m, { x: tc(x), y: tc(y) + 8, box: [16, 8], draw: (g, t) => drawBush(g, tc(x), tc(y) + 8, t, c, f) });
  // casa
  addObj(m, { x: 22 * TS + 16 - FARMHOUSE_DOOR + 104, y: 9 * TS + 12, box: [200, 130], boxY: -18, draw: (g, t) => drawFarmHouse(g, 17 * TS, 2 * TS, t), smoke: [22 * TS + 16 - FARMHOUSE_DOOR + 186, 9 * TS + 12 - 196] });
  m.exits.push({ x: 22, y: 9, to: 'house', tx: 6, ty: 17, dir: 3 });
  m.lights.push([19 * TS, 7 * TS], [26 * TS, 7 * TS]);
  // caixa de correio
  addObj(m, { x: tc(20) + 4, y: tc(10) + 6, box: [10, 6], label: 'Caixa de correio', act: () => openMailbox(), draw: (g, t) => drawMailbox(g, tc(20) + 4, tc(10) + 6, t, GIFTS.some(x => x.to === ME && !x.opened)) });
  // caixa de vendas
  addObj(m, { x: tc(15), y: tc(13) + 8, box: [24, 12], label: 'Caixa de vendas', act: () => openSell(), draw: (g, t) => drawSellBox(g, tc(15), tc(13) + 8, t) });
  // casinha do cachorro
  addObj(m, { x: tc(15) + 8, y: tc(10) + 4, box: [28, 12], label: 'Casinha dos cachorros', act: () => openDogs(), draw: (g, t) => drawDoghouse(g, tc(15) + 8, tc(10) + 4, t) });
  // cerca da horta + canteiros
  for (let x = 4; x <= 14; x++) { if (x !== 9) { addObj(m, { x: tc(x), y: 13 * TS + 22, box: [32, 6], draw: g => drawFence(g, tc(x), 13 * TS + 22, 1) }); } addObj(m, { x: tc(x), y: 20 * TS + 10, box: [32, 6], draw: g => drawFence(g, tc(x), 20 * TS + 10, 1) }); }
  for (let y = 14; y <= 19; y++) for (const x of [4, 14]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [6, 30], draw: g => drawFence(g, tc(x), tc(y) + 10, 0) });
  for (let i = 0; i < 54; i++) { const px = 5 + i % 9, py = 14 + Math.floor(i / 9); addObj(m, { x: tc(px), y: tc(py) + 10, plot: i, floor: 1, label: 'Canteiro', act: () => plotAct(i), draw: (g, t) => drawPlot(g, i, tc(px), tc(py), t), r: 20 }); addObj(m, { x: tc(px), y: tc(py) + 11, noBox: 1, cond: () => { const p = W.plots['p' + i]; return !!(p && p.c); }, draw: (g, t) => drawPlotCrop(g, i, tc(px), tc(py), t) }); }
  // galinheiro e curral
  for (let x = 30; x <= 41; x++) { addObj(m, { x: tc(x), y: 2 * TS + 24, box: [32, 6], draw: g => drawFence(g, tc(x), 2 * TS + 24, 1) }); if (x !== 35 && x !== 36) addObj(m, { x: tc(x), y: 9 * TS + 24, box: [32, 6], draw: g => drawFence(g, tc(x), 9 * TS + 24, 1) }); }
  for (let y = 3; y <= 9; y++) for (const x of [30, 41]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [6, 30], draw: g => drawFence(g, tc(x), tc(y) + 10, 0) });
  addObj(m, { x: tc(33), y: 6 * TS + 20, box: [100, 34], label: 'Galinheiro', act: () => collectAnimal('chick'), r: 44, draw: (g, t) => drawCoop(g, 31 * TS, 3 * TS, t) });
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
  addObj(m, { x: tc(27), y: tc(14), box: [30, 10], cond: () => W.deco.churrasqueira || W.after, label: 'Churrasqueira', act: () => hobby('churras', 'Fazer um churrasquinho no quintal', 8), draw: (g, t) => drawGrill(g, tc(27), tc(14), t) });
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
    addObj(m, { x: x0 + w / 2, y: y0 + h - 2, box: [w - 8, h * .5], boxY: -h * .25 + 2, draw: (g, t) => drawShop(g, x0, y0, w, h, s.wall, s.roof, s.n, t, s.aw, s.id) });
    addObj(m, { x: x0 + w / 2, y: y0 + h + 10, label: s.n, act: () => openShop(s.id), r: 26, noDraw: 1 });
    m.lights.push([x0 + w / 2, y0 + h - 30]);
    { const sn = SHOP_SPR[s.id] && OBJ_IDX[SHOP_SPR[s.id]] ? SHOP_SPR[s.id] : 'shop_b0'; let k = 0; for (const sd of [-1, 1]) { const fx = x0 + w / 2 + sd * (sprW(sn) / 2 + 6), fy = y0 + h - 4, fc = ['#ff6b6b', '#ffcc33', '#ff9ecf', '#fff', '#8b5cf6'][(s.x + k++) % 5]; addObj(m, { x: fx, y: fy, box: [16, 8], draw: (g, t) => drawBush(g, fx, fy, t, '#4caf50', fc) }); } }
  }
  // fonte
  addObj(m, { x: tc(25), y: tc(19) + 16, box: [84, 30], boxY: -10, label: 'Fonte da praça', act: () => fountainAct(), r: 54, draw: (g, t) => drawPlazaFountain(g, tc(25), tc(19) + 24, t) });
  // árvore de natal da praça
  addObj(m, { x: tc(30), y: tc(17), box: [20, 10], cond: () => gameClock().m === 11 || gameClock().m === 0, draw: (g, t) => drawXmasTree(g, tc(30), tc(17), t, 1.6) });
  // quadra
  addObj(m, { x: tc(8) + 16, y: tc(19) + 4, box: [6, 6], label: 'Quadra (vôlei e futebol)', act: () => courtAct(), r: 60, draw: (g, t) => { const x0 = 3 * TS, y0 = 15 * TS, w = 12 * TS, h = 8 * TS; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x0 + 6, y0 + 6, w - 12, h - 12); g.beginPath(); g.moveTo(x0 + w / 2, y0 + 6); g.lineTo(x0 + w / 2, y0 + h - 6); g.stroke(); circ(g, x0 + w / 2, y0 + h / 2, 24); g.stroke(); g.fillStyle = '#ddd'; g.fillRect(x0 + w / 2 - 1.5, y0 + h / 2 - 50, 3, 100); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(x0 + w / 2 - 6, y0 + h / 2 - 46 + i * 8); g.lineTo(x0 + w / 2 + 6, y0 + h / 2 - 46 + i * 8); g.stroke(); } } });
  // enfeites
  for (const [x, y] of [[20, 15], [30, 15], [20, 23], [30, 23], [5, 13], [45, 13], [15, 24], [35, 24], [24, 6], [27, 30]]) { addObj(m, { x: tc(x), y: tc(y) + 8, box: [6, 4], draw: (g, t) => drawLamp(g, tc(x), tc(y) + 8, t) }); m.lights.push([tc(x), tc(y) - 34]); }
  for (const [x, y] of [[19, 19], [31, 19]]) addObj(m, { x: tc(x), y: tc(y), box: [36, 8], draw: g => drawBench(g, tc(x), tc(y)) });
  for (const [x, y, c, f] of [[22, 15, '#4caf50', '#ff6b6b'], [28, 15, '#4caf50', '#ffcc33'], [22, 23, '#4caf50', '#ff9ecf'], [28, 23, '#4caf50', '#8b5cf6'], [14, 12, '#4caf50'], [36, 12, '#4caf50', '#fff'], [44, 8, '#5cb85c'], [2, 10, '#4caf50', '#ffcc33']]) addObj(m, { x: tc(x), y: tc(y) + 6, box: [16, 8], draw: (g, t) => drawBush(g, tc(x), tc(y) + 6, t, c, f) });
  for (const [x, y, k] of [[46, 7, 2], [36, 19, 3], [16, 19, 0], [2, 33, 0], [47, 33, 1], [21, 32, 2], [29, 32, 0], [20, 4, 0], [29, 4, 3], [12, 3, 2], [39, 22, 0], [38, 4, 0]]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, k, x * 3 + y) });
  m.exits.push({ x: 23, y: 0, w: 5, to: 'farm', tx: 22, ty: 31, dir: 3 });
  m.spawn = { x: tc(25), y: tc(2) };
  return m;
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
  m.wallCol = (x, y) => y <= 8 ? (x < 10 ? [1, 0] : x < 16 ? [8, 0] : [11, 0]) : (x < 14 ? [0, 1] : [12, 0]);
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
  // ---- decoração extra (casa mais aconchegante) ----
  const SP = (n, x, y, sc = .7, o = {}) => F(Object.assign({ x, y, box: o.box || [sprW(n) * sc * .8, 10], draw: g => spr(g, n, x, y + 2, .5, 1, sc) }, o));
  const RUG = (n, x, y, sc) => F({ x, y, floor: 1, noBox: 1, draw: g => spr(g, n, x, y, .5, .5, sc) });
  RUG('rug2', tc(5), tc(5) + 22, .62); RUG('rug', tc(21) + 16, tc(4), .7); RUG('rug', tc(8), tc(10) + 24, .62); RUG('rug2', tc(21) + 16, tc(14) + 2, .78); RUG('rug', tc(13), tc(5) + 10, .32);
  SP('dresser', tc(4), tc(7) + 8, .7, { label: 'Penteadeira (maquiagem)', act: () => hobby('make', ME === 'ana' ? 'Ana Julia fez uma make caprichada. Arrasou!' : 'Pietro tentou passar rímel. Melhor não.', 4), r: 28 });
  SP('lampFloor', tc(1) + 4, tc(4) + 8, .75, { box: [12, 8] });
  SP('plantPot', tc(11), tc(4) + 4, .5, { box: [12, 8] });
  SP('bookcase', tc(26) - 2, tc(4) + 10, .62, { box: [20, 10] });
  SP('lampFloor', tc(17), tc(2) + 4, .75, { box: [12, 8] });
  SP('stool', tc(20) + 4, tc(5) + 2, .7, { box: [12, 6] });
  SP('tableLow', tc(8), tc(11) + 4, .9, { box: [36, 8] });
  F({ x: tc(8), y: tc(11) - 2, noBox: 1, draw: g => spr(g, 'vaseFl', tc(8) - 6, tc(11) + 1, .5, 1, .6) });
  SP('endtable', tc(4) + 6, tc(12) + 12, .8, { box: [14, 8] });
  F({ x: tc(4) + 6, y: tc(12) + 13, noBox: 1, draw: g => spr(g, 'lampTable', tc(4) + 6, tc(12) - 4, .5, 1, .6) });
  SP('plantPot', tc(1) + 6, tc(13) + 4, .55, { box: [12, 8] });
  F({ x: tc(10) + 10, y: tc(16) + 10, box: [30, 10], label: 'Caminha do Paçoca', act: () => { hobby('caminha', 'Vocês arrumam a caminha do Paçoca. Ele já deita e dá três voltinhas.', 3); }, r: 28, draw: (g, t) => { const x = tc(10) + 10, y = tc(16) + 8; softShadow(g, x, y + 2, 18, 5, .2); g.fillStyle = '#b5523b'; g.beginPath(); g.ellipse(x, y, 17, 8, 0, 0, 7); g.fill(); g.fillStyle = '#f2d7b6'; g.beginPath(); g.ellipse(x, y - 1, 12, 5, 0, 0, 7); g.fill(); g.fillStyle = '#7a3b2a'; g.fillRect(x - 9, y + 4, 4, 2); g.font = '700 6px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('PAÇOCA', x, y + 7); } });
  SP('plantPot', tc(15) + 4, tc(16) + 8, .55, { box: [12, 8] });
  SP('barrel', tc(25) + 6, tc(16) + 8, .6, { box: [14, 8] });
  SP('plantPot', tc(26), tc(11) + 4, .55, { box: [12, 8] });
  F({ x: tc(22) + 16, y: 9 * TS - 6, noBox: 1, draw: g => spr(g, 'shelf', tc(22) + 16, 9 * TS + 2, .5, 1, .6) });
  m.exits.push({ x: 6, y: 18, to: 'farm', tx: 22, ty: 10, dir: 0 });
  m.lights.push([tc(5), tc(4)], [tc(13), tc(4)], [tc(21), tc(4)], [tc(7), tc(13)], [tc(20), tc(13)]);
  m.spawn = { x: tc(6), y: tc(17) };
  return m;
}
// ---------- móveis ----------
function drawTub(g, x, y) { g.fillStyle = '#fff'; rr(g, x - 40, y - 28, 80, 30, 14); g.fill(); g.fillStyle = '#9ed8f5'; rr(g, x - 34, y - 24, 68, 20, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) { circ(g, x - 28 + i * 7, y - 22 + (i % 3) * 3, 4); g.fill(); } g.fillStyle = '#ffcc33'; circ(g, x + 20, y - 18, 3); g.fill(); }
function drawToilet(g, x, y) { g.fillStyle = '#fff'; rr(g, x - 8, y - 24, 16, 10, 3); g.fill(); ell(g, x, y - 8, 9, 8); g.fill(); g.fillStyle = '#ddd'; ell(g, x, y - 9, 6, 5); g.fill(); }
function drawEasel(g, x, y, t) {
  g.strokeStyle = '#7a5134'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x, y - 46); g.lineTo(x + 12, y); g.moveTo(x, y - 46); g.lineTo(x, y); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(x - 15, y - 42, 30, 22); const p = PAINTINGS[0]; if (p) drawPaintingImg(g, p, x - 14, y - 41, 28, 20); else { g.fillStyle = '#ff9ecf'; circ(g, x - 4, y - 32, 5); g.fill(); g.fillStyle = '#ffcc33'; circ(g, x + 6, y - 30, 4); g.fill(); }
  g.fillStyle = '#9c6b43'; g.fillRect(x - 17, y - 20, 34, 3);
}
function drawAquarium(g, x, y, t) { g.fillStyle = '#333'; g.fillRect(x - 15, y - 8, 30, 8); g.fillStyle = 'rgba(120,200,255,.75)'; g.fillRect(x - 15, y - 30, 30, 22); g.strokeStyle = '#ddd'; g.strokeRect(x - 15, y - 30, 30, 22); for (let i = 0; i < 3; i++) { g.fillStyle = ['#ff8a00', '#ff4d4d', '#ffd84d'][i]; ell(g, x + Math.sin(t + i * 2) * 10, y - 24 + i * 6, 3, 1.8); g.fill(); } }
function drawPiano(g, x, y) { g.fillStyle = '#111'; rr(g, x - 18, y - 34, 36, 34, 3); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 16, y - 16, 32, 6); g.fillStyle = '#111'; for (let i = 0; i < 7; i++) g.fillRect(x - 14 + i * 4.5, y - 16, 2, 3.5); }
function drawVitrola(g, x, y, t) { g.fillStyle = '#7a4a2a'; rr(g, x - 12, y - 22, 24, 22, 3); g.fill(); g.fillStyle = '#111'; ell(g, x, y - 24, 10, 4); g.fill(); g.fillStyle = '#e53935'; ell(g, x, y - 24, 3, 1.2); g.fill(); g.fillStyle = '#ffcc33'; g.font = '700 10px Fredoka'; g.fillText('♪', x + 10, y - 32 - (t * 10 % 10)); }
function drawTrophies(g, x, y) { g.fillStyle = '#7a5134'; rr(g, x - 18, y - 40, 36, 40, 3); g.fill(); g.fillStyle = '#ffcc33'; for (let i = 0; i < 3; i++) { g.fillRect(x - 13 + i * 11, y - 36, 6, 7); g.fillRect(x - 11 + i * 11, y - 29, 2, 5); } const n = Object.keys(W.souv || {}).length; for (let i = 0; i < Math.min(6, n); i++) { g.fillStyle = ['#ff9ecf', '#4dd2ff', '#7bd65a', '#fff', '#e10600', '#8b5cf6'][i]; circ(g, x - 13 + (i % 3) * 13, y - 14 + Math.floor(i / 3) * 6, 3); g.fill(); } }
function drawStove(g, x, y, t) {
  g.fillStyle = '#d1d5db'; rr(g, x - 30, y - 30, 60, 30, 3); g.fill(); g.fillStyle = '#374151'; g.fillRect(x - 28, y - 30, 56, 10);
  for (let k = 0; k < 2; k++) { const s = W && W.stove['s' + k]; const bx = x - 14 + k * 28; g.fillStyle = '#111'; circ(g, bx, y - 25, 6); g.fill(); if (s && s.r) { const done = now() - s.t >= RECIPES[s.r].t * 1000; g.fillStyle = '#6b7280'; rr(g, bx - 9, y - 38, 18, 12, 3); g.fill(); if (!done) for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(230,230,230,${.4 - i * .1})`; circ(g, bx + Math.sin(t * 3 + i) * 3, y - 44 - i * 7 - (t * 12 % 7), 3 + i); g.fill(); } else star(g, bx, y - 46 + Math.sin(t * 4) * 2, 4, '#ffcc33'); } }
  g.fillStyle = '#9ca3af'; g.fillRect(x - 24, y - 16, 48, 12); g.fillStyle = '#111'; g.fillRect(x - 20, y - 14, 40, 8);
}
function drawPlot(g, i, x, y, t) {
  const p = W.plots['p' + i], N = plotsUnlocked(); const locked = i >= N;
  if (locked) { if (hash(i, 3) < .5) spr(g, 'grassS', x + (hash(i, 7) - .5) * 14, y + 8, .5, 1, .7); if (i === N) { g.fillStyle = 'rgba(40,24,10,.7)'; g.font = '700 8px Fredoka'; g.textAlign = 'center'; g.fillText('nível ' + plotLevel(i), x, y + 3); } return; }
  const c = i % 9, r = Math.floor(i / 9), ok = j => j >= 0 && j < N;
  const sx = 32, sy = 32;
  const wet = p && p.c && p.w, ox = wet ? 160 : 0, oy = winterArt() && !wet ? 128 : 0;
  g.imageSmoothingEnabled = false;
  g.drawImage(ART.im.tilled_soil, sx + ox, sy + oy, 32, 32, Math.round(x - 16), Math.round(y - 16), 32, 32);
}
function drawPlotCrop(g, i, x, y, t) { const p = W.plots['p' + i]; if (!p || !p.c || i >= plotsUnlocked()) return; const C = CROPS[p.c]; const prog = Math.min(1, (now() - p.t) / (C.t * cropSpeed() * 1000)); drawCrop(g, x, y + 8, p.c, prog, t); }
function plotsUnlocked() { if (!W) return 12; if (W.after) return 54; return Math.min(54, 12 + (level() - 1) * 4); }
function plotLevel(i) { return Math.ceil((i - 12 + 1) / 4) + 1; }
