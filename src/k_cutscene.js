// ===================== CUTSCENES CINEMATOGRÁFICAS EM PIXEL ART =====================
// Motor 2D: câmera com zoom e travelling, letterbox, luz, partículas, fogos e atores em sprite.
let csOn = false, CS = null;
function csSetText(sp, txt) { const el = $('csText'); el.innerHTML = ''; if (!txt) { el.style.display = 'none'; return; } el.style.display = 'block'; const nm = sp && sp !== 'narr' ? speakerName(sp) : ''; if (nm) { const b = document.createElement('b'); b.textContent = nm + ': '; el.appendChild(b); } else el.style.fontStyle = sp === 'narr' ? 'italic' : ''; el.appendChild(document.createTextNode(txt)); if (nm) el.style.fontStyle = ''; }
function csBig(s, dark) { const el = $('csBig'); if (!s) { el.style.opacity = 0; return; } el.textContent = s; el.style.opacity = 1; el.style.color = dark ? '#3a2a4a' : ''; el.style.textShadow = dark ? 'none' : ''; }

function playCutscene(id, replay) {
  if (csOn || !ART.ok || !CUTS[id]) return;
  if (decoOn) closeDeco();
  if (!MAPS.farm) { buildFarm(); buildTown(); buildHouse(); }
  csOn = true; paused = true; csDownId = null; $('cs').style.display = 'block'; csSetText(null, ''); csBig(''); csSkipReset(); csHintSet();
  let shots;
  try { shots = CUTS[id](); } catch (e) { console.warn(e); csOn = false; paused = false; $('cs').style.display = 'none'; return; }
  CS = { shots, i: -1, t: 0, id, replay, st: 0, cam: { x: 0, y: 0, z: 2 }, scene: null, fx: [], flash: 0, fade: 1, fadeTo: 0, bars: 0, tint: null, shake: 0, restore: [] };
  csNext();
  let last = performance.now();
  const loop = (t) => {
    if (!csOn || !CS) return; const dt = Math.min(.05, (t - last) / 1000); last = t; CS.t += dt; CS.st += dt;
    const sh = CS.shots[CS.i]; if (sh) { if (sh.upd) sh.upd(CS.st, dt, CS.t); if ((sh.auto && CS.st > sh.auto) || (CS.queued && (!sh.minT || CS.st >= sh.minT))) csNext(); }
    if (CS) { const h = $('csHint'); const wait = sh && sh.minT && CS.st < sh.minT; if (h) h.style.visibility = wait ? 'hidden' : 'visible'; }
    if (CS) csRender(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
function csNext() {
  if (!CS) return; const prev = CS.shots[CS.i]; if (prev && prev.minT && CS.st < prev.minT) { CS.queued = true; return; } // toque cedo demais: avança sozinho quando puder
  CS.queued = false; CS.i++; CS.st = 0; const sh = CS.shots[CS.i];
  if (!sh) { endCutscene(); return; }
  if (sh.enter) sh.enter();
  csSetText(sh.sp || null, sh.txt || ''); csBig(sh.big || '', sh.dark);
}
// avançar a cena: um toque em qualquer lugar (pointerup funciona melhor no iPhone que click)
let csTapT = 0;
let csDownId = null;
$('cs').addEventListener('pointerdown', e => { csDownId = e.pointerId; });
$('cs').addEventListener('pointerup', e => { if (e.target.id === 'csSkip' || !csOn || csDownId !== e.pointerId) return; csDownId = null; const t = performance.now(); if (t - csTapT < 250) return; csTapT = t; csNext(); });
// pular cena: 1º toque pede confirmação (evita pular sem querer), 2º toque pula
let csSkipT = 0;
function csSkipReset() { const b = $('csSkip'); b.classList.remove('sure'); b.textContent = '⏭ Pular cena'; csSkipT = 0; }
function csHintSet() { const h = $('csHint'); if (h) h.textContent = isTouch ? '👆 Toque na tela pra continuar  ·  ⏭ Pular cena no canto de cima' : '🖱 Clique ou Espaço pra continuar  ·  Esc ou ⏭ pra pular a cena'; }
$('csSkip').onclick = e => {
  e.stopPropagation();
  if (performance.now() - csSkipT < 3000) { csSkipReset(); endCutscene(); return; }
  csSkipT = performance.now(); const b = $('csSkip'); b.classList.add('sure'); b.textContent = '⏭ Toque de novo pra pular';
  setTimeout(() => { if (performance.now() - csSkipT >= 2900) csSkipReset(); }, 3000);
};
function endCutscene() {
  if (!CS) return; const c = CS; CS = null; csOn = false; $('cs').style.display = 'none'; csBig(''); paused = dlgOpen() || $('modal').style.display === 'flex';
  for (const f of c.restore) f();
  if (c.id === 'ending' && !c.replay && !W.after) {
    patch({ after: 1, yearOff: (W.yearOff || 0) + 5, deco: { gazebo: 1, sofa2: 1, tapete: 1, churrasqueira: 1, balanco: 1, plantas: 1 } });
    earn(1000); toast('5 anos depois... o sítio está ainda mais lindo. O sonho continua, infinito.', 6000);
    for (const k in staticCache) delete staticCache[k]; goMap('farm', 22, 11, 0);
  }
  if (c.id === 'wedding') { lsSet('seenWedding_' + ME, 1); if (!c.replay && !gotMine('t:vila')) { setGot('t:vila'); setTimeout(() => playCutscene('vilaTour'), 500); } else if (!tutDone()) setTimeout(() => startTutorial(), 600); }
  if (c.id === 'vilaTour' && !c.replay && !tutDone()) setTimeout(() => startTutorial(), 600);
  sendPresence(true);
}

// ---------- câmera e renderização ----------
function csScale(Wd, Ht) { return Math.min(Ht, Wd * .75) / 360 * CS.cam.z * .62; }
function camTo(x, y, z, k = .05) { const c = CS.cam; c.x = lerp(c.x, x, k); c.y = lerp(c.y, y, k); if (z) c.z = lerp(c.z, z, k); }
function camSet(x, y, z) { Object.assign(CS.cam, { x, y, z: z || CS.cam.z }); }
function useScene(sc) { CS.scene = sc; CS.fx = []; CS.tint = sc.tint || null; }
function csRender(dt) {
  const cvs = $('cs3'), D = Math.min(2, devicePixelRatio || 1);
  const Wd = Math.round(scrW() * D), Ht = Math.round(scrH() * D);
  if (cvs.width !== Wd || cvs.height !== Ht) { cvs.width = Wd; cvs.height = Ht; }
  const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const sc = CS.scene; g.fillStyle = sc ? (sc.bg || '#000') : '#000'; g.fillRect(0, 0, Wd, Ht);
  CS.bars = lerp(CS.bars, sc && sc.noBars ? 0 : 1, .06);
  const barH = Math.round(Ht * .1 * CS.bars);
  if (sc && sc.draw) {
    const S = csScale(Wd, Ht);
    const sh = CS.shake > 0 ? (Math.random() - .5) * CS.shake : 0; CS.shake = Math.max(0, CS.shake - dt * 20);
    g.setTransform(S, 0, 0, S, Math.round(Wd / 2 - CS.cam.x * S + sh), Math.round(Ht / 2 - CS.cam.y * S));
    const tf = g.getTransform();
    sc.draw(g, CS.t, dt);
    if (!sc.fxTop) csFx(g, dt);
    if (sc.over) sc.over(g, CS.t, dt);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (sc.screen) sc.screen(g, Wd, Ht, CS.t);
    if (sc.fxTop) { g.setTransform(tf); csFx(g, dt); g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  // gradação de cor + vinheta
  if (CS.tint) { g.fillStyle = CS.tint; g.fillRect(0, 0, Wd, Ht); }
  const vg = g.createRadialGradient(Wd / 2, Ht / 2, Math.min(Wd, Ht) * .35, Wd / 2, Ht / 2, Math.max(Wd, Ht) * .75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, Wd, Ht);
  if (CS.flash > 0) { g.fillStyle = `rgba(255,255,255,${CS.flash})`; g.fillRect(0, 0, Wd, Ht); CS.flash = Math.max(0, CS.flash - dt * 1.6); }
  CS.fade = lerp(CS.fade, CS.fadeTo, .08); if (CS.fade > .005) { g.fillStyle = CS.fadeCol ? CS.fadeCol.replace('A', CS.fade) : `rgba(0,0,0,${CS.fade})`; g.fillRect(0, 0, Wd, Ht); }
  g.fillStyle = '#000'; g.fillRect(0, 0, Wd, barH); g.fillRect(0, Ht - barH, Wd, barH);
}
// ---------- partículas da cena ----------
function csFx(g, dt) {
  const fx = CS.fx;
  for (let i = fx.length - 1; i >= 0; i--) {
    const p = fx[i]; p.life -= dt; if (p.life <= 0) { if (p.k === 'rocket') fwBurst(p.x, p.y); fx.splice(i, 1); continue; }
    p.vy += (p.gr || 0) * dt; p.x += p.vx * dt + (p.sway ? Math.sin(CS.t * 2 + p.ph) * p.sway * dt : 0); p.y += p.vy * dt;
    const a = Math.min(1, p.life / (p.fadeT || .6));
    if (p.k === 'spark' || p.k === 'rocket' || p.k === 'glow') { g.globalCompositeOperation = 'lighter'; g.fillStyle = p.c; g.globalAlpha = a; g.fillRect(Math.round(p.x), Math.round(p.y), p.s || 2, p.s || 2); if (p.k !== 'glow') { g.globalAlpha = a * .25; g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, (p.s || 2) + 2, (p.s || 2) + 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    else if (p.k === 'drop') { g.globalAlpha = a; g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 7); g.globalAlpha = 1; }
    else if (p.k === 'heart') { g.globalAlpha = a; heart(g, p.x, p.y, p.s || 6, p.c || '#ff5c8a'); g.globalAlpha = 1; }
    else { g.globalAlpha = a; g.fillStyle = p.c; const w = p.s || 2, h = p.k === 'conf' ? Math.max(1, Math.abs(Math.sin(CS.t * 8 + p.ph)) * 3) : (p.s || 2); g.fillRect(Math.round(p.x), Math.round(p.y), w, h); g.globalAlpha = 1; }
  }
}
function petals(x0, x1, y0, n, cols) { for (let i = 0; i < n; i++) CS.fx.push({ k: 'petal', x: rnd(x0, x1), y: y0 - rnd(0, 260), vx: rnd(-6, 6), vy: rnd(10, 22), sway: 14, ph: rnd(0, 6), life: rnd(12, 26), c: pick(cols), s: 2 }); }
function confettiAt(x, y, n = 80) { for (let i = 0; i < n; i++) CS.fx.push({ k: 'conf', x, y, vx: rnd(-90, 90), vy: rnd(-150, -50), gr: 140, sway: 20, ph: rnd(0, 6), life: rnd(2, 4), fadeT: 1, c: pick(['#ff5c8a', '#ffcc33', '#4dd2ff', '#7bd65a', '#b794f4', '#ffffff']), s: 2 }); }
function heartsAt(x, y, n = 10) { for (let i = 0; i < n; i++) CS.fx.push({ k: 'heart', x: x + rnd(-10, 10), y, vx: rnd(-14, 14), vy: rnd(-40, -18), life: rnd(1.4, 2.4), fadeT: 1, s: rnd(4, 7), c: pick(['#ff5c8a', '#ff8fb5', '#e11d48']) }); }
function rocket(x, y0, y1) { CS.fx.push({ k: 'rocket', x, y: y0, vx: rnd(-8, 8), vy: -(y0 - y1) / 1.1, life: 1.1, c: '#ffe9a8', s: 2 }); for (let i = 0; i < 6; i++) CS.fx.push({ k: 'glow', x, y: y0 + i * 4, vx: 0, vy: -(y0 - y1) / 1.1 * .9, life: 1.1 - i * .05, c: '#ffb347', s: 1 }); }
function fwBurst(x, y) {
  const col = pick([['#ff5c8a', '#ffd1e0'], ['#ffcc33', '#fff3b0'], ['#4dd2ff', '#d0f4ff'], ['#7bd65a', '#e0ffd0'], ['#b794f4', '#efe3ff']]);
  const n = 46; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = rnd(50, 80); CS.fx.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gr: 40, life: rnd(1.2, 1.8), fadeT: 1, c: i % 3 ? col[0] : col[1], s: 2 }); }
  if (CS.shake !== undefined) CS.shake = 2;
}

// ---------- atores ----------
function actor(L, x, y, o = {}) { return Object.assign({ L, x, y, dir: 0, moving: false, s: 1, face: '', sit: false, sitPose: 0, hidden: false, bob: 0 }, o); }
function npcLook(id, extra) { return Object.assign({}, DEFLOOK.pietro, { beard: '' }, NPCS[id].look, extra || {}); }
function drawActor(g, a, t) {
  if (a.hidden) return;
  if (a.dog) { drawDog(g, a.x, a.y - a.bob, a.dog, a.dir, t, a.moving, a.sit); if (a.bow) { const sd = a.dog === 'salsicha', bx = a.x + (sd ? (a.dir === 1 ? -11 : a.dir === 2 ? 11 : 0) : 0), by = a.y - a.bob + (sd ? (a.dir === 0 ? -15 : a.dir === 3 ? -14 : -18) : -22); pxRect(g, bx - 4, by, 3, 3, '#111'); pxRect(g, bx + 1, by, 3, 3, '#111'); pxRect(g, bx - 1, by + 1, 2, 2, '#e11d48'); } return; }
  drawChar(g, a.x, a.y - a.bob, a.L, a.dir, t + (a.ph || 0), a.moving, a.s, { face: a.face, sit: a.sit, sitPose: a.sitPose });
  if (a.tears) drawTears(g, a, t);
}
function drawTears(g, a, t) {
  const k = charScale(a.s), ey = a.y - a.bob - 61 * k + TEAR_EY * k;
  const eyes = a.dir === 0 ? [-2.5, 2.5] : a.dir === 1 ? [-3.5] : a.dir === 2 ? [3.5] : [];
  for (const [i, ex] of eyes.entries()) { const x = Math.round(a.x + ex * k); for (let j = 0; j < 2; j++) { const p = ((t * 1.3 + i * .37 + j * .5) % 1); g.fillStyle = `rgba(150,215,255,${1 - p * .5})`; g.fillRect(x, Math.round(ey + 1 + p * 9 * k), Math.max(1, Math.round(k * .8)), Math.max(2, Math.round(2.2 * k))); } g.fillStyle = 'rgba(220,245,255,.9)'; g.fillRect(x, Math.round(ey), 1, 1); }
}
let TEAR_EY = 27;
function walkActor(a, tx, ty, sp, dt) {
  const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
  if (d < 1) { a.x = tx; a.y = ty; a.moving = false; return true; }
  const k = Math.min(d, sp * dt); a.x += dx / d * k; a.y += dy / d * k; a.moving = true;
  a.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); return false;
}
// deitado na cama: só a cabeça aparece sobre o travesseiro
function drawLying(g, L, x, y, s, face, rise = 0) {
  const sh = charSheet(L, face), k = charScale(s), h = 36 + rise * 12;
  g.imageSmoothingEnabled = false;
  g.drawImage(sh, 0, 2 * 64 + 4, 64, h, Math.round(x - 32 * k), Math.round(y - rise * 12), 64 * k, h * k);
}

// ---------- mapa real como cenário ----------
function drawMapScene(g, m, actors, t, opt = {}) {
  if (!staticCache[staticKey(m)]) buildStatic(m);
  g.imageSmoothingEnabled = false; g.drawImage(staticCache[staticKey(m)], 0, 0);
  if (!m.indoor) for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) { if (m.get(tx, ty) !== T.WATER) continue; const k = Math.sin(t * 1.5 + tx * .7 + ty * 1.3); g.fillStyle = `rgba(255,255,255,${.12 + k * .08})`; g.fillRect(tx * TS + 6 + Math.round(k * 4), ty * TS + 12, 10, 1); g.fillRect(tx * TS + 16 - Math.round(k * 3), ty * TS + 24, 8, 1); }
  const list = [];
  for (const o of m.objs) { if (o.noDraw || o.noCs || (o.cond && !o.cond()) || (opt.skip && opt.skip(o))) continue; const d = o.dyn ? o.dyn() : o; list.push({ y: o.floor ? -1e9 : d.y, f: () => o.draw(g, t) }); }
  if (m.chickens) for (const c of m.chickens) list.push({ y: c.y, f: () => drawChicken(g, c.x, c.y, t, c.f) });
  for (const a of actors) list.push({ y: a.y + (a.zy || 0), f: () => drawActor(g, a, t) });
  if (opt.extra) for (const e of opt.extra) list.push(e);
  list.sort((a, b) => a.y - b.y); for (const it of list) it.f();
}
// luz noturna: escurece e recorta halos nas luzes da cena
const _nightCv = document.createElement('canvas');
function nightOverlay(g, Wd, Ht, a, lights, col = '12,18,58') {
  if (_nightCv.width !== Wd || _nightCv.height !== Ht) { _nightCv.width = Wd; _nightCv.height = Ht; }
  const n = _nightCv.getContext('2d'); n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, Wd, Ht); n.fillStyle = `rgba(${col},${a})`; n.fillRect(0, 0, Wd, Ht);
  n.globalCompositeOperation = 'destination-out';
  const S = csScale(Wd, Ht), ox = Wd / 2 - CS.cam.x * S, oy = Ht / 2 - CS.cam.y * S;
  for (const [x, y, r, k] of lights) { const sx = ox + x * S, sy = oy + y * S, R = r * S; const gr = n.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = gr; n.fillRect(sx - R, sy - R, R * 2, R * 2); }
  g.drawImage(_nightCv, 0, 0);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, r, k, warm] of lights) { if (!warm) continue; const sx = ox + x * S, sy = oy + y * S, R = r * .6 * S; const gr = g.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, `rgba(255,190,110,${.22 * k})`); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(sx - R, sy - R, R * 2, R * 2); }
  g.globalCompositeOperation = 'source-over';
}

// ---------- igreja por dentro ----------
const CHW = 13 * TS, CHH = 21 * TS, CHX = CHW / 2;
let _churchCv = null;
function churchInterior() {
  if (_churchCv) return _churchCv;
  const c = document.createElement('canvas'); c.width = CHW; c.height = CHH; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  for (let y = 3; y < 21; y++) for (let x = 0; x < 13; x++) g.drawImage(ART.im.herring, 0, 32, 32, 32, x * TS, y * TS, 32, 32);
  // parede do fundo, alta, com lambri
  pxRect(g, 0, 0, CHW, 96, '#f3ecdc'); for (let x = 0; x < CHW; x += 8) pxRect(g, x, 0, 1, 70, 'rgba(0,0,0,.035)');
  pxRect(g, 0, 70, CHW, 26, '#8a5a35'); for (let x = 0; x < CHW; x += 16) { pxRect(g, x + 2, 74, 12, 18, '#9c6a40'); pxRect(g, x + 2, 74, 12, 1, '#b8834f'); }
  pxRect(g, 0, 68, CHW, 3, '#5c3a22'); pxRect(g, 0, 94, CHW, 3, '#3b2414'); pxRect(g, 0, 0, CHW, 4, '#c9b48a');
  // colunas laterais
  for (const x of [0, CHW - 16]) { pxRect(g, x, 0, 16, CHH, '#e6dcc6'); pxRect(g, x + (x ? 0 : 13), 0, 3, CHH, '#c9b796'); }
  // degraus do altar
  pxRect(g, CHX - 120, 97, 240, 46, '#d9d1c2'); pxRect(g, CHX - 120, 141, 240, 4, '#a89c88'); pxRect(g, CHX - 104, 97, 208, 30, '#e8e1d4'); pxRect(g, CHX - 104, 125, 208, 3, '#b5aa96');
  // tapete vermelho
  pxRect(g, CHX - 22, 126, 44, CHH - 126, '#9b1c2c'); pxRect(g, CHX - 20, 126, 40, CHH - 126, '#c22a3d'); pxRect(g, CHX - 22, 126, 2, CHH, '#e8b84a'); pxRect(g, CHX + 20, 126, 2, CHH, '#e8b84a');
  for (let y = 140; y < CHH; y += 22) pxRect(g, CHX - 1, y, 2, 6, '#e8b84a');
  _churchCv = c; return c;
}
function drawPew(g, x, y, w) {
  x = Math.round(x); y = Math.round(y);
  pxRect(g, x - 1, y - 15, w + 2, 16, '#3b2414'); pxRect(g, x, y - 14, w, 6, '#8a5a35'); pxRect(g, x, y - 14, w, 1, '#b5804c'); pxRect(g, x, y - 8, w, 8, '#6e4527');
  for (let i = 4; i < w; i += 18) pxRect(g, x + i, y - 7, 1, 6, '#4e3019');
  pxRect(g, x - 1, y - 18, 4, 18, '#3b2414'); pxRect(g, x + w - 3, y - 18, 4, 18, '#3b2414');
}
function drawCandle(g, x, y, t, h = 14) { pxRect(g, x - 2, y - h, 4, h, '#f8f1dc'); pxRect(g, x - 2, y - h, 1, h, '#fffaf0'); const f = Math.sin(t * 12 + x) > 0 ? 1 : 0; pxRect(g, x - 1, y - h - 4 - f, 2, 4 + f, '#ffb52e'); pxRect(g, x, y - h - 3, 1, 2, '#fff1a8'); }
function churchScene(opt = {}) {
  const P = actor(opt.pL || LOOKS.pietro, CHX + 16, 150, { dir: 0, s: HEIGHT.pietro });
  const A = actor(opt.aL || LOOKS.ana, CHX - 16, 150, { dir: 0, s: HEIGHT.ana });
  const PR = actor(npcLook('padre', { top: 'terno', topC: '#f4f1ea' }), CHX, 118, { dir: 0, s: 1.05 });
  const guests = [];
  const gl = ['cida', 'lucia', 'ze', 'marcos', 'tico', 'vale', 'hana', 'neide'];
  let gi = 0;
  const named = gl.concat(typeof STORY_IDS !== 'undefined' ? STORY_IDS : []); let fi = 0;
  for (let r = 0; r < 6; r++) for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    if (r === 5 && hash(k, side, 7) < .35) continue;
    const x = side < 0 ? 40 + k * 38 : CHX + 54 + k * 38, y = 220 + r * 64 - 2;
    const useNamed = (r + k + (side > 0 ? 1 : 0)) % 3 === 0 && gi < named.length;
    const L = useNamed ? npcLook(named[gi]) : (typeof fillerLook === 'function' ? fillerLook(900 + fi++, { fancy: 1 }) : npcLook(gl[fi++ % gl.length]));
    const sz = useNamed ? (NPCS[named[gi]].s || 1) : (L.kid ? .72 : .92 + hash(fi, 3) * .14); if (useNamed) gi++;
    guests.push(actor(typeof sitSafe === 'function' ? sitSafe(L) : L, x + (hash(r, k, side + 5) - .5) * 6, y, { dir: 3, s: sz, sit: true, sitPose: 0, ph: gi + fi }));
  }
  const actors = [P, A, PR, ...guests];
  const sc = {
    bg: '#2a1d16', P, A, PR, guests, actors,
    draw(g, t) {
      g.drawImage(churchInterior(), 0, 0);
      // vitrais com luz
      for (const [x, s] of [[CHX - 120, .9], [CHX - 58, 1], [CHX + 58, 1], [CHX + 120, .9]]) spr(g, 'stained', x, 66, .5, 1, s);
      g.globalCompositeOperation = 'lighter';
      for (const [x, c] of [[CHX - 120, '255,120,160'], [CHX - 58, '120,170,255'], [CHX + 58, '255,210,120'], [CHX + 120, '160,255,170']]) { const gr = g.createLinearGradient(x, 66, x + 30, 260); gr.addColorStop(0, `rgba(${c},.16)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 14, 66); g.lineTo(x + 14, 66); g.lineTo(x + 70, 280); g.lineTo(x + 10, 280); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      // cruz e altar
      pxRect(g, CHX - 3, 10, 6, 44, '#c99a2e'); pxRect(g, CHX - 15, 20, 30, 6, '#c99a2e'); pxRect(g, CHX - 2, 10, 2, 44, '#f3d27a'); pxRect(g, CHX - 15, 20, 30, 2, '#f3d27a');
      pxRect(g, CHX - 34, 86, 68, 22, '#3b2414'); pxRect(g, CHX - 33, 86, 66, 20, '#fbf7ee'); pxRect(g, CHX - 33, 86, 66, 4, '#e8b84a'); pxRect(g, CHX - 6, 92, 12, 12, '#e8b84a'); pxRect(g, CHX - 1, 93, 2, 10, '#fff1a8'); pxRect(g, CHX - 4, 96, 8, 2, '#fff1a8');
      for (const x of [CHX - 28, CHX - 20, CHX + 20, CHX + 28]) drawCandle(g, x, 88, t, x % 2 ? 10 : 14);
      for (const [x, s] of [[CHX - 96, 1], [CHX + 96, 1]]) { spr(g, 'plantPot', x, 136, .5, 1, .9); }
      for (const x of [CHX - 56, CHX + 56]) { spr(g, 'flowers' + (x < CHX ? 0 : 1), x, 128); spr(g, 'flowers2', x + (x < CHX ? -14 : 14), 132); }
      spr(g, 'vaseFl', CHX - 40, 108, .5, 1, 1.1); spr(g, 'vaseFl', CHX + 40, 108, .5, 1, 1.1);
      // bancos e convidados (bancos na frente de quem está sentado)
      const list = [];
      for (let r = 0; r < 6; r++) for (const side of [-1, 1]) { const y = 226 + r * 64, x = side < 0 ? 22 : CHX + 30; list.push({ y: y + 1, f: () => drawPew(g, x, y, CHX - 52) }); }
      for (const a of actors) list.push({ y: a.y, f: () => drawActor(g, a, t) });
      if (sc.dog) list.push({ y: sc.dog.y, f: () => drawActor(g, sc.dog, t) });
      list.sort((a, b) => a.y - b.y); for (const it of list) it.f();
      // laços nos bancos
      for (let r = 0; r < 6; r++) for (const x of [CHX - 26, CHX + 26]) { const y = 212 + r * 64; pxRect(g, x - 4, y, 8, 5, '#fff'); pxRect(g, x - 1, y + 4, 2, 7, '#ffd1e8'); }
    }
  };
  return sc;
}

// ---------- cenas no mapa ----------
function mapScene(m, actors, o = {}) {
  return Object.assign({ bg: m.indoor ? '#1b1020' : '#2f6a3a', actors, draw(g, t) { drawMapScene(g, m, this.actors, t, this.opt || {}); if (this.after) this.after(g, t); } }, o);
}
// bolo, faixa e balões de festa
function drawCake(g, x, y, t) {
  x = Math.round(x); y = Math.round(y);
  pxRect(g, x - 18, y - 4, 36, 4, '#d1d5db'); pxRect(g, x - 14, y - 18, 28, 14, '#3b2414'); pxRect(g, x - 13, y - 17, 26, 13, '#ffe4f0'); pxRect(g, x - 13, y - 17, 26, 3, '#ff8fb5');
  for (let i = 0; i < 6; i++) pxRect(g, x - 12 + i * 5, y - 14, 2, 2, '#ff5c8a');
  pxRect(g, x - 9, y - 27, 18, 9, '#3b2414'); pxRect(g, x - 8, y - 26, 16, 8, '#fff7fb'); pxRect(g, x - 8, y - 26, 16, 2, '#ff8fb5');
  for (const cx of [x - 4, x + 3]) drawCandle(g, cx, y - 26, t, 7);
}
function drawBanner(g, x0, x1, y, t, txt) {
  const n = 12;
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, sag = Math.sin(Math.PI * (i + .5) / n) * 10; const c = ['#ff5c8a', '#ffcc33', '#4dd2ff', '#7bd65a', '#b794f4'][i % 5]; g.fillStyle = c; g.beginPath(); g.moveTo(x - 7, y + sag); g.lineTo(x + 7, y + sag); g.lineTo(x, y + sag + 12); g.fill(); }
  g.strokeStyle = '#5c3a22'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = x0 + (x1 - x0) * i / 20; g.lineTo(x, y + Math.sin(Math.PI * i / 20) * 10); } g.stroke();
  plaque(g, (x0 + x1) / 2, y + 30, txt, 10);
}
function drawBalloon(g, x, y, t, c, i) { const bx = Math.round(x + Math.sin(t * 1.3 + i) * 2), by = Math.round(y + Math.sin(t * 1.7 + i) * 3); g.strokeStyle = 'rgba(80,60,50,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by + 8); g.lineTo(bx + Math.sin(t + i) * 2, by + 34); g.stroke(); g.fillStyle = c; ell(g, bx, by, 7, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(bx - 4, by - 5, 2, 3); pxRect(g, bx - 1, by + 8, 3, 2, c); }

// ===================== ROTEIROS =====================
function wedLooks() {
  return {
    p: Object.assign(clone(LOOKS.pietro), { top: 'terno', topC: '#1f2937', pat: 'lisa', bot: 'social', botC: '#1f2937', shoe: 'tenis', shoeC: '#111111', hat: '' }),
    a: Object.assign(clone(LOOKS.ana), { gl: '', top: 'noiva', topC: '#fffdf8', pat: 'lisa', hat: 'tiara', hatC: '#ffffff', shoe: 'salto', shoeC: '#ffffff' })
  };
}
const CUTS = {
  wedding() {
    const { p: pl, a: al } = wedLooks();
    const T_ = MAPS.town, chx = 8 * TS, chy = 10 * TS;
    // fora da igreja
    const outside = mapScene(T_, ['cida', 'lucia', 'ze', 'marcos', 'tico', 'neide'].map((id, i) => actor(npcLook(id), chx - 80 + i * 32, chy + 40 + (i % 2) * 10, { dir: 3, s: NPCS[id].s, ph: i })).concat(Array.from({ length: 22 }, (_, i) => actor(fillerLook(700 + i, { fancy: 1 }), chx - 150 + (i % 11) * 30 + (hash(i, 2) - .5) * 10, chy + 70 + Math.floor(i / 11) * 22 + hash(i, 3) * 8, { dir: 3, s: .92 + hash(i, 4) * .12, ph: i + 7 }))));
    const C = churchScene({ pL: pl, aL: al }); const { P, A, PR } = C;
    A.x = CHX; A.y = CHH + 30; A.dir = 3; P.x = CHX + 16;
    const dog = actor(null, CHX + 58, 162, { dog: myDogBreed(), dir: 1, bow: true, sit: true }); C.dog = dog;
    const lookAt = (who) => { for (const gu of C.guests) gu.dir = 3; };
    const idle = (t) => { P.bob = 0; };
    let kiss = 0;
    return [
      { enter: () => { useScene(outside); camSet(chx, chy - 60, 1.4); CS.fade = 1; CS.fadeTo = 0; petals(chx - 200, chx + 200, chy - 200, 90, ['#ffffff', '#ffd1e8', '#ff9ecf']); }, big: '2030', auto: 3.2, upd: (st) => camTo(chx, chy - 20, 1.7, .012) },
      { sp: 'narr', txt: 'Vila Aurora, um sábado de sol. A igrejinha enfeitada de flores brancas e a vila inteira esperando na porta.', upd: (st) => camTo(chx, chy + 10, 2.1, .02) },
      { enter: () => { useScene(C); camSet(CHX + 16, 130, 4.2); CS.fade = 1; CS.fadeTo = 0; petals(0, CHW, 0, 60, ['#ffffff', '#ffd1e8']); }, sp: 'narr', txt: 'Lá dentro, o Pietro espera no altar. As mãos não param quietas.', upd: (st, dt, t) => { P.dir = Math.floor(t * 1.5) % 4 === 1 ? 1 : 0; camTo(CHX + 16, 128, 4.4, .02); } },
      { sp: 'narr', txt: 'A igreja está lotada. Família, amigos de infância, a turma da igreja e a vila inteira. Não sobrou um lugar vazio, e teve gente assistindo em pé lá no fundo.', enter: () => { camSet(CHX, 420, 1.25); }, upd: () => camTo(CHX, 330, 1.45, .012) },
      { sp: 'narr', txt: 'As portas se abrem. A Ana Julia entra de branco, com os cachos soltos e um buquê de rosas brancas.', minT: 1.5, enter: () => { P.dir = 0; CS.flash = .5; }, upd: (st, dt) => { const done = walkActor(A, A.y > 160 ? CHX : CHX - 16, 150, 34, dt); if (done) A.dir = 0; camTo(A.x, A.y - 40, 2.6, .05); } },
      { sp: 'narr', txt: 'E o Pietro, que tinha jurado que não ia chorar, chora antes mesmo dela chegar no altar.', enter: () => { A.x = CHX - 16; A.y = 150; A.moving = false; A.dir = 0; P.dir = 0; P.tears = 1; }, upd: () => camTo(CHX + 16, 124, 6, .04) },
      { sp: 'ana', txt: '(baixinho) Você prometeu que não ia chorar...', enter: () => { A.dir = 2; A.face = 'happy'; P.dir = 1; }, upd: () => camTo(CHX - 4, 126, 5.4, .05) },
      { sp: 'pietro', txt: '(baixinho) Eu prometi um monte de coisa. Essa foi a única que eu não consegui cumprir.', enter: () => { P.face = 'happy'; A.face = 'blush'; }, upd: () => camTo(CHX + 8, 126, 5.4, .05) },
      { sp: 'padre', txt: 'Queridos amigos, estamos aqui reunidos para celebrar, diante de Deus, o amor de Pietro e Ana Julia.', enter: () => { P.dir = A.dir = 3; P.face = A.face = ''; }, upd: () => camTo(CHX, 118, 3.6, .04) },
      { sp: 'padre', txt: 'O amor é paciente, o amor é bondoso. Tudo desculpa, tudo crê, tudo espera, tudo suporta. O amor jamais passará.', upd: () => camTo(CHX, 112, 4.2, .03) },
      { sp: 'pietro', txt: 'Eu, Pietro, te recebo, Ana Julia, por minha esposa, e prometo ser-te fiel, amar-te e respeitar-te, na alegria e na tristeza, na saúde e na doença, todos os dias da nossa vida.', enter: () => { P.dir = 1; A.dir = 2; }, upd: () => camTo(CHX + 10, 126, 5.6, .04) },
      { sp: 'pietro', txt: 'E prometo ser a sua casa em qualquer lugar do mundo. Segurar a sua mão nos dias bons e principalmente nos difíceis. E te escolher de novo, todo dia, pelo resto da minha vida.', upd: () => camTo(CHX + 10, 126, 5.8, .02) },
      { sp: 'ana', txt: 'Eu, Ana Julia, te recebo, Pietro, por meu esposo, e prometo ser-te fiel, amar-te e respeitar-te, na alegria e na tristeza, na saúde e na doença, todos os dias da nossa vida.', enter: () => { A.face = 'happy'; }, upd: () => camTo(CHX - 10, 128, 5.6, .04) },
      { sp: 'ana', txt: 'Prometo rir com você, rezar com você e sonhar com você. Ter paciência nos dias difíceis e lembrar, todo dia, por que eu disse sim. Você é a resposta das minhas orações.', enter: () => { A.tears = 1; }, upd: () => camTo(CHX - 10, 128, 5.8, .02) },
      { sp: 'narr', txt: 'Eles trocam as alianças. As mãos do Pietro tremem tanto que a igreja inteira sorri junto.', enter: () => { P.face = A.face = 'happy'; }, upd: (st, dt) => { camTo(CHX, 128, 6.4, .03); if (Math.random() < dt * 4) CS.fx.push({ k: 'glow', x: CHX + rnd(-4, 4), y: 118 + rnd(-3, 3), vx: 0, vy: -8, life: .8, c: '#ffe9a8', s: 1 }); } },
      { sp: 'padre', txt: 'O que Deus uniu, o homem não separa. Eu vos declaro marido e mulher. Pietro, pode beijar a noiva.', enter: () => { P.face = A.face = ''; PR.face = 'happy'; P.dir = A.dir = 3; }, upd: () => camTo(CHX, 128, 3.4, .04) },
      { big: 'Sim!', auto: 5, enter: () => { kiss = 0; P.dir = 1; A.dir = 2; }, upd: (st, dt) => { kiss = Math.min(1, st / 1.2); P.x = lerp(CHX + 16, CHX + 9, kiss); A.x = lerp(CHX - 16, CHX - 9, kiss); P.face = A.face = 'closed'; camTo(CHX, 128, 6, .03); if (st > 1.2 && !C.kissed) { C.kissed = 1; CS.flash = .7; heartsAt(CHX, 110, 16); confettiAt(CHX, 60, 120); for (const gu of C.guests) gu.sit = false; } for (const [i, gu] of C.guests.entries()) gu.bob = C.kissed ? Math.abs(Math.sin(st * 8 + i)) * 4 : 0; } },
      { sp: 'narr', txt: 'Pétalas, aplausos e lágrimas de alegria. O Paçoca, de gravatinha, foi o primeiro a correr pro altar.', enter: () => { P.face = A.face = 'happy'; P.dir = A.dir = 0; dog.sit = false; dog.moving = true; dog.dir = 1; }, upd: (st, dt, t) => { if (walkActor(dog, CHX + 30, 156, 40, dt)) { dog.moving = false; dog.dir = 0; dog.bob = Math.abs(Math.sin(t * 9)) * 4; } for (const [i, gu] of C.guests.entries()) gu.bob = Math.abs(Math.sin(t * 7 + i)) * 3; if (Math.random() < dt * 3) confettiAt(rnd(40, CHW - 40), 40, 12); camTo(CHX + 10, 160, 3.2, .03); } },
      { enter: () => {
          const F = MAPS.farm, hx = 22 * TS + 16, hy = 11 * TS;
          const p2 = actor(pl, hx + 14, 31 * TS, { dir: 3, s: HEIGHT.pietro }), a2 = actor(al, hx - 14, 31 * TS, { dir: 3, s: HEIGHT.ana }), d2 = actor(null, hx + 40, 31 * TS + 20, { dog: myDogBreed(), dir: 3, bow: true });
          const sc = mapScene(F, [p2, a2, d2], { tint: 'rgba(255,130,60,.16)', p2, a2, d2, opt: { skip: o => o.tree && false } });
          useScene(sc); camSet(hx, 26 * TS, 1.6); CS.fade = 1; CS.fadeTo = 0; petals(hx - 300, hx + 300, 20 * TS, 80, ['#ffffff', '#ffd1e8', '#ffcc33']);
        }, big: 'Sítio Sonho Nosso', auto: 3.5, upd: (st, dt) => { const s = CS.scene; walkActor(s.p2, s.p2.x, 15 * TS, 40, dt); walkActor(s.a2, s.a2.x, 15 * TS, 40, dt); walkActor(s.d2, s.d2.x, 15 * TS + 16, 44, dt); camTo(s.p2.x - 14, s.p2.y - 60, 1.9, .03); } },
      { sp: 'narr', txt: 'E assim começou a vida dos dois no Sítio Sonho Nosso. Uma vida tão bonita que parecia um sonho.', upd: (st, dt) => { const s = CS.scene; walkActor(s.p2, s.p2.x, 12 * TS, 40, dt); walkActor(s.a2, s.a2.x, 12 * TS, 40, dt); walkActor(s.d2, s.d2.x, 12 * TS + 16, 44, dt); if (s.p2.y <= 12 * TS + 1) { s.p2.dir = 1; s.a2.dir = 2; s.a2.face = s.p2.face = 'happy'; } camTo(22 * TS + 16, 10 * TS, 2, .02); } }
    ];
  },
  ending() {
    const H = MAPS.house, bx = tc(5), by = TS + 6, bs = 1.2;
    const bedLight = [[bx + 60, by + 30, 70, .9, 1]];
    const bedScene = (Lp, La, o = {}) => Object.assign({
      bg: '#120c18', fp: '', fa: '', rise: 0,
      draw(g, t) {
        drawMapScene(g, H, [], t, { skip: o => o.label === 'Cama' });
        spr(g, 'bed', bx, by, .5, 0, bs);
        drawLying(g, Lp, bx + 14, by + 14, HEIGHT.pietro * .9, this.fp, this.rise);
        drawLying(g, La, bx - 14, by + 16, HEIGHT.ana * .9, this.fa, this.rise);
        spr(g, 'blanket', bx, by + 44 * bs, .5, 0, bs * .97);
      }
    }, o);
    const night = (k) => function (g, Wd, Ht) { nightOverlay(g, Wd, Ht, k, bedLight); };
    // quartos separados (tela dividida)
    const split = {
      bg: '#05070f', sun: 0, riseP: 0, riseA: 0, noBars: false,
      draw(g, t) {
        const half = (side, L, s, rise, wall) => {
          g.save(); g.beginPath(); g.rect(side < 0 ? bx - 140 : bx + 60, by - 60, 200, 230); g.clip();
          const ox = side < 0 ? -100 : 100; g.translate(ox, 0);
          drawMapScene(g, H, [], t, { skip: o => o.label === 'Cama' });
          g.fillStyle = wall; g.fillRect(bx - 200, by - 80, 400, 300);
          spr(g, 'bed', bx, by, .5, 0, bs);
          drawLying(g, L, bx, by + 14, s * .9, rise > .5 ? 'happy' : (this.sun < .3 ? 'closed' : ''), rise);
          spr(g, side < 0 ? 'blanket' : 'blanket2', bx, by + 44 * bs, .5, 0, bs * .97);
          // celular com a chamada aberta
          const px = bx + 52, py = by + 40; spr(g, 'endtable', px, py + 18, .5, 1, 1); pxRect(g, px - 5, py - 12, 10, 14, '#111'); const on = .6 + Math.sin(t * 3) * .2; g.fillStyle = `rgba(120,200,255,${on})`; g.fillRect(px - 4, py - 11, 8, 11); pxRect(g, px - 2, py - 8, 4, 4, side < 0 ? '#ff8fb5' : '#7fb2ff');
          g.restore();
        };
        half(-1, LOOKS.pietro, HEIGHT.pietro, this.riseP, 'rgba(120,170,210,.12)');
        half(1, LOOKS.ana, HEIGHT.ana, this.riseA, 'rgba(240,150,190,.12)');
        pxRect(g, bx + 58, by - 60, 4, 240, '#05070f');
      },
      screen(g, Wd, Ht) {
        const k = this.sun; const S = csScale(Wd, Ht), ox = Wd / 2 - CS.cam.x * S, oy = Ht / 2 - CS.cam.y * S;
        nightOverlay(g, Wd, Ht, .62 * (1 - k), [[bx - 48, by + 80, 50, .8, 1], [bx + 152, by + 80, 50, .8, 1]]);
        if (k > 0) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = `rgba(255,160,80,${k * .55})`; g.fillRect(0, 0, Wd, Ht); g.globalCompositeOperation = 'source-over'; }
        g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `600 ${Math.round(14 * Ht / 700)}px Inter, sans-serif`; g.textAlign = 'center';
        g.fillText('Em ligação · ' + Math.floor(7 + CS.t / 60) + 'h ' + (42 + Math.floor(CS.t) % 18) + 'min', ox + (bx + 60) * S, oy + (by - 40) * S);
      }
    };
    const white = { bg: '#fffaf2', noBars: true, draw() { } };
    const black = { bg: '#0b0b14', draw() { } };
    return [
      { enter: () => { const s = bedScene(LOOKS.pietro, LOOKS.ana); s.screen = night(.6); useScene(s); camSet(bx, by + 40, 2.2); CS.fade = 1; CS.fadeTo = 0; }, sp: 'narr', txt: 'Naquela noite, os dois deitaram juntinhos na cama do sítio. O gato tinha razão: estava na hora.', upd: () => camTo(bx, by + 50, 3, .01) },
      { sp: 'pietro', txt: 'Boa noite, Piquituxa.', enter: () => { CS.scene.fp = 'happy'; }, upd: () => camTo(bx + 12, by + 40, 4.2, .04) },
      { sp: 'ana', txt: 'Boa noite, Neco. Me acorda se você sumir.', enter: () => { CS.scene.fa = 'blush'; }, upd: () => camTo(bx - 12, by + 40, 4.2, .04) },
      { big: '...', auto: 2.8, minT: 1, enter: () => { CS.scene.fp = CS.scene.fa = 'closed'; CS.fadeTo = 1; }, upd: () => camTo(bx, by + 44, 5, .01) },
      { enter: () => { useScene(split); camSet(bx + 60, by + 60, 1.5); CS.fade = 1; CS.fadeTo = 0; }, sp: 'narr', txt: 'Dois quartos. Duas casas. Uma chamada de vídeo que ficou aberta a noite inteira.', upd: () => camTo(bx + 60, by + 60, 1.8, .01) },
      { sp: 'narr', txt: 'Em ligação: 7 horas e 42 minutos. Eles dormiram juntos, cada um no seu travesseiro.', upd: () => camTo(bx - 40, by + 50, 3.2, .03) },
      { sp: 'narr', txt: 'E então, o sol.', auto: 4, upd: (st, dt) => { split.sun = Math.min(1, split.sun + dt * .3); camTo(bx + 60, by + 60, 1.8, .02); } },
      { sp: 'pietro', txt: '...Piquituxa? Você tá aí?', upd: (st, dt) => { split.sun = Math.min(1, split.sun + dt * .3); split.riseP = Math.min(1, split.riseP + dt * .8); camTo(bx - 40, by + 40, 3.6, .04); } },
      { sp: 'ana', txt: 'Tô... Neco, eu sonhei com a gente. Numa fazenda.', upd: (st, dt) => { split.sun = 1; split.riseA = Math.min(1, split.riseA + dt * .8); camTo(bx + 160, by + 40, 3.6, .04); } },
      { sp: 'pietro', txt: 'Com um salsichinha malhado? E um gato que falava?', upd: () => camTo(bx - 40, by + 40, 3.6, .04) },
      { sp: 'ana', txt: 'E a gente se casando num altar cheio de flores... e você chorando no altar antes de eu chegar.', upd: () => camTo(bx + 160, by + 40, 3.6, .04) },
      { sp: 'pietro', txt: 'A gente sonhou o mesmo sonho.', upd: () => camTo(bx + 60, by + 60, 2, .03) },
      { sp: 'ana', txt: 'Então não foi só um sonho. Foi um plano.', upd: () => camTo(bx + 60, by + 56, 2.3, .02) },
      { big: 'Isso é o agora.', dark: true, auto: 5, minT: 2, enter: () => { useScene(white); CS.flash = 1; } },
      { big: '5 anos depois...', auto: 3.5, minT: 1.5, enter: () => { useScene(black); } },
      { enter: () => {
          const prev = W.after; W.after = 1; CS.restore.push(() => { W.after = prev; for (const k in staticCache) delete staticCache[k]; });
          for (const k in staticCache) delete staticCache[k];
          const F = MAPS.farm, hx = 22 * TS + 16, hy = 12 * TS;
          const p3 = actor(LOOKS.pietro, hx + 14, hy, { dir: 0, s: HEIGHT.pietro, face: 'happy' }), a3 = actor(LOOKS.ana, hx - 14, hy, { dir: 0, s: HEIGHT.ana, face: 'happy' });
          const ds = Object.values(W.dogs || {}).slice(0, 5).map((d, i) => actor(null, hx - 60 + i * 30, hy + 30 + (i % 2) * 10, { dog: d.breed, dir: 0, sit: true }));
          const sc = mapScene(F, [p3, a3, ...ds], { bg: '#0b1433', fwT: 0, fxTop: true, screen(g, Wd, Ht) { nightOverlay(g, Wd, Ht, .55, [[hx, hy - 20, 90, .8, 1], ...F.lights.map(([x, y]) => [x, y, 70, .9, 1])]); } });
          useScene(sc); camSet(hx, hy - 90, 1.6); CS.fade = 1; CS.fadeTo = 0;
        }, big: 'O sonho virou vida.', auto: 4, upd: (st, dt) => { csFireworks(dt, 22 * TS + 16, 12 * TS); camTo(22 * TS + 16, 12 * TS - 120, 1.3, .01); } },
      { sp: 'narr', txt: 'Agora a vida no Sítio Sonho Nosso não tem fim: novas missões todo dia, novas viagens, novos sonhos. Continua...', upd: (st, dt) => { csFireworks(dt, 22 * TS + 16, 12 * TS); camTo(22 * TS + 16, 12 * TS - 110, 1.4, .008); } }
    ];
  },
  credits() {
    const F = MAPS.farm, x0 = 6 * TS, x1 = 40 * TS, y = 18 * TS;
    const P = actor(LOOKS.pietro, 22 * TS + 30, 12 * TS, { dir: 0, s: HEIGHT.pietro }), A = actor(LOOKS.ana, 22 * TS + 2, 12 * TS, { dir: 0, s: HEIGHT.ana });
    const lines = CREDITS_LINES;
    const sc = mapScene(F, [P, A], { tint: 'rgba(255,120,60,.14)', screen(g, Wd, Ht, t) {
      g.fillStyle = 'rgba(8,10,24,.55)'; g.fillRect(0, 0, Wd, Ht);
      const fs = Math.round(Ht / 34), lh = fs * 1.55, off = Ht - (CS.st * Ht / 16);
      g.textAlign = 'center';
      lines.forEach((l, i) => { const yy = off + i * lh; if (yy < -lh || yy > Ht + lh) return; const big = l.startsWith('#'); const txt = big ? l.slice(1).trim() : l; g.font = (big ? '700 ' + Math.round(fs * 1.25) : '500 ' + fs) + 'px Inter, sans-serif'; g.fillStyle = big ? '#ffcc66' : '#fff'; g.fillText(txt, Wd / 2, yy); });
      if (off + lines.length * lh < Ht * .45 && CS.shots[CS.i] && !CS.endT) CS.endT = CS.st;
    } });
    return [{ enter: () => { useScene(sc); camSet(x0, y, 1.5); CS.fade = 1; CS.fadeTo = 0; }, upd: (st, dt) => { camTo(x0 + (x1 - x0) * Math.min(1, st / 70), y - 60, 1.6, .02); if (CS.endT && st > CS.endT + 2) csNext(); }, minT: 0 }];
  },
  partyAna() { return partyShots('ana'); },
  partyPi() { return partyShots('pietro'); },
  vows() {
    const C = churchScene(); const { P, A, PR } = C; P.dir = 1; A.dir = 2;
    C.tint = 'rgba(255,140,80,.12)';
    return [
      { enter: () => { useScene(C); camSet(CHX, 128, 3.2); CS.fade = 1; CS.fadeTo = 0; petals(0, CHW, 0, 70, ['#ffffff', '#ffd1e8']); }, sp: 'padre', txt: 'Cinco anos depois, cá estão vocês de novo. Querem renovar os votos?', upd: () => camTo(CHX, 124, 3.8, .02) },
      { sp: 'pietro', txt: 'Quero. Eu escolheria você em qualquer sonho e em qualquer agora.', enter: () => { P.face = 'happy'; }, upd: () => camTo(CHX + 10, 126, 5, .04) },
      { sp: 'ana', txt: 'E eu escolheria você até acordada. Principalmente acordada.', enter: () => { A.face = 'blush'; }, upd: () => camTo(CHX - 10, 128, 5, .04) },
      { big: 'Para sempre.', auto: 4.5, enter: () => { CS.flash = .6; heartsAt(CHX, 110, 16); confettiAt(CHX, 60, 120); P.face = A.face = 'closed'; P.x -= 6; A.x += 6; }, upd: () => camTo(CHX, 126, 5.6, .03) }
    ];
  }
};
function csFireworks(dt, cx, cy) { const s = CS.scene; s.fwT = (s.fwT || 0) - dt; if (s.fwT <= 0) { s.fwT = rnd(.35, .9); rocket(cx + rnd(-200, 200), cy - 40, cy - rnd(170, 250)); } }
function partyShots(who) {
  const H = MAPS.house, other = who === 'ana' ? 'pietro' : 'ana';
  const B = actor(LOOKS[who], tc(12), tc(17), { dir: 3, s: HEIGHT[who] });
  const O = actor(LOOKS[other], tc(6), tc(14), { dir: 0, s: HEIGHT[other], face: 'happy' });
  const gs = ['cida', 'lucia', 'ze', 'marcos', 'tico', 'vale'].map((k, i) => actor(npcLook(k, { hat: 'gorro', hatC: ['#ff5c8a', '#ffcc33', '#4dd2ff', '#7bd65a', '#b794f4', '#f97316'][i] }), tc(2 + i * 1.6), tc(11) + (i % 2) * 14, { dir: 0, s: NPCS[k].s, ph: i }));
  const balloons = []; for (let i = 0; i < 14; i++) balloons.push([tc(1) + i * 26 + hash(i, 1) * 10, tc(9) + 8 + hash(i, 2) * 12, ['#ff5c8a', '#ffcc33', '#4dd2ff', '#7bd65a', '#b794f4'][i % 5]]);
  const sc = mapScene(H, [B, O, ...gs], {
    tint: 'rgba(255,200,120,.06)',
    opt: { extra: [{ y: tc(15) + 10, f: () => { spr(cvG(), 'tableRound', tc(4), tc(15) + 12, .5, 1, 1); drawCake(cvG(), tc(4), tc(15) - 2, CS.t); } }] },
    after(g, t) { for (const [i, b] of balloons.entries()) drawBalloon(g, b[0], b[1], t, b[2], i); drawBanner(g, tc(2), tc(12), tc(8) + 12, t, who === 'ana' ? 'Feliz aniversário, Ana Julia!' : 'Feliz aniversário, Pietro!'); }
  });
  let cvGg = null; function cvG() { return cvGg; }
  const baseDraw = sc.draw; sc.draw = function (g, t) { cvGg = g; baseDraw.call(this, g, t); };
  const cheer = (st) => { for (const [i, g] of gs.entries()) g.bob = Math.abs(Math.sin(st * 7 + i)) * 4; };
  const lines = who === 'ana' ? [
    ['narr', 'A Ana Julia entra na sala achando que é um dia comum...'],
    ['ana', 'NECO! Você fez isso tudo?!'],
    ['pietro', 'Combinei com a vila inteira. A Dona Cida guardou segredo, acredita?'],
    ['cida', 'Quase contei três vezes!'],
    ['ze', 'E tem pão, carne e queijo pra todo mundo!'],
    ['pietro', 'Feliz aniversário, Piquituxa. Faz um pedido.'],
    ['ana', 'Eu já tenho tudo que eu pedi. Mas aceito o bolo.']
  ] : [
    ['narr', 'O Pietro entra na sala sentindo cheiro de churrasco...'],
    ['pietro', 'Piquituxa... isso é um carro de F1 na nossa sala?!'],
    ['ana', 'De brinquedo, calma! Mas a camisa é oficial.'],
    ['marcos', 'Parabéns, Pietro! Depois tem pelada na quadra!'],
    ['ana', 'Feliz aniversário, meu engenheiro. Faz um pedido.'],
    ['pietro', 'Pedido feito: mais mil aniversários com você.']
  ];
  const shots = [
    { enter: () => { useScene(sc); camSet(tc(10), tc(15), 2.4); CS.fade = 1; CS.fadeTo = 0; CS.fadeCol = 'rgba(0,0,0,A)'; }, sp: lines[0][0], txt: lines[0][1], minT: 1, upd: (st, dt) => { walkActor(B, tc(8), tc(14) + 6, 34, dt); camTo(B.x, B.y - 30, 3, .04); } },
    { big: 'SURPRESAAA!', auto: 3, enter: () => { B.x = tc(8); B.y = tc(14) + 6; B.moving = false; B.dir = 1; B.face = 'happy'; CS.flash = .8; confettiAt(tc(7), tc(10), 140); }, upd: (st) => { cheer(st); B.bob = Math.abs(Math.sin(st * 9)) * 5 * Math.max(0, 1 - st / 2); camTo(tc(7), tc(12), 2.2, .05); } }
  ];
  for (let i = 1; i < lines.length; i++) shots.push({ sp: lines[i][0], txt: lines[i][1], upd: (st, dt, t) => { cheer(t); const npc = NPCS[lines[i][0]] ? gs[['cida', 'lucia', 'ze', 'marcos', 'tico', 'vale'].indexOf(lines[i][0])] : null; const tg = lines[i][0] === who ? B : lines[i][0] === other ? O : npc; if (tg) camTo(tg.x, tg.y - 34, 4, .05); else camTo(tc(7), tc(12), 2.4, .04); } });
  shots.push({ big: 'Parabéns!', auto: 4.5, enter: () => { CS.flash = .5; confettiAt(tc(4), tc(13), 160); heartsAt(tc(4), tc(14), 14); }, upd: (st, dt, t) => { cheer(t); camTo(tc(5), tc(13), 2.6, .03); } });
  return shots;
}

const CREDITS_LINES = ['# Sítio Sonho Nosso', 'Um jogo feito para Pietro e Ana Julia', '', '# Roteiro, código e cutscenes', 'Escritos com o Claude (Anthropic)', '',
  '# Arte: LPC Revised (OGA-BY 3.0)', 'Eliza Wyatt (ElizaWy)', 'Lanea Zimmerman (Sharm)', 'Stephen Challener (Redshrike)', 'Johannes Sjölund (Wulax)', 'BlueCarrot16 · BenCreating · Durrani', 'YuriNikolai · Craftpix.net', '',
  '# Personagens: Universal LPC Character Generator', '(OGA-BY 3.0 · CC-BY-SA 3.0 · GPL 3.0 · CC-BY)', 'JaidynReiman · ElizaWy · bluecarrot16 · Redshrike · wulax', 'Nila122 · Manuel Riecke (MrBeast) · Matthew Krohn (makrohn)', 'Thane Brimhall (pennomi) · laetissima · BenCreating · Joe White', 'Evert · TheraHedwig · MuffinElZangano · Durrani · Mandi Paugh', 'William.Thompsonj · Pierre Vigier · MadMarcel · Sharm', 'Nemisys · kcilds/Rocetti/Eredah · thecilekli · Luke Mehl', 'Michael Whitlock (bigbeargames) · Ahmad3366', '',
  '# Plantações e animais da fazenda', 'Daniel Eddeland (CC-BY-SA 3.0 / GPL)', '', '# Cachorros', 'Sevarihk (CC-BY 4.0)', '', 'Arte livre da comunidade OpenGameArt.org', 'Lista completa no arquivo CREDITS.md do projeto', '', '', '# Obrigado por sonhar junto.', 'O sonho continua...'];
function csJump(n) { if (!CS) return; CS.i = n - 1; CS.st = 99; const s = CS.shots[n]; CS.shots[n - 1] && (CS.shots[n - 1].minT = 0); csNext(); }
