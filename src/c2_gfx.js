// ===================== ARTE (pixel art LPC — ver CREDITS.md) =====================
const ART = { im: {}, ok: false };
const ART_LIST = ['obj', 'chars0', 'chars1', 'chars2', 'terrain_summer', 'terrain_winter', 'chicken', 'cow', 'dog', 'walls', 'wood_floor', 'tile_floor', 'herring', 'tilled_soil'];
function loadArt(onp) {
  let n = 0;
  return Promise.all(ART_LIST.map(k => new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => { ART.im[k] = i; n++; if (onp) onp(n / ART_LIST.length); res(); };
    i.onerror = () => rej(new Error('Falha ao carregar arte: ' + k));
    i.src = 'assets/' + k + '.png';
  }))).then(() => { ART.ok = true; });
}
function spr(g, name, x, y, ax = .5, ay = 1, s = 1, flip = false) {
  const r = OBJ_IDX[name]; if (!r || !ART.ok) return;
  const w = r[2] * s, h = r[3] * s;
  if (flip) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); g.drawImage(ART.im.obj, r[0], r[1], r[2], r[3], Math.round(-w * ax), Math.round(-h * ay), w, h); g.restore(); }
  else g.drawImage(ART.im.obj, r[0], r[1], r[2], r[3], Math.round(x - w * ax), Math.round(y - h * ay), w, h);
}
function sprW(name) { const r = OBJ_IDX[name]; return r ? r[2] : 0; }
function sprH(name) { const r = OBJ_IDX[name]; return r ? r[3] : 0; }
function winterArt() { try { if (curMap && curMap.abroad) return !!curMap.snow; const m = gameClock().m; return m === 11 || m === 0 || (typeof snowing === 'function' && snowing()); } catch (e) { return false; } }
function softShadow(g, x, y, rx, ry, a = .22) { g.fillStyle = 'rgba(20,30,20,' + a + ')'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }

// ---------- cores ----------
function hexRgb(h) { h = (h || '#000').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function rgbHsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function hslRgb([h, s, l]) { if (!s) return [l * 255, l * 255, l * 255].map(Math.round); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255)); }
// gera uma rampa de sombras a partir de uma única cor, imitando a rampa base do LPC
function makeRamp(base, hex) {
  const [h, s, l] = rgbHsl(hexRgb(hex)); const bl = base.map(c => rgbHsl(hexRgb(c))[2]); const mid = bl[Math.floor(bl.length * .6)] ?? bl[0];
  const s0 = l > .85 ? Math.min(s, .1) : s; return base.map((c, i) => { const d = bl[i] - mid; const L = clamp(l + d * .95, .04, .97); const hh = h + (d < 0 ? -.025 : .012) * Math.min(1, Math.abs(d) * 3); const S = clamp(s0 * (1 - d * .35), 0, 1); return hslRgb([(hh + 1) % 1, S, L]); });
}
const SKIN_PAL = { '#ffe0c7': 'light', '#f6cfa8': 'light', '#e9b48a': 'amber', '#c98d5f': 'olive', '#a26a42': 'bronze', '#6e4428': 'brown', '#4a2c1a': 'black' };

// ---------- personagens em camadas ----------
const HAIR_LPC = {
  curto: ['hair/plain/adult'], topete: ['hair/parted/adult'], raspado: ['hair/buzzcut/adult'], franja: ['hair/bangs/adult'],
  cacheado: ['hair/curly_long/adult'], cacheadolongo: ['hair/curls_large/adult/fg', 'hair/curls_large/adult/bg'], liso: ['hair/long_straight/adult'],
  rabo: ['hair/ponytail/adult/fg', 'hair/ponytail/adult/bg'], coque: ['hair/bangs_bun/adult'], blackpower: ['hair/afro/adult'], tranca: ['hair/braid/adult/fg', 'hair/braid/adult/bg'],
  chanel: ['hair/bob/adult'], joaozinho: ['hair/pixie/adult'], ondulado: ['hair/wavy/adult/fg', 'hair/wavy/adult/bg'], baguncado: ['hair/messy1/adult'],
  espetado: ['hair/spiked/adult'], cachinho: ['hair/curly_short/adult'], franjao: ['hair/swoop/adult'], redemoinho: ['hair/cowlick/adult'], calvo: ['hair/balding/adult']
};
function topLayers(id, f) {
  const T = 'torso/clothes/';
  switch (id) {
    case 'camiseta': return [T + 'shortsleeve/tshirt/' + (f ? 'female' : 'male')];
    case 'regata': return [f ? T + 'sleeveless/tanktop/female' : T + 'sleeveless/sleeveless2/male'];
    case 'social': return [f ? T + 'blouse_longsleeve/female' : T + 'longsleeve/formal/male'];
    case 'moletom': return [T + 'longsleeve/longsleeve/' + (f ? 'female' : 'male')];
    case 'cropped': return [f ? T + 'blouse/female' : T + 'shortsleeve/tshirt_vneck/male'];
    case 'vestido': return [f ? 'dress/sash/female' : T + 'shortsleeve/tshirt/male'];
    case 'f1': return [T + 'shortsleeve/shortsleeve_polo/' + (f ? 'female' : 'male')];
    case 'futebol': return [T + 'shortsleeve/tshirt_vneck/' + (f ? 'female' : 'male')];
    case 'jaqueta': return [T + 'longsleeve/longsleeve2_cardigan/' + (f ? 'female' : 'male')];
    case 'natal': return [f ? T + 'longsleeve/longsleeve/female' : 'torso/jacket/santa/male'];
    case 'terno': return f ? [T + 'blouse_longsleeve/female'] : [T + 'longsleeve/formal/male', 'torso/jacket/frock/male'];
    case 'noiva': return [f ? 'dress/slit/female' : T + 'longsleeve/formal/male'];
    case 'macacao': return [T + 'shortsleeve/tshirt/' + (f ? 'female' : 'male'), 'torso/aprons/overalls/' + (f ? 'female' : 'male')];
  }
  return [T + 'shortsleeve/tshirt/' + (f ? 'female' : 'male')];
}
function botLayer(id, f) {
  const s = f ? 'thin' : 'male';
  switch (id) {
    case 'calca': return 'legs/pants/' + s;
    case 'bermuda': return 'legs/shorts/shorts/' + s;
    case 'saia': return f ? 'legs/skirts/plain/thin' : 'legs/shorts/shorts/male';
    case 'short': return f ? 'legs/shorts/short_shorts/thin' : 'legs/shorts/shorts/male';
    case 'saialonga': return f ? 'legs/skirts/straight/thin' : 'legs/pants/male';
    case 'legging': return f ? 'legs/leggings/thin' : 'legs/pants/male';
    case 'social': return f ? 'legs/skirts/belle/thin' : 'legs/formal/male';
  }
  return 'legs/pants/' + s;
}
function shoeLayer(id, f) {
  const s = f ? 'thin' : 'male';
  switch (id) {
    case 'bota': return 'feet/boots/basic/' + s;
    case 'sandalia': return 'feet/sandals/' + s;
    case 'salto': return f ? 'feet/shoes/sara/thin' : 'feet/shoes/basic/male';
    case 'chuteira': return f ? 'feet/shoes/basic/thin' : 'feet/shoes/revised/male';
  }
  return 'feet/shoes/basic/' + s;
}
const HAT_LPC = { bone: 'hat/cloth/leather_cap/adult', gorro: 'hat/holiday/christmas/adult', chapeu: 'hat/formal/bowler/adult', laco: 'hat/headband/hairtie/adult', tiara: 'hat/formal/tiara/adult', coroa: 'hat/cloth/bandana/adult' };
const GL_LPC = { redondo: 'facial/glasses/round/adult', quadrado: 'facial/glasses/glasses/adult', gatinho: 'facial/glasses/secretary/adult', sol: 'facial/glasses/sunglasses/adult', nerd: 'facial/glasses/nerd/adult' };
const BEARD_LPC = { sombra: 'beards/beard/5oclock_shadow', barba: 'beards/beard/trimmed', bigode: 'beards/mustache/basic' };
function lookLayers(L, face) {
  const f = L.body === 'f', ly = [];
  const skin = SKIN_PAL[L.skin] || 'light';
  const add = (key, z, mat, col) => { if (key && CHAR_IDX.idx[key]) ly.push({ key, z, mat, col }); };
  add('shadow/adult', 0);
  const hair = HAIR_LPC[L.hair] || HAIR_LPC.curto;
  if (hair[1]) add(hair[1], 9, 'hair', L.hairC);
  add('body/bodies/' + (f ? 'female' : 'male'), 10, 'body', skin);
  add(shoeLayer(L.shoe, f), 15, 'cloth', L.shoeC);
  const dress = (L.top === 'vestido' || L.top === 'noiva') && f;
  // nunca fica só de roupa íntima: se a peça não existir, entra uma calça / camiseta no lugar
  if (!dress) { const bk = botLayer(L.bot, f); add(bk && CHAR_IDX.idx[bk] ? bk : 'legs/pants/' + (f ? 'thin' : 'male'), 20, 'cloth', L.botC || '#1e3a8a'); }
  let tops = topLayers(L.top, f).filter(k => CHAR_IDX.idx[k]); if (!tops.length) tops = ['torso/clothes/shortsleeve/tshirt/' + (f ? 'female' : 'male')];
  tops.forEach((k, i) => add(k, i ? 55 : (k.startsWith('dress') ? 30 : 35), 'cloth', i ? (L.top === 'macacao' ? L.botC : shade(L.topC, -.35)) : L.topC));
  if (L.top === 'terno' && !f) ly.push({ key: 'neck/tie/bowtie/adult', z: 90, mat: 'cloth', col: '#111827' });
  const old = L.old;
  add('head/heads/human/' + (f ? 'female' : 'male') + (old ? '_elderly' : ''), 100, 'body', skin);
  if (face === 'closed') add('head/faces/' + (f ? 'female' : 'male') + '/closed', 101, 'body', skin);
  else if (face === 'happy') add('head/faces/' + (f ? 'female' : 'male') + '/happy', 101, 'body', skin);
  if (face !== 'closed') add(old ? 'eyes/human/elderly/default' : 'eyes/human/adult/default', 105, 'eye', L.eyeC || (f ? 'brown' : 'blue'));
  if (L.blush || face === 'blush') add('head/faces/' + (f ? 'female' : 'male') + '/blush', 102, 'body', skin);
  add('eyes/eyebrows/' + (f ? 'thin' : 'thick') + '/adult', 106, 'hair', L.hairC);
  if (L.beard && BEARD_LPC[L.beard]) { add(BEARD_LPC[L.beard], 110, 'hair', L.beard === 'sombra' ? shade(L.hairC, -.45) : shade(L.hairC, -.12)); if (L.beard === 'sombra' && ly.length) ly[ly.length - 1].a = .38; }
  if (L.earr && f) add('facial/earrings/stud/female', 115);
  if (L.gl && GL_LPC[L.gl]) add(GL_LPC[L.gl], 116);
  add(hair[0], 120, 'hair', L.hairC);
  if (L.hat && HAT_LPC[L.hat]) add(HAT_LPC[L.hat], 130, 'cloth', L.hatC);
  return ly.sort((a, b) => a.z - b.z);
}
const _layerCache = new Map(), _charCache = new Map();
function layerCanvas(key, anim, mat, col, pat, patC) {
  const ck = key + '|' + anim + '|' + mat + '|' + col + '|' + (pat || '') + (patC || '');
  if (_layerCache.has(ck)) return _layerCache.get(ck);
  const ix = CHAR_IDX.idx[key] && CHAR_IDX.idx[key][anim]; if (!ix) { _layerCache.set(ck, null); return null; }
  const w = anim === 'walk' ? 576 : 192, h = 256;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.drawImage(ART.im['chars' + ix[0]], ix[1], ix[2], w, h, 0, 0, w, h);
  if (mat && col) {
    const P = CHAR_IDX.pal[mat]; let base, target;
    if (mat === 'body') { base = P.light; target = (P[col] || P.light).map(hexRgb); }
    else if (mat === 'eye') { base = P.blue; target = (P[col] || P.blue).map(hexRgb); }
    else { base = mat === 'hair' ? P.orange : P.white; target = P[col] ? P[col].map(hexRgb) : makeRamp(base, col); }
    const map = new Map(); base.forEach((b, i) => { const [r, gg, bb] = hexRgb(b); map.set((r << 16) | (gg << 8) | bb, target[i]); });
    const d = g.getImageData(0, 0, w, h), a = d.data;
    for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const t = map.get((a[i] << 16) | (a[i + 1] << 8) | a[i + 2]); if (t) { a[i] = t[0]; a[i + 1] = t[1]; a[i + 2] = t[2]; } }
    g.putImageData(d, 0, 0);
  }
  if (pat && pat !== 'lisa' && typeof patternFill === 'function') {
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .55; patternFill(g, pat, patC || '#fff', 0, 0, w, h); g.restore();
  }
  _layerCache.set(ck, c); return c;
}
function charSheet(L, face) {
  const key = JSON.stringify([L.body, L.skin, L.hair, L.hairC, L.top, L.topC, L.pat, L.patC, L.bot, L.botC, L.shoe, L.shoeC, L.hat, L.hatC, L.gl, L.earr, L.blush, L.beard, L.eyeC, L.old, face || '']);
  let c = _charCache.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = 768; c.height = 256; const g = c.getContext('2d');
  for (const l of lookLayers(L, face)) {
    const isTop = l.z === 35 || l.z === 30; g.globalAlpha = l.a || 1;
    const w = layerCanvas(l.key, 'walk', l.mat, l.col, isTop ? L.pat : '', L.patC); if (w) g.drawImage(w, 0, 0);
    const s = layerCanvas(l.key, 'sit', l.mat, l.col, isTop ? L.pat : '', L.patC); if (s) g.drawImage(s, 576, 0);
  }
  g.globalAlpha = 1;
  if (_charCache.size > 60) _charCache.delete(_charCache.keys().next().value);
  _charCache.set(key, c); return c;
}
const DIR_ROW = [2, 1, 3, 0]; // jogo: 0 baixo, 1 esquerda, 2 direita, 3 cima -> linha LPC
function charScale(s) { return 1 + (s - 1) * .55; }
function drawChar(g, x, y, L, dir, t, moving, s = 1, extra = {}) {
  if (!ART.ok || !L) return;
  const sh = charSheet(L, extra.face); const k = charScale(s);
  const row = DIR_ROW[dir | 0] ?? 2;
  let sx, sw = 64;
  if (extra.sit) { sx = 576 + 64 * (extra.sitPose || 0); }
  else { const fr = moving ? 1 + Math.floor((t * 11) % 8) : 0; sx = fr * 64; }
  const w = 64 * k, h = 64 * k, bob = 0;
  g.imageSmoothingEnabled = false;
  g.drawImage(sh, sx, row * 64, sw, 64, Math.round(x - w / 2), Math.round(y - 61 * k + bob), w, h);
  if (extra.hold && typeof drawIcon === 'function' && IT[extra.hold]) drawIcon(g, extra.hold, x, y - 64 * k, 12);
}
function charTop(s) { return 56 * charScale(s); }

// ---------- animais ----------
const _dogCache = {};
function dogSheet(br) {
  if (_dogCache[br]) return _dogCache[br];
  if (br === 'salsicha') return (_dogCache[br] = makeDachsSheet());
  const B = BREEDS.find(b => b.id === br) || BREEDS[0];
  const src = ART.im.dog, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  if (br !== 'caramelo') {
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data; const c1 = hexRgb(B.c), c2 = hexRgb(B.c2);
    for (let i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue; const [h, s, l] = rgbHsl([a[i], a[i + 1], a[i + 2]]);
      if (h > .03 && h < .16 && s > .25) { // pelagem laranja -> cor principal
        const k = l / .58; const t = br === 'poodle' ? c2 : c1; a[i] = clamp(t[0] * k, 0, 255); a[i + 1] = clamp(t[1] * k, 0, 255); a[i + 2] = clamp(t[2] * k, 0, 255);
      } else if (l > .72 && s < .9 && h < .2) { const k = l / .9; a[i] = clamp(c2[0] * k, 0, 255); a[i + 1] = clamp(c2[1] * k, 0, 255); a[i + 2] = clamp(c2[2] * k, 0, 255); }
    }
    g.putImageData(d, 0, 0);
  }
  return (_dogCache[br] = c);
}
// ---------- salsicha malhado (dachshund arlequim) desenhado em pixel art ----------
function makeDachsSheet() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 192; const g = c.getContext('2d');
  const BASE = '#2a2224', MID = '#3d3335', TAN = '#b8743c', TAN2 = '#d89a5c', SIL = '#a7a8b4', SIL2 = '#d4d5dd', OUT = '#110b0c', NOSE = '#0a0607';
  const frame = (cx, cy, paint) => {
    const px = new Map(); const put = (x, y, col) => px.set(x + ',' + y, col);
    const rect = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); };
    paint(rect, put);
    // manchas de arlequim na pelagem preta
    for (const [k, col] of px) if (col === BASE || col === MID) { const [x, y] = k.split(',').map(Number); const n = hash(Math.floor(x / 3), Math.floor(y / 3), 77) + hash(x, y, 78) * .25; if (n > .98) px.set(k, SIL2); else if (n > .8) px.set(k, SIL); }
    // contorno
    for (const k of [...px.keys()]) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (x + dx) + ',' + (y + dy); if (!px.has(q)) px.set(q, '#out'); } }
    for (const [k, col] of px) { const [x, y] = k.split(',').map(Number); g.fillStyle = col === '#out' ? OUT : col; g.fillRect(cx + x, cy + y, 1, 1); }
  };
  // sombra
  const shadow = (cx, cy, w) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx + 24, cy + 42, w, 3, 0, 0, 7); g.fill(); };
  const side = (cx, cy, f, flip) => {
    shadow(cx, cy, 16);
    const X = x => flip ? 47 - x : x;
    frame(cx, cy, (rect, put) => {
      const R = (x, y, w, h, col) => { for (let i = 0; i < w; i++) rect(X(x + i), y, 1, h, col); };
      const sw = f < 0 ? 0 : Math.round(Math.sin(f / 8 * Math.PI * 2) * 1.5);
      // pernas (curtinhas)
      for (const [lx, ph] of [[13, 1], [17, -1], [29, -1], [33, 1]]) { const o = sw * ph; R(lx + o, 36, 3, 5, BASE); R(lx + o, 39, 3, 2, TAN); R(lx + o - (lx < 20 ? 1 : 0), 41, 4, 1, TAN2); }
      // corpo comprido
      R(15, 28, 18, 1, MID); R(13, 29, 22, 7, BASE); R(14, 36, 20, 1, BASE); R(12, 33, 7, 4, BASE); R(13, 35, 5, 2, TAN);
      R(16, 29, 14, 1, MID);
      // pescoço e cabeça
      R(10, 23, 7, 8, BASE); R(6, 19, 9, 7, BASE); R(7, 18, 6, 1, BASE); R(2, 23, 6, 4, BASE); R(1, 24, 2, 2, NOSE); R(3, 26, 6, 1, TAN); R(7, 21, 2, 1, TAN2);
      put(X(7), 22, '#000'); put(X(8), 22, '#000'); put(X(7), 21, BASE);
      // orelha caída
      R(11, 20, 3, 10, MID); R(12, 29, 2, 1, MID);
      // rabo
      const wag = f < 0 ? Math.round(Math.sin(Date.now()) * 0) : (f % 2); for (let i = 0; i < 6; i++) R(34 + i, 29 - i - (i > 3 ? wag : 0), 2, 1, BASE);
    });
  };
  const front = (cx, cy, f, walk) => {
    shadow(cx, cy, 8);
    frame(cx, cy, (rect, put) => {
      const s = walk ? (f % 2 ? 1 : -1) : 0, bob = !walk && f % 4 === 2 ? 1 : 0;
      rect(19, 37 + Math.max(0, s), 3, 4 - Math.max(0, s), BASE); rect(26, 37 + Math.max(0, -s), 3, 4 - Math.max(0, -s), BASE); rect(19, 40, 3, 1, TAN2); rect(26, 40, 3, 1, TAN2);
      rect(19, 29, 10, 9, BASE); rect(21, 32, 6, 5, TAN);
      rect(19, 17 + bob, 10, 10, BASE); rect(18, 18 + bob, 12, 8, BASE); rect(20, 16 + bob, 8, 1, BASE); rect(21, 24 + bob, 6, 5, TAN); rect(22, 28 + bob, 4, 1, TAN);
      rect(23, 26 + bob, 2, 2, NOSE); put(20, 21 + bob, '#000'); put(27, 21 + bob, '#000'); put(20, 20 + bob, TAN2); put(27, 20 + bob, TAN2);
      rect(15, 19 + bob, 3, 11, MID); rect(30, 19 + bob, 3, 11, MID);
    });
  };
  const back = (cx, cy, f, walk) => {
    shadow(cx, cy, 8);
    frame(cx, cy, (rect, put) => {
      const s = walk ? (f % 2 ? 1 : -1) : 0, wag = Math.round(Math.sin(f * 1.6) * 2);
      rect(19, 37 + Math.max(0, s), 3, 4 - Math.max(0, s), BASE); rect(26, 37 + Math.max(0, -s), 3, 4 - Math.max(0, -s), BASE); rect(19, 40, 3, 1, TAN2); rect(26, 40, 3, 1, TAN2);
      rect(18, 27, 12, 11, BASE); rect(19, 18, 10, 10, BASE); rect(15, 20, 4, 10, MID); rect(29, 20, 4, 10, MID);
      for (let i = 0; i < 7; i++) rect(23 + Math.round(wag * i / 7), 27 - i, 2, 1, BASE);
    });
  };
  for (let i = 0; i < 8; i++) { front(i * 48, 0, i, i >= 4); side(i * 48, 48, i, false); side(i * 48, 96, i, true); back(i * 48, 144, i, i >= 4); }
  return c;
}
function myDogBreed() { return (W && W.dogs && W.dogs.d0 && W.dogs.d0.breed) || 'salsicha'; }
function drawDog(g, x, y, br, dir, t, moving, sit) {
  if (!ART.ok) return; const sh = dogSheet(br); const B = BREEDS.find(b => b.id === br) || BREEDS[0];
  const sc = B.short ? .78 : B.long ? .85 : B.fluffy ? .9 : 1; let row, col;
  if (dir === 1) { row = 1; col = moving ? Math.floor(t * 12) % 8 : 0; }
  else if (dir === 2) { row = 2; col = moving ? Math.floor(t * 12) % 8 : 0; }
  else if (dir === 3) { row = 3; col = moving ? 4 + Math.floor(t * 8) % 4 : 0; }
  else { row = 0; col = moving ? 4 + Math.floor(t * 8) % 4 : Math.floor(t * 1.5) % 4; }
  const w = 48 * sc; g.drawImage(sh, col * 48, row * 48, 48, 48, Math.round(x - w / 2), Math.round(y - 42 * sc), w, w);
}
function drawChicken(g, x, y, t, f, dir) {
  if (!ART.ok) return; const d = dir ?? (Math.floor(t * .3 + f) % 4); const row = [2, 1, 3, 0][d]; const col = Math.floor(t * 6 + f) % 4;
  const s = .8; g.drawImage(ART.im.chicken, col * 32, row * 32, 32, 32, Math.round(x - 16 * s), Math.round(y - 28 * s), 32 * s, 32 * s);
}
function drawCow(g, x, y, t, dir = 1, moving = false) {
  if (!ART.ok) return; const row = [2, 1, 3, 0][dir] ?? 1; const col = moving ? Math.floor(t * 5) % 4 : 0; const s = .62;
  g.drawImage(ART.im.cow, col * 128, row * 128, 128, 128, Math.round(x - 64 * s), Math.round(y - 100 * s), 128 * s, 128 * s);
}

// ---------- plantações ----------
const CROP_SPR = { alface: 'alface', tomate: 'tomate', milho: 'milho', morango: 'morango', abobora: 'abobora', uva: 'uva', melancia: 'melancia', arroz: 'grass', trigo: 'wheat', girassol: 'flower', rosa: 'flower' };
function drawCrop(g, x, y, id, p, t) {
  const C = CROPS[id]; if (!C || !ART.ok) return; const ready = p >= 1; const st = ready ? 3 : p < .2 ? 0 : p < .55 ? 1 : 2;
  const kind = CROP_SPR[id] || 'tomate'; const sway = Math.sin(t * 1.6 + x * .13) * .04;
  g.save(); g.translate(x, y + 4); g.transform(1, 0, sway, 1, 0, 0);
  if (kind === 'grass' || kind === 'wheat') {
    const n = kind === 'wheat' ? (ready ? 'tallgrass' : 'grassS') : (ready ? 'tallgrass2' : 'grassS');
    if (st === 0) spr(g, 'crop_alface0', 0, 0); else { spr(g, n, -5, 0, .5, 1, st === 1 ? .6 : .8); spr(g, n, 5, 0, .5, 1, st === 1 ? .6 : .8); }
  } else if (kind === 'flower') {
    const fl = id === 'girassol' ? 'flower5' : 'flower2';
    if (st === 0) spr(g, 'crop_alface0', 0, 0); else if (!ready) spr(g, 'flower9', 0, 0, .5, 1, st === 1 ? .7 : 1); else { spr(g, fl, -5, 0); spr(g, fl, 6, 2); }
  } else spr(g, 'crop_' + kind + st, 0, 0);
  g.restore();
  if (ready) { const k = (Math.sin(t * 4 + x) + 1) / 2; if (typeof star === 'function') star(g, x + 9, y - 22 - k * 3, 2 + k, 'rgba(255,240,150,' + (.5 + k * .5) + ')'); }
}

// ---------- terreno com autotile (cantos) ----------
const TER = {
  // bits: TL,TR,BL,BR = 1 quando o canto é água
  water: { 1: [0, 320], 3: [32, 320], 2: [64, 320], 5: [0, 352], 15: [32, 352], 10: [64, 352], 4: [0, 384], 12: [32, 384], 8: [64, 384], 14: [0, 416], 13: [32, 416], 11: [0, 448], 7: [32, 448] },
  dirt: { 14: [192, 0], 12: [224, 0], 13: [256, 0], 10: [192, 32], 5: [256, 32], 11: [192, 64], 3: [224, 64], 7: [256, 64], 1: [192, 96], 2: [224, 96], 4: [192, 128], 8: [224, 128] },
  grassFill: [[96, 32], [128, 32], [160, 32], [96, 64], [128, 64], [160, 64]],
  dirtFill: [[96, 96], [128, 96], [160, 96], [96, 128], [128, 128], [160, 128]]
};
function cornerBits(a, b, c, d) { return (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0); }
function drawTerrainCell(g, im, px, py, bitsW, bitsD, h) {
  const fill = (arr) => { const f = arr[Math.floor(h * arr.length) % arr.length]; g.drawImage(im, f[0], f[1], 32, 32, px, py, 32, 32); };
  const quad = (src, q) => { const ox = (q & 1) * 16, oy = (q >> 1) * 16; g.drawImage(im, src[0] + ox, src[1] + oy, 16, 16, px + ox, py + oy, 16, 16); };
  if (bitsW) {
    if (bitsD) fill(TER.dirtFill); else fill(TER.grassFill);
    const s = TER.water[bitsW];
    if (s) { g.drawImage(im, s[0], s[1], 32, 32, px, py, 32, 32); return; }
    // diagonais: monta por quadrantes
    const qb = [8, 4, 2, 1]; for (let q = 0; q < 4; q++) if (bitsW & qb[q]) quad(TER.water[qb[q]] || TER.water[15], q);
    return;
  }
  if (!bitsD) { fill(TER.grassFill); return; }
  fill(TER.dirtFill);
  if (bitsD === 15) return;
  const s = TER.dirt[bitsD];
  if (s) { g.drawImage(im, s[0], s[1], 32, 32, px, py, 32, 32); return; }
  // diagonais de terra: grama nos outros dois cantos
  const qb = [8, 4, 2, 1]; for (let q = 0; q < 4; q++) if (!(bitsD & qb[q])) quad(TER.dirt[15 ^ qb[q]] || TER.grassFill[0], q);
}
function renderTerrain(g, m) {
  const im = winterArt() ? ART.im.terrain_winter : ART.im.terrain_summer;
  const isW = (x, y) => { const t = m.get(x, y); return t === T.WATER || t === T.DOCK; };
  const isD = (x, y) => { const t = m.get(x, y); return t === T.PATH || t === T.SAND; };
  // vértices: água só quando as 4 células vizinhas são água; terra quando qualquer vizinha é terra
  const VW = (vx, vy) => { let n = 0, w = 0; for (const [dx, dy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const x = vx + dx, y = vy + dy; if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; n++; if (isW(x, y)) w++; } return n > 0 && w === n; };
  const VD = (vx, vy) => { for (const [dx, dy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if (isD(vx + dx, vy + dy)) return true; return false; };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const t = m.get(x, y); if (t !== T.GRASS && t !== T.PATH && t !== T.WATER && t !== T.SAND && t !== T.SOIL && t !== T.DOCK) continue;
    const bw = cornerBits(VW(x, y), VW(x + 1, y), VW(x, y + 1), VW(x + 1, y + 1));
    const bd = cornerBits(VD(x, y), VD(x + 1, y), VD(x, y + 1), VD(x + 1, y + 1));
    drawTerrainCell(g, im, x * TS, y * TS, bw, bw ? 0 : bd, hash(x, y, 1));
  }
  // flores e tufos espalhados na grama
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (m.get(x, y) !== T.GRASS) continue; const h = hash(x, y, 77);
    let near = false; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (m.get(x + dx, y + dy) !== T.GRASS) near = true;
    if (near) continue;
    if (h < .06) spr(g, 'wf' + Math.floor(hash(x, y, 3) * 10) % 10 + '_' + Math.floor(hash(y, x, 4) * 9) % 9, x * TS + 8 + hash(x, y, 5) * 16, y * TS + 24, .5, 1);
    else if (h < .1 && !winterArt()) spr(g, 'grassS', x * TS + 16, y * TS + 28, .5, 1, .7);
  }
}
// ---------- interiores ----------
function renderInterior(g, m) {
  const fl = ART.im.wood_floor, tl = ART.im.tile_floor, wl = ART.im.walls;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const t = m.get(x, y), px = x * TS, py = y * TS;
    const ov = t !== T.WALL && t !== T.VOID && m.floorAt ? m.floorAt(x, y) : null; if (ov) { drawFloorOpt(g, ov, x, y, px, py); continue; }
    if (t === T.WOOD) g.drawImage(fl, 64, (y % 3) * 32, 32, 32, px, py, 32, 32);
    else if (t === T.TILE) { for (let q = 0; q < 4; q++) g.drawImage(tl, ((x * 2 + (q & 1)) + (y * 2 + (q >> 1))) % 2 ? 0 : 32, 0, 32, 32, px + (q & 1) * 16, py + (q >> 1) * 16, 16, 16); }
    else if (t === T.CARPET) { g.drawImage(fl, 96, (y % 3) * 32, 32, 32, px, py, 32, 32); }
    else if (t === T.WALL) {
      const below = m.get(x, y + 1);
      if (below !== T.WALL && below !== T.VOID) {
        const [cx, cy] = m.wallCol ? m.wallCol(x, y) : [1, 0]; const wx = cx * 96 + 32, wy = cy * 128;
        g.drawImage(wl, wx, wy, 32, 6, px, py, 32, 6); g.drawImage(wl, wx, wy + 30, 32, 18, px, py + 6, 32, 18); g.drawImage(wl, wx, wy + 88, 32, 8, px, py + 24, 32, 8);
        g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(px, py + 30, 32, 2);
      } else { g.fillStyle = '#3d2a22'; g.fillRect(px, py, TS, TS); g.fillStyle = '#4e372c'; g.fillRect(px + 1, py + 1, TS - 2, TS - 2); }
    }
  }
}
