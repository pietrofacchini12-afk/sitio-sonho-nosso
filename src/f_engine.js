// ===================== MOTOR: TELA, JOGADOR, NPCs, LUZ =====================
const cv = $('cv'), ctx = cv.getContext('2d');
let VW = 0, VH = 0, DPR = 1, ZOOM = 2;
let player = null, cam = { x: 0, y: 0 }, keys = {}, joy = { x: 0, y: 0, on: false };
let particles = [], floaters = [], npcs = [], dogs = [];
let paused = false, lastT = performance.now(), gtime = 0;
const staticCache = {};

// celular em pé (ou com a rotação travada): o jogo gira sozinho e fica sempre deitado
let ROT = false;
const COARSE = matchMedia('(pointer:coarse)').matches;
function applyRot() {
  const want = COARSE && innerHeight > innerWidth * 1.05, B = document.body, H = document.documentElement;
  if (want !== ROT) { ROT = want; H.classList.toggle('rot', ROT); }
  if (ROT) { B.style.width = innerHeight + 'px'; B.style.height = innerWidth + 'px'; } else { B.style.width = ''; B.style.height = ''; }
  H.classList.toggle('short', (ROT ? innerWidth : innerHeight) <= 500);
  H.style.setProperty('--vw', (ROT ? innerHeight : innerWidth) / 100 + 'px'); H.style.setProperty('--vh', (ROT ? innerWidth : innerHeight) / 100 + 'px');
}
function scrW() { return ROT ? innerHeight : innerWidth; }
function scrH() { return ROT ? innerWidth : innerHeight; }
// converte a posição do dedo na tela pra posição dentro do jogo (que pode estar girado)
function evXY(cx, cy) { return ROT ? [cy, innerWidth - cx] : [cx, cy]; }
function lrect(el) { const r = el.getBoundingClientRect(); if (!ROT) return r; const a = evXY(r.left, r.top), b = evXY(r.right, r.bottom); const l = Math.min(a[0], b[0]), t = Math.min(a[1], b[1]); return { left: l, top: t, width: Math.abs(a[0] - b[0]), height: Math.abs(a[1] - b[1]), right: l + Math.abs(a[0] - b[0]), bottom: t + Math.abs(a[1] - b[1]) }; }
function resize() {
  applyRot();
  DPR = Math.min(2, window.devicePixelRatio || 1); VW = scrW(); VH = scrH();
  cv.width = VW * DPR; cv.height = VH * DPR;
  ZOOM = clamp(Math.min(VW / (21 * TS), VH / (13 * TS)), 1, 2.2);
  ZOOM = Math.max(1, Math.round(ZOOM * DPR)) / DPR; // escala inteira na tela: pixel art sem distorção
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));

// ---------- camada estática de tiles ----------
function tileColor(m, t, x, y) {
  const h = hash(x, y, m.id.length);
  switch (t) {
    case T.GRASS: return shade('#7cc356', (h - .5) * .05);
    case T.PATH: return shade('#dcb27c', (h - .5) * .04);
    case T.SAND: return shade('#f1d9a0', (h - .5) * .08);
    case T.SOIL: return '#7a4f2e';
    case T.WOOD: return shade('#c8955c', ((x % 2) - .5) * .06);
    case T.TILE: return (x + y) % 2 ? '#eef2f5' : '#d8e0e6';
    case T.CARPET: return '#e7a3b8';
    case T.STONE: return shade('#d3cabb', (h - .5) * .05);
    case T.COURT: return '#d9773f';
    case T.DOCK: return '#a87a4c';
    case T.WATER: return '#3a9ad9';
    case T.WALL: return m.wallpaper ? m.wallpaper(x, y) : '#6b4f3a';
    default: return '#0d2236';
  }
}
function staticKey(m) { return m.id + (m.indoor ? '' : winterArt() ? ':w' : ':s'); }
function buildStatic(m) {
  const c = document.createElement('canvas'); c.width = m.w * TS; c.height = m.h * TS; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (m.indoor) renderInterior(g, m);
  else {
    renderTerrain(g, m);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const t = m.get(x, y), px = x * TS, py = y * TS;
      if (t === T.STONE) { g.drawImage(ART.im.herring, 0, 32, 32, 32, px, py, 32, 32); }
      else if (t === T.SAND && m.abroad) { g.fillStyle = 'rgba(246,224,168,.75)'; g.fillRect(px, py, TS, TS); g.fillStyle = 'rgba(200,170,110,.35)'; for (let i = 0; i < 4; i++) g.fillRect(px + hash(x, y, i) * 30, py + hash(y, x, i) * 30, 2, 1); }
      else if (t === T.COURT) { g.fillStyle = (x + y) % 2 ? '#3f8f52' : '#46985a'; g.fillRect(px, py, TS, TS); }
      else if (t === T.DOCK) { g.drawImage(ART.im.wood_floor, 32, (x % 3) * 32, 32, 32, px, py, 32, 32); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px, py + 30, 32, 2); g.fillStyle = '#4a2f1d'; g.fillRect(px + 2, py + 28, 4, 4); g.fillRect(px + 26, py + 28, 4, 4); }
    }
  }
  // janelas nas paredes da casa
  if (m.id === 'house') for (const [x, y] of [[3, 0], [7, 0], [13, 0], [22, 0], [26, 0], [17, 8], [25, 8]]) {
    if (m.get(x, y + 1) === T.WALL) continue; const px = x * TS, py = y * TS;
    g.fillStyle = '#5d3c24'; g.fillRect(px + 5, py + 4, 22, 20); g.fillStyle = '#9fd3f2'; g.fillRect(px + 7, py + 6, 18, 16);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(px + 9, py + 8, 3, 10); g.fillStyle = '#5d3c24'; g.fillRect(px + 15, py + 6, 2, 16); g.fillRect(px + 7, py + 13, 18, 2);
  }
  if (m.id === 'house') { g.fillStyle = '#8a5a35'; g.fillRect(6 * TS + 2, 17 * TS + 18, TS - 4, 12); }
  staticCache[staticKey(m)] = c;
}

// ---------- jogador ----------
function makePlayer() { return { x: 0, y: 0, dir: 0, moving: false, speed: 118, anim: 0 }; }
function solidAt(m, px, py) {
  const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
  if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
  if (m.solid[ty * m.w + tx]) return true;
  const t = m.tiles[ty * m.w + tx]; if (t === T.WATER) return true;
  for (const o of m.objs) {
    if (!o.box || o.noBox || (o.cond && !o.cond())) continue;
    const d = o.dyn ? o.dyn() : o; const bx = d.x, by = d.y + (o.boxY || 0) - o.box[1] / 2;
    if (Math.abs(px - bx) < o.box[0] / 2 && Math.abs(py - by) < o.box[1] / 2) return true;
  }
  return false;
}
function canStand(m, x, y) { return !solidAt(m, x - 6, y) && !solidAt(m, x + 6, y) && !solidAt(m, x - 6, y - 4) && !solidAt(m, x + 6, y - 4); }
function movePlayer(dt) {
  if (paused || !player || decoOn) return;
  let dx = 0, dy = 0;
  if (keys.ArrowLeft || keys.a) dx -= 1; if (keys.ArrowRight || keys.d) dx += 1; if (keys.ArrowUp || keys.w) dy -= 1; if (keys.ArrowDown || keys.s) dy += 1;
  if (joy.on) { dx = joy.x; dy = joy.y; }
  if (dx || dy) { player.path = null; player.goal = null; } else if (player.path) { const f = followPath(dt); if (f) { dx = f[0]; dy = f[1]; } }
  const l = Math.hypot(dx, dy); player.moving = l > .15;
  if (player.moving) {
    dx /= Math.max(1, l); dy /= Math.max(1, l);
    if (Math.abs(dx) > Math.abs(dy)) player.dir = dx < 0 ? 1 : 2; else player.dir = dy < 0 ? 3 : 0;
    const sp = player.speed * (keys.Shift ? 1.5 : 1) * dt;
    const nx = player.x + dx * sp, ny = player.y + dy * sp;
    if (!canStand(curMap, player.x, player.y)) unstick();
    if (canStand(curMap, nx, player.y)) player.x = nx;
    if (canStand(curMap, player.x, ny)) player.y = ny;
    // saídas
    const tx = Math.floor(player.x / TS), ty = Math.floor(player.y / TS);
    for (const e of curMap.exits) if (ty === e.y && tx >= e.x && tx < e.x + (e.w || 1)) { goMap(e.to, e.tx, e.ty, e.dir); break; }
  }
  sendPresence();
}
function goMap(id, tx, ty, dir) {
  fade(() => {
    curMap = MAPS[id]; player.path = null; player.goal = null; player.x = tc(tx); player.y = tc(ty) + 6; player.dir = dir ?? 0; unstick();
    snapCam(); sendPresence(true);
    toast(curMap.name, 1400);
    placeDogs(); placeNPCs();
  });
}
let fadeA = 0, fadeCb = null, fadeDir = 0;
// se o boneco ficou preso (móvel ou objeto em cima), leva pro lugar livre mais perto
function unstick() {
  if (!player || !curMap || canStand(curMap, player.x, player.y)) return false;
  for (let r = 8; r <= 160; r += 8) for (let a = 0; a < 16; a++) { const x = player.x + Math.cos(a / 16 * 6.283) * r, y = player.y + Math.sin(a / 16 * 6.283) * r; if (canStand(curMap, x, y)) { player.x = x; player.y = y; return true; } }
  return false;
}
function fade(cb) { fadeCb = cb; fadeDir = 1; }
function snapCam() { cam.x = player.x; cam.y = player.y - 20; }

// ---------- cachorros que seguem ----------
function placeDogs() {
  dogs = []; if (!W || curMap.id === 'town') return;
  let i = 0;
  for (const k in W.dogs) {
    const d = W.dogs[k]; if (k === 'd0' && W.done.t_1 && !W.done.t_3) continue;
    dogs.push({ id: k, name: d.name, breed: d.breed, x: player.x + 20 + i * 14, y: player.y + 10 + i * 6, dir: 0, moving: false, idx: i, wait: 0, tx: 0, ty: 0 }); i++;
  }
}
function updateDogs(dt) {
  for (const d of dogs) {
    const tx = player.x - 26 + d.idx * 18 - (player.dir === 2 ? 20 : player.dir === 1 ? -20 : 0), ty = player.y + 14 + (d.idx % 2) * 10 - (player.dir === 0 ? 30 : 0);
    const dist = Math.hypot(tx - d.x, ty - d.y);
    if (dist > 24) { const sp = Math.min(dist * 2.2, 160) * dt; const vx = (tx - d.x) / dist, vy = (ty - d.y) / dist; d.x += vx * sp; d.y += vy * sp; d.moving = true; d.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 1 : 2) : (vy < 0 ? 3 : 0); }
    else d.moving = false;
    if (dist > 400) { d.x = player.x; d.y = player.y + 10; }
  }
}

// ---------- NPCs ----------
const NPCS = {
  cida: { n: 'Dona Cida', look: { body: 'f', old: 1, beard: '', skin: '#e9b48a', hair: 'coque', hairC: '#d1d5db', top: 'social', topC: '#e53935', pat: 'xadrez', patC: '#fff', bot: 'saialonga', botC: '#1e3a8a', shoe: 'sandalia', shoeC: '#7a4a2a', gl: 'redondo', glC: '#7a4a2a', blush: 1 }, s: .95, map: 'town', x: 6, y: 25 },
  padre: { n: 'Padre Antônio', look: { old: 1, beard: '', skin: '#f6cfa8', hair: 'raspado', hairC: '#9ca3af', top: 'terno', topC: '#111827', bot: 'calca', botC: '#111827', shoe: 'tenis', shoeC: '#111', gl: 'quadrado', glC: '#333' }, s: 1.05, map: 'town', x: 9, y: 11 },
  vale: { n: 'Valentina', look: { body: 'f', beard: '', skin: '#f6cfa8', hair: 'liso', hairC: '#b33a2a', len: .7, top: 'social', topC: '#22c1a1', bot: 'calca', botC: '#1e3a8a', shoe: 'tenis', shoeC: '#ff9ecf', lips: '#ff7aa2', blush: 1, earr: 1, hat: 'bone', hatC: '#22c1a1' }, s: .98, map: 'town', x: 22, y: 21, cond: () => level() >= 5 },
  marcos: { n: 'Marcos', look: { beard: 'barba', skin: '#a26a42', hair: 'curto', hairC: '#111', top: 'futebol', topC: '#16a34a', bot: 'bermuda', botC: '#111827', shoe: 'chuteira', shoeC: '#ffcc33' }, s: 1.1, map: 'town', x: 6, y: 18 },
  ze: { n: 'Seu Zé', look: { beard: 'bigode', skin: '#c98d5f', hair: 'raspado', hairC: '#555', top: 'camiseta', topC: '#fff', bot: 'calca', botC: '#3b82f6', shoe: 'tenis', shoeC: '#333', hat: 'bone', hatC: '#b91c1c' }, s: 1.05, map: 'town', x: 46, y: 24 },
  hana: { n: 'Hana', look: { body: 'f', beard: '', skin: '#ffe0c7', hair: 'franja', hairC: '#111', top: 'social', topC: '#dc2626', bot: 'calca', botC: '#111827', shoe: 'sandalia', shoeC: '#111', lips: '#d6455d' }, s: .92, map: 'town', x: 43, y: 23 },
  lucia: { n: 'Lúcia', look: { body: 'f', beard: '', skin: '#6e4428', hair: 'blackpower', hairC: '#2b1d16', hairC2: '#ff6fa8', top: 'vestido', topC: '#8b5cf6', pat: 'flores', patC: '#ffcc33', bot: 'saia', botC: '#8b5cf6', shoe: 'salto', shoeC: '#ffcc33', lips: '#b0234a', earr: 1 }, s: 1, map: 'town', x: 19, y: 24 },
  tico: { n: 'Tico', look: { beard: '', skin: '#e9b48a', hair: 'topete', hairC: '#8a5a2b', top: 'camiseta', topC: '#ffcc33', pat: 'estrelas', patC: '#3b82f6', bot: 'bermuda', botC: '#3b82f6', shoe: 'tenis', shoeC: '#e53935' }, s: .72, map: 'town', x: 28, y: 20 },
  neide: { n: 'Dona Neide', look: { body: 'f', old: 1, beard: '', skin: '#f6cfa8', hair: 'rabo', hairC: '#e5e5e5', top: 'vestido', topC: '#22c55e', pat: 'flores', patC: '#fff', bot: 'saia', botC: '#22c55e', shoe: 'sandalia', shoeC: '#7a4a2a', hat: 'chapeu', hatC: '#22c55e' }, s: .93, map: 'town', x: 18, y: 10 }
};
function placeNPCs() {
  npcs = [];
  for (const id in NPCS) { const N = NPCS[id]; if (N.map !== curMap.id) continue; if (N.cond && !N.cond()) continue; npcs.push({ id, x: tc(N.x), y: tc(N.y), hx: tc(N.x), hy: tc(N.y), dir: 0, moving: false, wait: rnd(1, 4), tx: 0, ty: 0 }); }
}
function updateNPCs(dt) {
  for (const n of npcs) {
    if (n.talking) { n.moving = false; continue; }
    n.wait -= dt;
    if (n.wait <= 0 && !n.moving) { n.tx = n.hx + rnd(-60, 60); n.ty = n.hy + rnd(-40, 40); n.moving = true; n.wait = 0; }
    if (n.moving) { const d = Math.hypot(n.tx - n.x, n.ty - n.y); if (d < 3) { n.moving = false; n.wait = rnd(2, 6); n.dir = 0; } else { const vx = (n.tx - n.x) / d, vy = (n.ty - n.y) / d, sp = 40 * dt; const nx = n.x + vx * sp, ny = n.y + vy * sp; if (canStand(curMap, nx, ny)) { n.x = nx; n.y = ny; } else { n.moving = false; n.wait = 1; } n.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 1 : 2) : (vy < 0 ? 3 : 0); } }
  }
}
function updateAnimals(dt) {
  const m = MAPS.farm;
  for (const c of m.chickens) { if (!c.tx || Math.hypot(c.tx - c.x, c.ty - c.y) < 2) { if (Math.random() < .01) { c.tx = tc(36) + rnd(-50, 120); c.ty = tc(6) + rnd(-40, 80); } else continue; } const d = Math.hypot(c.tx - c.x, c.ty - c.y); if (d > 2) { c.x += (c.tx - c.x) / d * 25 * dt; c.y += (c.ty - c.y) / d * 25 * dt; } }
  const cw = m.cow; if (Math.random() < .004) { cw.tx = tc(37) + rnd(-20, 60); cw.ty = tc(7) + rnd(-10, 30); } const d = Math.hypot(cw.tx - cw.x, cw.ty - cw.y); if (d > 2) { cw.x += (cw.tx - cw.x) / d * 12 * dt; cw.y += (cw.ty - cw.y) / d * 12 * dt; }
}

// ---------- partículas ----------
function spawnAmbient(dt) {
  const vx0 = cam.x - VW / 2 / ZOOM, vy0 = cam.y - VH / 2 / ZOOM, vw = VW / ZOOM, vh = VH / ZOOM;
  if (!curMap.indoor) {
    if (snowing() && Math.random() < dt * 40) particles.push({ k: 'snow', x: vx0 + Math.random() * vw, y: vy0 - 10, vx: rnd(-10, 10), vy: rnd(20, 45), life: 12, r: rnd(1, 2.6) });
    if (raining() && Math.random() < dt * 120) particles.push({ k: 'rain', x: vx0 + Math.random() * vw, y: vy0 - 10, vx: -60, vy: 420, life: 2 });
    if (!isNight() && !raining() && Math.random() < dt * .6) particles.push({ k: 'bfly', x: vx0 + Math.random() * vw, y: vy0 + Math.random() * vh, vx: rnd(-20, 20), vy: rnd(-10, 10), life: 10, c: pick(['#ff9ecf', '#ffcc33', '#b794f4', '#fff']), ph: Math.random() * 6 });
    if (isNight() && Math.random() < dt * 2) particles.push({ k: 'ffly', x: vx0 + Math.random() * vw, y: vy0 + Math.random() * vh, vx: rnd(-8, 8), vy: rnd(-8, 8), life: 6, ph: Math.random() * 6 });
    if (gameClock().m >= 8 && gameClock().m <= 10 && Math.random() < dt * 1.5) particles.push({ k: 'petal', x: vx0 + Math.random() * vw, y: vy0 - 10, vx: rnd(10, 30), vy: rnd(15, 30), life: 12, ph: Math.random() * 6, c: pick(['#ff9ccb', '#ffd84d']) });
  }
  // fumaça da chaminé
  if (curMap.id === 'farm' && Math.random() < dt * 3) { const h = curMap.objs.find(o => o.smoke); if (h) particles.push({ k: 'smoke', x: h.smoke[0] + rnd(-3, 3), y: h.smoke[1], vx: rnd(4, 12), vy: -18, life: 4, r: 4 }); }
}
function burst(x, y, kind = 'heart', n = 10) { for (let i = 0; i < n; i++) particles.push({ k: kind, x, y, vx: rnd(-50, 50), vy: rnd(-90, -30), life: rnd(1, 1.8), r: rnd(4, 8), c: pick(['#ff5c8a', '#ffcc33', '#4dd2ff', '#7bd65a', '#b794f4']) }); }
function celebrate() { if (player) burst(player.x, player.y - 40, 'conf', 40); }
function floatText(s, c) { if (player) floaters.push({ s, c, x: player.x, y: player.y - 56 - floaters.length * 4, life: 1.6 }); }
function updParticles(dt) {
  for (const p of particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'heart' || p.k === 'conf') p.vy += 120 * dt;
    if (p.k === 'bfly' || p.k === 'ffly') { p.ph += dt * 3; p.vx += Math.sin(p.ph) * 20 * dt; p.vy += Math.cos(p.ph * 1.3) * 20 * dt; }
    if (p.k === 'petal' || p.k === 'snow') p.x += Math.sin(gtime * 2 + p.y * .05) * 15 * dt;
    if (p.k === 'smoke') { p.r += dt * 5; }
  }
  particles = particles.filter(p => p.life > 0); if (particles.length > 700) particles.splice(0, particles.length - 700);
  for (const f of floaters) { f.life -= dt; f.y -= 22 * dt; } floaters = floaters.filter(f => f.life > 0);
}
function drawParticle(g, p) {
  switch (p.k) {
    case 'snow': g.fillStyle = 'rgba(255,255,255,.9)'; circ(g, p.x, p.y, p.r); g.fill(); break;
    case 'rain': g.strokeStyle = 'rgba(180,210,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 3, p.y + 11); g.stroke(); break;
    case 'bfly': { const f = Math.abs(Math.sin(gtime * 14 + p.ph)) * 3 + .5; g.fillStyle = p.c; ell(g, p.x - f, p.y, f, 2.4); g.fill(); ell(g, p.x + f, p.y, f, 2.4); g.fill(); break; }
    case 'ffly': { const a = .5 + Math.sin(gtime * 4 + p.ph) * .5; g.fillStyle = `rgba(230,255,120,${a})`; circ(g, p.x, p.y, 1.6); g.fill(); g.fillStyle = `rgba(230,255,120,${a * .25})`; circ(g, p.x, p.y, 5); g.fill(); break; }
    case 'petal': g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(gtime * 2 + p.ph); ell(g, 0, 0, 3, 1.6); g.fill(); g.restore(); break;
    case 'smoke': g.fillStyle = `rgba(230,230,230,${Math.min(.35, p.life * .1)})`; circ(g, p.x, p.y, p.r); g.fill(); break;
    case 'heart': heart(g, p.x, p.y, p.r, '#ff5c8a'); break;
    case 'conf': g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.life * 9); g.fillRect(-2.5, -1.5, 5, 3); g.restore(); break;
    case 'spark': star(g, p.x, p.y, p.r * .6, p.c); break;
  }
}

// ---------- luz e céu ----------
const lightCv = document.createElement('canvas'), lg = lightCv.getContext('2d');
function darkness() {
  const h = gameClock().hour; let a;
  if (h >= 6.5 && h <= 17.5) a = 0; else if (h > 17.5 && h < 20) a = (h - 17.5) / 2.5 * .62; else if (h >= 20 || h < 4.5) a = .62; else a = (6.5 - h) / 2 * .62;
  if (raining()) a = Math.max(a, .22);
  if (curMap && curMap.indoor) a *= .45;
  return a;
}
function sunsetTint() { const h = gameClock().hour; if (h > 16.3 && h < 19.2) return Math.sin((h - 16.3) / 2.9 * Math.PI) * .22; if (h > 5 && h < 7) return Math.sin((h - 5) / 2 * Math.PI) * .15; return 0; }
function drawLighting(g) {
  const a = darkness(), st = sunsetTint();
  if (st > 0 && !curMap.indoor) { g.fillStyle = `rgba(255,120,60,${st})`; g.fillRect(0, 0, VW * DPR, VH * DPR); }
  if (a <= 0.01) return;
  if (lightCv.width !== cv.width || lightCv.height !== cv.height) { lightCv.width = cv.width; lightCv.height = cv.height; }
  lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lightCv.width, lightCv.height);
  lg.fillStyle = `rgba(12,18,58,${a})`; lg.fillRect(0, 0, lightCv.width, lightCv.height);
  lg.globalCompositeOperation = 'destination-out';
  const S = ZOOM * DPR, ox = VW / 2 * DPR - cam.x * S, oy = VH / 2 * DPR - cam.y * S;
  const L = (x, y, r, k = 1) => { const sx = ox + x * S, sy = oy + y * S, R = r * S; if (sx < -R || sy < -R || sx > lightCv.width + R || sy > lightCv.height + R) return; const gr = lg.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = gr; lg.beginPath(); lg.arc(sx, sy, R, 0, 7); lg.fill(); };
  for (const [x, y] of curMap.lights) L(x, y, curMap.indoor ? 150 : 90, .95);
  L(player.x, player.y - 20, 70, .6);
  if (PARTNER && PARTNER.m === curMap.id) L(PARTNER.rx, PARTNER.ry - 20, 70, .6);
  for (const p of particles) if (p.k === 'ffly') L(p.x, p.y, 14, .5);
  g.drawImage(lightCv, 0, 0);
  if (W.flags.aurora && curMap.id === 'farm' && a > .2) drawAuroraSky(g, cv.width, cv.height, gtime, Math.min(1, (a - .2) * 2));
  // brilho quente nas lâmpadas
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of curMap.lights) { const sx = ox + x * S, sy = oy + y * S, R = 46 * S; if (sx < -R || sy < -R || sx > cv.width + R || sy > cv.height + R) continue; const gr = g.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, `rgba(255,200,110,${a * .35})`); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, R, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
}

// ---------- quadros (pinturas) ----------
const paintCache = new Map();
const PALETTE = ['#ffffff', '#111111', '#e53935', '#ff8a00', '#ffcc33', '#7bd65a', '#22c1a1', '#3b82f6', '#1e3a8a', '#8b5cf6', '#ff9ecf', '#8a5a2b', '#f6cfa8', '#6b7280', '#0f766e', '#b91c1c'];
const PW = 48, PH = 32;
function paintingCanvas(p) {
  if (paintCache.has(p.id)) return paintCache.get(p.id);
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d');
  const d = String(p.data || '');
  for (let i = 0; i < PW * PH; i++) { const k = parseInt(d[i] || '0', 16) || 0; g.fillStyle = PALETTE[k]; g.fillRect(i % PW, Math.floor(i / PW), 1, 1); }
  paintCache.set(p.id, c); return c;
}
function drawPaintingImg(g, p, x, y, w, h) { const c = paintingCanvas(p); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, w, h); }
function drawFrames(g) {
  if (curMap.id !== 'house') return;
  const ps = PAINTINGS.slice(0, curMap.frames.length);
  curMap.frames.forEach(([x, y], i) => {
    const px = x * TS + 4, py = y * TS + 4, p = ps[i];
    if (!p) { g.strokeStyle = 'rgba(122,81,52,.5)'; g.setLineDash([3, 3]); g.strokeRect(px + 2, py + 2, TS - 12, TS - 14); g.setLineDash([]); return; }
    g.fillStyle = '#c99a2e'; g.fillRect(px, py, TS - 8, TS - 10); drawPaintingImg(g, p, px + 2, py + 2, TS - 12, TS - 14);
  });
}

// ---------- desenho do mundo ----------
function drawWorld(t) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = curMap.indoor ? '#1b1020' : '#2f6a3a'; g.fillRect(0, 0, cv.width, cv.height);
  const S = ZOOM * DPR;
  g.setTransform(S, 0, 0, S, Math.round(VW / 2 * DPR - cam.x * S), Math.round(VH / 2 * DPR - cam.y * S));
  if (!staticCache[staticKey(curMap)]) buildStatic(curMap);
  g.imageSmoothingEnabled = false;
  g.drawImage(staticCache[staticKey(curMap)], 0, 0);
  const vx0 = cam.x - VW / 2 / ZOOM - 80, vy0 = cam.y - VH / 2 / ZOOM - 80, vx1 = cam.x + VW / 2 / ZOOM + 80, vy1 = cam.y + VH / 2 / ZOOM + 140;
  // água animada
  if (!curMap.indoor) {
    for (let ty = Math.max(0, Math.floor(vy0 / TS)); ty < Math.min(curMap.h, vy1 / TS); ty++) for (let tx = Math.max(0, Math.floor(vx0 / TS)); tx < Math.min(curMap.w, vx1 / TS); tx++) {
      if (curMap.get(tx, ty) !== T.WATER) continue; const k = Math.sin(t * 1.5 + tx * .7 + ty * 1.3);
      g.fillStyle = `rgba(255,255,255,${.12 + k * .08})`; g.fillRect(tx * TS + 6 + k * 4, ty * TS + 12, 10, 1.5); g.fillRect(tx * TS + 16 - k * 3, ty * TS + 24, 8, 1.5);
      if (isNight() && hash(tx, ty) < .1) { g.fillStyle = `rgba(255,255,220,${.3 + k * .2})`; circ(g, tx * TS + 16, ty * TS + 16, 1); g.fill(); }
    }
    // reflexo do peixe-lua
    if (curMap.id === 'farm' && isNight() && W.done.e_gato && !W.done.e_peixe) { const fx = tc(34) + Math.sin(t * .7) * 60, fy = tc(23) - 30 + Math.sin(t * 2) * 8; g.fillStyle = 'rgba(200,235,255,.8)'; drawIcon(g, 'peixelua', fx, fy, 22); }
  }
  // sombra suave de céu nublado
  drawFrames(g);
  // ordena por y
  const list = [];
  for (const o of curMap.objs) { if (o.noDraw || (o.cond && !o.cond())) continue; const d = o.dyn ? o.dyn() : o; if (!o.always && (d.x < vx0 - 200 || d.x > vx1 + 200 || d.y < vy0 - 50 || d.y > vy1 + 150)) continue; list.push({ y: o.floor ? -1e9 : d.y, f: () => o.draw(g, t) }); }
  if (curMap.id === 'farm') { for (const c of curMap.chickens) list.push({ y: c.y, f: () => drawChicken(g, c.x, c.y, t, c.f) }); }
  for (const d of dogs) list.push({ y: d.y, f: () => { drawDog(g, d.x, d.y, d.breed, d.dir, t, d.moving, false); } });
  for (const n of npcs) list.push({ y: n.y, f: () => { drawChar(g, n.x, n.y, Object.assign({}, DEFLOOK.pietro, NPCS[n.id].look), n.dir, t + n.x, n.moving, NPCS[n.id].s); nameTag(g, n.x, n.y - 58 * NPCS[n.id].s, NPCS[n.id].n, '#fff'); } });
  if (PARTNER && PARTNER.m === curMap.id) { const P = PARTNER; list.push({ y: P.ry, f: () => { drawChar(g, P.rx, P.ry, LOOKS[P.c], P.d, t, P.mv, HEIGHT[P.c]); nameTag(g, P.rx, P.ry - 64 * HEIGHT[P.c], CH[P.c].name, P.c === 'ana' ? '#ffb3d1' : '#a5d8ff'); } }); }
  list.push({ y: player.y, f: () => { drawChar(g, player.x, player.y, LOOKS[ME], player.dir, t, player.moving, HEIGHT[ME], { hold: player.hold }); } });
  list.sort((a, b) => a.y - b.y); for (const it of list) it.f();
  if (decoOn) decoDraw(g, t);
  for (const p of particles) if (p.k !== 'snow' && p.k !== 'rain') drawParticle(g, p);
  for (const f of floaters) { g.globalAlpha = Math.min(1, f.life); g.font = '700 12px Fredoka'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(f.s, f.x, f.y); g.fillStyle = f.c; g.fillText(f.s, f.x, f.y); g.globalAlpha = 1; }
  // seta de interação
  if (focusObj) { const d = focusObj.dyn ? focusObj.dyn() : focusObj; const fy = (focusObj.promptY ? focusObj.promptY : d.y - 44) + Math.sin(t * 5) * 3; g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(d.x - 6, fy - 8); g.lineTo(d.x + 6, fy - 8); g.lineTo(d.x, fy); g.fill(); }
  drawTapMark(g, 1 / 60); drawBubbles(g, t);
  for (const p of particles) if (p.k === 'snow' || p.k === 'rain') drawParticle(g, p);
  g.setTransform(1, 0, 0, 1, 0, 0);
  drawLighting(g);
  drawPartnerArrow(g); drawTutArrow(g); drawGuideArrow(g);
  if (fadeA > 0) { g.fillStyle = `rgba(0,0,0,${fadeA})`; g.fillRect(0, 0, cv.width, cv.height); }
}
function nameTag(g, x, y, s, c) { g.font = '600 9px Fredoka'; g.textAlign = 'center'; const w = g.measureText(s).width + 10; g.fillStyle = 'rgba(10,25,40,.7)'; rr(g, x - w / 2, y - 9, w, 13, 6); g.fill(); g.fillStyle = c; g.fillText(s, x, y + 1); }

// ---------- interação ----------
let focusObj = null;
function findFocus() {
  if (!player) return null;
  const fx = player.x + [0, -14, 14, 0][player.dir], fy = player.y - 6 + [14, 0, 0, -16][player.dir];
  let best = null, bd = 1e9;
  for (const o of curMap.objs) {
    if (!o.act || (o.cond && !o.cond())) continue; const d = o.dyn ? o.dyn() : o;
    const dd = Math.hypot(d.x - fx, (d.y - 8) - fy); if (dd < o.r + 8 && dd < bd) { bd = dd; best = o; }
  }
  for (const n of npcs) { const dd = Math.hypot(n.x - fx, n.y - 8 - fy); if (dd < 30 && dd < bd) { bd = dd; best = { npc: n, x: n.x, y: n.y, label: 'Conversar com ' + NPCS[n.id].n, act: () => talkNPC(n.id, n) }; } }
  if (PARTNER && PARTNER.m === curMap.id) { const dd = Math.hypot(PARTNER.rx - fx, PARTNER.ry - 8 - fy); if (dd < 34 && dd < bd) { best = { x: PARTNER.rx, y: PARTNER.ry, label: 'Interagir com ' + CH[PARTNER.c].name, act: () => partnerAct() }; } }
  for (const d of dogs) { const dd = Math.hypot(d.x - fx, d.y - fy); if (dd < 26 && (!best || dd < bd - 18)) { bd = dd; best = { x: d.x, y: d.y, label: 'Carinho no ' + d.name, act: () => petDog(d) }; } }
  return best;
}
function doAction() {
  if (dlgOpen()) { dlgNext(); return; }
  if (paused || !player) return;
  if (focusObj && focusObj.act) { sfx('tap'); focusObj.act(); }
}

// ---------- loop ----------
let hudTimer = 0;
function frame(now_) {
  const dt = Math.min(.05, (now_ - lastT) / 1000); lastT = now_; gtime += dt;
  if (fadeDir) { fadeA += dt * 4 * fadeDir; if (fadeA >= 1 && fadeDir > 0) { fadeA = 1; fadeDir = -1; if (fadeCb) { const c = fadeCb; fadeCb = null; c(); } } if (fadeA <= 0 && fadeDir < 0) { fadeA = 0; fadeDir = 0; } }
  if (W && player && curMap) {
    movePlayer(dt); updateDogs(dt); updateNPCs(dt); updateAnimals(dt); spawnAmbient(dt); updParticles(dt);
    if (PARTNER) { PARTNER.rx = lerp(PARTNER.rx ?? PARTNER.x, PARTNER.x, Math.min(1, dt * 10)); PARTNER.ry = lerp(PARTNER.ry ?? PARTNER.y, PARTNER.y, Math.min(1, dt * 10)); }
    if (decoOn) decoCamStep(dt); else { cam.x = lerp(cam.x, player.x, Math.min(1, dt * 6)); cam.y = lerp(cam.y, player.y - 20, Math.min(1, dt * 6)); }
    const hw = VW / 2 / ZOOM, hh = VH / 2 / ZOOM, mw = curMap.w * TS, mh = curMap.h * TS;
    if (!decoOn) { cam.x = mw < hw * 2 ? mw / 2 : clamp(cam.x, hw, mw - hw); cam.y = mh < hh * 2 ? mh / 2 : clamp(cam.y, hh, mh - hh); }
    focusObj = paused || decoOn ? null : findFocus();
    const pr = $('prompt'); if (focusObj && !paused) { const lb = typeof focusObj.label === 'function' ? focusObj.label(W) : focusObj.label; pr.textContent = (isTouch ? 'Toque em Usar: ' : 'Espaço: ') + lb; pr.style.display = 'block'; } else pr.style.display = 'none';
    if (curMap.id === 'house') furnSync();
    drawWorld(gtime);
    hudTimer -= dt; if (hudTimer <= 0) { hudTimer = .5; refreshHud(); tickWorld(); decoBtnTick(); }
  }
  requestAnimationFrame(frame);
}

// ---------- entrada ----------
let isTouch = matchMedia('(pointer:coarse)').matches;
addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = true; if (e.key === 'Shift') keys.Shift = true;
  if (miniOn) { if (k === ' ' || k === 'Enter' || k === 'e') { e.preventDefault(); miniPress(); } if (k === 'Escape') miniQuit(); return; }
  if (decoOn) { decoKey(k, e); return; }
  if (csOn) { if (k === ' ' || k === 'Enter') { e.preventDefault(); csNext(); } if (k === 'Escape') { csSkipReset(); endCutscene(); } return; }
  if (k === ' ' || k === 'e' || k === 'Enter') { e.preventDefault(); if ($('modal').style.display === 'flex') return; doAction(); }
  if (k === 'Escape') closeModal();
  if (k === 'm' && !paused) openMissions(); if (k === 'i' && !paused) openInventory();
  if (k.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; if (e.key === 'Shift') keys.Shift = false; });
addEventListener('blur', () => { keys = {}; });
function setupTouch() {
  if (isTouch) enableTouchUI();
  const J = $('joy'), K = J.querySelector('i'); let id = null;
  const upd = (e) => { const r = lrect(J); const t = [...e.changedTouches].find(x => x.identifier === id) || e.changedTouches[0]; const [tx, ty] = evXY(t.clientX, t.clientY); let dx = (tx - r.left - r.width / 2) / (r.width / 2), dy = (ty - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; joy.on = true; K.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; };
  J.addEventListener('touchstart', e => { e.preventDefault(); id = e.changedTouches[0].identifier; upd(e); }, { passive: false });
  J.addEventListener('touchmove', e => { e.preventDefault(); upd(e); }, { passive: false });
  const end = e => { e.preventDefault(); if (id !== null && ![...e.changedTouches].some(x => x.identifier === id)) return; id = null; joy.on = false; joy.x = joy.y = 0; K.style.transform = ''; };
  J.addEventListener('touchend', end, { passive: false }); J.addEventListener('touchcancel', end, { passive: false });
  $('act').addEventListener('touchstart', e => { e.preventDefault(); if (miniOn) miniPress(); else if (csOn) csNext(); else doAction(); }, { passive: false });
}
