// ===================== NATUREZA: crescer e cortar (árvores, mato, pomar, bancada) =====================
// itens novos
Object.assign(IT, {
  madeira: { n: 'Madeira', ic: 'wood', c: '#a0703f', p: 6 },
  fibra: { n: 'Fibra', ic: 'leaf', c: '#9ccc65', p: 2 },
  mel: { n: 'Mel', ic: 'bottle', c: '#f6b40e', p: 45, gift: 1 },
  laranja: { n: 'Laranja', ic: 'fruit', c: '#f59e0b', p: 18 },
  manga: { n: 'Manga', ic: 'fruit', c: '#f2c14e', p: 26 },
  jabuticaba: { n: 'Jabuticaba', ic: 'grape', c: '#2b1530', p: 30 },
  muda_laranja: { n: 'Muda de laranjeira', ic: 'sapling', c: '#4caf50', p: 0, b: 120 },
  muda_manga: { n: 'Muda de mangueira', ic: 'sapling', c: '#43a047', p: 0, b: 160 },
  muda_jabuticaba: { n: 'Muda de jabuticabeira', ic: 'sapling', c: '#2e7d32', p: 0, b: 220 },
  batata: { n: 'Batata', ic: 'spr', s: 'item_batata', c: '#c49a5a', p: 20 },
  cenoura: { n: 'Cenoura', ic: 'spr', s: 'item_cenoura', c: '#f57c00', p: 26 },
  pepino: { n: 'Pepino', ic: 'spr', s: 'item_pepino', c: '#558b2f', p: 34 },
  pimenta: { n: 'Pimenta', ic: 'spr', s: 'item_pimenta', c: '#d32f2f', p: 48 },
  suco: { n: 'Suco de laranja', ic: 'bottle', c: '#ffa726', p: 70, food: 1 },
  geleia: { n: 'Geleia de jabuticaba', ic: 'bottle', c: '#4a148c', p: 160, food: 1, gift: 1 },
  bolocenoura: { n: 'Bolo de cenoura', ic: 'cake', c: '#ef8a2c', p: 150, food: 1, gift: 1 },
  fritas: { n: 'Batata frita', ic: 'box', c: '#ffd54f', p: 60, food: 1 },
  vitamina: { n: 'Vitamina de manga', ic: 'bottle', c: '#ffcc33', p: 95, food: 1 }
});
Object.assign(CROPS, {
  batata: { t: 240, lvl: 2, seed: 7, xp: 5, col: '#c49a5a' },
  cenoura: { t: 330, lvl: 3, seed: 9, xp: 6, col: '#f57c00' },
  pepino: { t: 500, lvl: 5, seed: 13, xp: 9, col: '#558b2f' },
  pimenta: { t: 900, lvl: 7, seed: 22, xp: 13, col: '#d32f2f' }
});
Object.assign(CROP_SPR, { batata: 'batata', cenoura: 'cenoura', pepino: 'pepino', pimenta: 'pimenta' });
Object.assign(RECIPES, {
  suco: { need: { laranja: 3 }, t: 30, xp: 5 },
  vitamina: { need: { manga: 2, leite: 1 }, t: 40, xp: 7 },
  geleia: { need: { jabuticaba: 4 }, t: 120, xp: 12 },
  fritas: { need: { batata: 2 }, t: 45, xp: 5 },
  bolocenoura: { need: { cenoura: 2, ovo: 2, trigo: 1, chocolate: 1 }, t: 180, xp: 16 }
});
REQ_POOL.push(['batata', 2], ['cenoura', 3], ['laranja', 3], ['madeira', 1], ['fibra', 1], ['mel', 4], ['suco', 3], ['bolocenoura', 5], ['pepino', 5]);
GIFT_PREF.cida.love.push('bolocenoura'); GIFT_PREF.hana.like.push('pepino'); GIFT_PREF.ze.like.push('fritas'); GIFT_PREF.padre.like.push('mel'); GIFT_PREF.tico.love.push('suco'); GIFT_PREF.neide.like.push('geleia');
LOVES.ana.push('geleia', 'bolocenoura'); LOVES.pietro.push('fritas', 'vitamina');

function natW() { if (!W.nat) W.nat = {}; return W.nat; }
const N_MIN = 60000; // um minuto real em ms

// ---------- árvores que dá pra cortar (crescem de novo) ----------
const CHOP_TREES = [[3, 25, 0], [8, 28, 0], [15, 30, 1], [40, 30, 0], [43, 18, 1], [12, 8, 0], [42, 4, 0], [17, 3, 1], [8, 2, 0], [38, 14, 0], [44, 26, 1], [19, 31, 0]];
const TREE_GROW = { stump: 25, sapling: 50 }; // minutos reais até virar muda e depois árvore
function treeState(id) { const s = (natW().tr || {})[id]; if (!s) return 'tree'; const m = (now() - s.c) / N_MIN; return m < TREE_GROW.stump ? 'stump' : m < TREE_GROW.sapling ? 'sapling' : 'tree'; }
let chopHits = {};
function chopTree(id, x, y) {
  const st = treeState(id);
  if (st === 'stump') { toast('É só um toquinho. Daqui a ' + Math.ceil(TREE_GROW.stump - (now() - W.nat.tr[id].c) / N_MIN) + ' min nasce uma muda.'); return; }
  if (st === 'sapling') { toast('Muda crescendo! Deixa ela virar árvore (' + Math.ceil(TREE_GROW.sapling - (now() - W.nat.tr[id].c) / N_MIN) + ' min).'); return; }
  chopHits[id] = (chopHits[id] || 0) + 1; shakeT[id] = .35; sfx('tap'); woodChips(x, y - 30);
  if (chopHits[id] < 3) { floatText(['Toc!', 'Toc, toc!'][chopHits[id] - 1], '#ffe9a8'); return; }
  chopHits[id] = 0; const n = 3 + Math.floor(Math.random() * 3);
  patch({ nat: { tr: { [id]: { c: now() } } } }); invAdd('madeira', n); if (Math.random() < .3) invAdd('fibra', 1);
  addXp(4); sfx('harvest'); floatText('+' + n + ' Madeira', '#ffd59a'); burst(x, y - 20, 'spark', 8); ev('chop', {}); stat('chop');
}
const shakeT = {};
function woodChips(x, y) { for (let i = 0; i < 6; i++) particles.push({ k: 'leaf', x: x + rnd(-8, 8), y: y + rnd(-6, 6), vx: rnd(-40, 40), vy: rnd(-60, -20), life: .7, c: pick(['#a0703f', '#c98a4b', '#6b8e23']) }); }
function drawChopTree(g, id, x, y, t, kind) {
  const st = treeState(id);
  if (st === 'stump') { softShadow(g, x, y - 1, 12, 4, .2); spr(g, winterArt() ? 'w_stump' : 't_stump', x, y + 2, .5, 1, .9); return; }
  if (st === 'sapling') { drawSapling(g, x, y, t, 1); return; }
  const sk = shakeT[id] > 0 ? Math.sin(t * 60) * 2 * shakeT[id] / .35 : 0; if (shakeT[id] > 0) shakeT[id] -= 1 / 60;
  g.save(); g.translate(sk, 0); drawTree(g, x, y, t, kind, x + y); g.restore();
}
function drawSapling(g, x, y, t, big) {
  softShadow(g, x, y - 1, 8, 3, .2); const s = big ? 1 : .75, sw = Math.sin(t * 2 + x) * 1;
  pxRect(g, x - 1, y - 14 * s, 2, 14 * s, '#6b4a2a');
  g.fillStyle = '#3e8e41'; for (const [dx, dy, r] of [[-4, -14, 4], [4, -15, 4], [0, -19, 5], [-2, -10, 3], [3, -9, 3]]) { circ(g, x + dx * s + sw, y + dy * s, r * s); g.fill(); }
  g.fillStyle = '#66bb6a'; circ(g, x - 1 * s + sw, y - 20 * s, 2 * s); g.fill();
}

// ---------- mato que nasce todo dia (cortar dá fibra e às vezes semente) ----------
let WEED_SPOTS = null;
function weedSpots() {
  if (WEED_SPOTS) return WEED_SPOTS; const m = MAPS.farm, out = [];
  const areas = [[2, 2, 16, 8], [26, 13, 44, 17], [2, 21, 19, 31], [27, 27, 44, 31], [36, 18, 44, 22]];
  for (const [x0, y0, x1, y1] of areas) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (m.get(x, y) !== T.GRASS || !canStand(m, tc(x), tc(y) + 4)) continue; if (POMAR.some(([px, py]) => Math.abs(px - x) <= 1 && Math.abs(py - y) <= 1)) continue; if (hash(x, y, 91) < .32) out.push([x, y]); }
  return (WEED_SPOTS = out);
}
function weedOn(i) { const d = gameClock().dayN; if (hash(d, i, 93) > .3) return false; return !(natW().cut || {})[d + '_' + i]; }
function cutWeed(i, x, y) {
  const d = gameClock().dayN; patch({ nat: { cut: { [d + '_' + i]: 1 } } });
  invAdd('fibra', 1); let extra = ''; if (Math.random() < .12) { const opts = Object.keys(CROPS).filter(k => CROPS[k].lvl <= level()); const k = pick(opts); seedAdd(k, 1); extra = ' + semente de ' + IT[k].n; }
  addXp(1); sfx('plant'); floatText('+1 Fibra' + extra, '#c5e1a5'); for (let k = 0; k < 6; k++) particles.push({ k: 'leaf', x: x + rnd(-6, 6), y: y - 8, vx: rnd(-50, 50), vy: rnd(-70, -20), life: .8, c: pick(['#7cb342', '#9ccc65', '#558b2f']) });
  ev('weed', {}); stat('weed');
}
function drawWeed(g, i, x, y, t) { const v = Math.floor(hash(i, 5) * 3); const sw = Math.sin(t * 2 + i) * .05; g.save(); g.translate(x, y); g.transform(1, 0, sw, 1, 0, 0); spr(g, winterArt() ? 'wtallgrass' : ['tallgrass', 'tallgrass2', 'fern'][v], 0, 2, .5, 1, v === 2 ? .7 : .85); g.restore(); }

// ---------- pomar: mudas viram árvores que dão fruta ----------
const POMAR = [[6, 23], [9, 23], [12, 23], [6, 26], [10, 26], [13, 27]];
const FRUIT = { muda_laranja: { f: 'laranja', grow: 30, every: 15, n: 3, c: '#f59e0b' }, muda_manga: { f: 'manga', grow: 45, every: 20, n: 3, c: '#f2c14e' }, muda_jabuticaba: { f: 'jabuticaba', grow: 60, every: 18, n: 5, c: '#2b1530' } };
function pomarState(i) { const s = (natW().po || {})[i]; if (!s || !s.k) return null; const F = FRUIT[s.k], age = (now() - s.t) / N_MIN; const grown = age >= F.grow; const ready = grown && (now() - Math.max(s.h || 0, s.t + F.grow * N_MIN)) / N_MIN >= F.every; return { s, F, age, grown, ready, stage: age < F.grow / 3 ? 0 : age < F.grow ? 1 : 2 }; }
function pomarAct(i, x, y) {
  const P = pomarState(i);
  if (!P) {
    const have = Object.keys(FRUIT).filter(k => invN(k) > 0);
    if (!have.length) { say([['narr', 'Uma cova pronta pro pomar. Compre uma muda de árvore frutífera no Mercado da Cida, na vila, e plante aqui.']]); return; }
    const b = openModal('Plantar no pomar', `<p style="margin-top:0">Escolha a muda. Ela cresce sozinha (mesmo com o jogo fechado) e depois dá fruta pra sempre.</p><div class="grid">${have.map(k => `<div class="it"><div class="top"><canvas data-ic="${k}"></canvas><div><b>${esc(IT[k].n)}</b><br><small>Vira árvore em ${FRUIT[k].grow} min · fruta a cada ${FRUIT[k].every} min</small></div></div><button class="pri" data-mu="${k}">Plantar</button></div>`).join('')}</div>`);
    paintIcons(b); b.querySelectorAll('[data-mu]').forEach(el => el.onclick = () => { const k = el.dataset.mu; if (invN(k) < 1) return; invAdd(k, -1); patch({ nat: { po: { [i]: { k, t: now(), h: 0, by: ME } } } }); closeModal(); sfx('plant'); burst(x, y - 10, 'spark', 10); toast('Plantou uma ' + IT[k].n + '!'); ev('tree', {}); stat('tree'); });
    return;
  }
  if (!P.grown) { toast(IT[P.F.f].n.replace(/^./, c => c) + ': a árvore fica adulta em ' + Math.ceil(P.F.grow - P.age) + ' min.'); return; }
  if (!P.ready) { const left = P.F.every - (now() - Math.max(P.s.h || 0, P.s.t + P.F.grow * N_MIN)) / N_MIN; toast('Frutas novas em ' + Math.ceil(left) + ' min.'); return; }
  const n = P.F.n + (W.after ? 1 : 0); patch({ nat: { po: { [i]: { h: now() } } } }); invAdd(P.F.f, n); addXp(4); sfx('harvest'); floatText('+' + n + ' ' + IT[P.F.f].n, '#ffe082'); ev('harvest', { it: P.F.f }); shakeT['po' + i] = .35;
}
function drawPomar(g, i, x, y, t) {
  const P = pomarState(i);
  if (!P) { g.fillStyle = 'rgba(90,60,30,.55)'; ell(g, x, y - 2, 10, 4); g.fill(); g.fillStyle = 'rgba(60,40,20,.5)'; ell(g, x, y - 2, 6, 2); g.fill(); return; }
  if (P.stage < 2) { drawSapling(g, x, y, t, P.stage); return; }
  const sk = shakeT['po' + i] > 0 ? Math.sin(t * 60) * 2 : 0; if (shakeT['po' + i] > 0) shakeT['po' + i] -= 1 / 60;
  softShadow(g, x + 2, y - 2, 20, 7, .2); g.save(); g.translate(sk, 0); spr(g, winterArt() ? 'w_bushTree' : 't_bushTree', x, y + 2, .5, 1, .75);
  if (P.ready) { for (let k = 0; k < 7; k++) { const fx = x + (hash(i, k, 1) - .5) * 34, fy = y - 22 - hash(i, k, 2) * 30; g.fillStyle = P.F.c; circ(g, fx, fy, P.F.f === 'jabuticaba' ? 2 : 2.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(fx - 1, fy - 1.5, 1, 1); } }
  g.restore();
}

// ---------- bancada: fazer coisas com madeira e fibra ----------
const CRAFT = [
  { id: 'espantalho', n: 'Espantalho', d: 'As plantas da horta crescem 15% mais rápido.', need: { madeira: 6, fibra: 8 } },
  { id: 'abelhas', n: 'Caixa de abelhas', d: 'Dá mel a cada 20 minutos (perto das flores do pomar).', need: { madeira: 10, fibra: 4 } },
  { id: 'comedouro', n: 'Comedouro dos bichos', d: 'Galinhas e vaca produzem 20% mais rápido.', need: { madeira: 8, fibra: 6 } },
  { id: 'banquinho', n: 'Banco do pomar', d: 'Um banco de madeira pra sentar juntinhos no pomar.', need: { madeira: 6 } },
  { id: 'regador', n: 'Irrigação da horta', d: 'Canos de madeira que regam a horta: plantas crescem mais 10% rápido.', need: { madeira: 14, fibra: 10 }, lvl: 5 }
];
function crafted(id) { return !!(natW().cr || {})[id]; }
function openBench() {
  let h = `<p style="margin-top:0">Corte árvores (madeira) e mato (fibra) pelo sítio pra construir coisas. Você tem <b>${invN('madeira')} madeira</b> e <b>${invN('fibra')} fibra</b>.</p><div class="grid">`;
  for (const C of CRAFT) {
    const done = crafted(C.id), can = Object.entries(C.need).every(([k, n]) => invN(k) >= n) && (!C.lvl || level() >= C.lvl);
    h += `<div class="it" style="${done ? 'background:#ecfdf5' : ''}"><b>${esc(C.n)}</b><small>${esc(C.d)}</small><small>${Object.entries(C.need).map(([k, n]) => esc(IT[k].n) + ' ' + invN(k) + '/' + n).join(' · ')}${C.lvl ? ' · nível ' + C.lvl : ''}</small>${done ? '<b style="color:#16a34a">Construído</b>' : `<button class="pri" data-cf="${C.id}" ${can ? '' : 'disabled'}>Construir</button>`}</div>`;
  }
  const b = openModal('Bancada de marcenaria', h + '</div>');
  b.querySelectorAll('[data-cf]').forEach(el => el.onclick = () => { const C = CRAFT.find(c => c.id === el.dataset.cf); if (crafted(C.id) || !Object.entries(C.need).every(([k, n]) => invN(k) >= n)) return; for (const [k, n] of Object.entries(C.need)) invAdd(k, -n); patch({ nat: { cr: { [C.id]: ME } } }); addXp(25); sfx('level'); celebrate(); toast('Construiu: ' + C.n + '!', 3500); ev('craft', { it: C.id }); stat('craft'); closeModal(); });
}
function cropSpeed() { return (crafted('espantalho') ? .85 : 1) * (crafted('regador') ? .9 : 1); }
function animSpeed() { return crafted('comedouro') ? .8 : 1; }
function honeyReady() { return crafted('abelhas') && now() - ((natW().mel) || 0) >= 20 * N_MIN; }
function collectHoney() { if (!honeyReady()) { const l = 20 - (now() - (W.nat.mel || 0)) / N_MIN; toast('As abelhas ainda estão trabalhando. Mel em ' + Math.ceil(l) + ' min.'); return; } patch({ nat: { mel: now() } }); invAdd('mel', 2); addXp(3); sfx('harvest'); floatText('+2 Mel', '#ffe082'); ev('harvest', { it: 'mel' }); }
function drawWoodBench(g, x, y) { softShadow(g, x, y, 20, 5, .2); pxRect(g, x - 18, y - 14, 36, 4, '#3b2414'); pxRect(g, x - 17, y - 13, 34, 2, '#a0703f'); pxRect(g, x - 16, y - 10, 3, 10, '#3b2414'); pxRect(g, x + 13, y - 10, 3, 10, '#3b2414'); pxRect(g, x - 18, y - 22, 36, 3, '#3b2414'); pxRect(g, x - 17, y - 21, 34, 1, '#c98a4b'); }
function drawWorkbench(g, x, y, t) {
  softShadow(g, x, y, 22, 5, .22);
  pxRect(g, x - 22, y - 20, 44, 6, '#3b2414'); pxRect(g, x - 21, y - 19, 42, 4, '#b07a45'); pxRect(g, x - 21, y - 19, 42, 1, '#d79a5c');
  for (const lx of [x - 19, x + 16]) pxRect(g, lx, y - 14, 3, 14, '#3b2414');
  pxRect(g, x - 18, y - 8, 36, 2, '#5a3a1f');
  // ferramentas
  pxRect(g, x - 12, y - 28, 2, 9, '#6b4a2a'); pxRect(g, x - 15, y - 29, 7, 4, '#9aa3ad'); pxRect(g, x - 15, y - 29, 7, 1, '#cfd6dd');
  pxRect(g, x + 6, y - 24, 10, 4, '#8a5a2b'); pxRect(g, x + 8, y - 27, 6, 3, '#a0703f');
  if (invN('madeira') >= 6 && CRAFT.some(c => !crafted(c.id)) && Math.sin(t * 3) > 0) pxRect(g, x - 1, y - 38, 2, 6, '#ffcc33');
}
function drawBeehive(g, x, y, t) {
  softShadow(g, x, y, 12, 4, .22); pxRect(g, x - 10, y - 4, 20, 4, '#3b2414');
  for (let i = 0; i < 3; i++) { pxRect(g, x - 9, y - 10 - i * 7, 18, 7, '#3b2414'); pxRect(g, x - 8, y - 9 - i * 7, 16, 5, i % 2 ? '#e0b060' : '#f0c878'); }
  pxRect(g, x - 11, y - 28, 22, 4, '#7a4a24'); pxRect(g, x - 2, y - 8, 4, 2, '#2b1a10');
  for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; pxRect(g, Math.round(x + Math.cos(a) * 14), Math.round(y - 24 + Math.sin(a * 1.3) * 6), 2, 2, '#ffd54a'); }
  if (honeyReady()) { const k = (Math.sin(t * 4) + 1) / 2; star(g, x + 12, y - 34 - k * 3, 2 + k, 'rgba(255,240,150,.9)'); }
}

// ---------- coloca tudo no sítio ----------
function addNatureObjects() {
  const m = MAPS.farm;
  // remove as árvores decorativas que agora são "de cortar"
  m.objs = m.objs.filter(o => !(o.tree2 || (o.tree && CHOP_TREES.some(([x, y]) => Math.abs(o.x - tc(x)) < 8 && Math.abs(o.y - (tc(y) + 10)) < 2))));
  for (const [x, y, k] of CHOP_TREES) {
    if (!canStand(m, tc(x), tc(y) + 4)) { /* lugar ocupado: tudo bem, a árvore ocupa */ }
    const id = 't' + x + '_' + y, X = tc(x), Y = tc(y) + 10;
    addObj(m, { x: X, y: Y, box: [18, 10], r: 30, chopId: id, label: () => { const s = treeState(id); return s === 'tree' ? 'Cortar árvore (madeira)' : s === 'stump' ? 'Toquinho' : 'Muda crescendo'; }, act: () => chopTree(id, X, Y), draw: (g, t) => drawChopTree(g, id, X, Y, t, k) });
  }
  weedSpots().forEach(([x, y], i) => { const X = tc(x) + (hash(x, y, 4) - .5) * 10, Y = tc(y) + 8; addObj(m, { x: X, y: Y, noBox: 1, r: 20, label: 'Cortar o mato', cond: () => weedOn(i), act: () => cutWeed(i, X, Y), draw: (g, t) => drawWeed(g, i, X, Y, t) }); });
  POMAR.forEach(([x, y], i) => { const X = tc(x), Y = tc(y) + 10; addObj(m, { x: X, y: Y, box: [14, 8], r: 28, label: () => { const P = pomarState(i); return !P ? 'Cova do pomar: plantar muda' : P.ready ? 'Colher ' + IT[P.F.f].n : P.grown ? 'Árvore de ' + IT[P.F.f].n : 'Muda crescendo'; }, act: () => pomarAct(i, X, Y), draw: (g, t) => drawPomar(g, i, X, Y, t) }); });
  addObj(m, { x: tc(9), y: tc(21) + 14, noBox: 1, draw: g => drawSign(g, tc(9), tc(21) + 14, 'Pomar') });
  addObj(m, { x: tc(17), y: tc(8) + 6, box: [40, 8], r: 30, label: 'Bancada de marcenaria', act: () => openBench(), draw: (g, t) => drawWorkbench(g, tc(17), tc(8) + 6, t) });
  addObj(m, { x: tc(13), y: tc(19), noBox: 1, cond: () => crafted('espantalho'), draw: g => { softShadow(g, tc(13), tc(19), 8, 3, .2); spr(g, 'scarecrow', tc(13), tc(19) + 2, .5, 1, .8); } });
  addObj(m, { x: tc(15), y: tc(25) + 8, box: [18, 8], r: 26, cond: () => crafted('abelhas'), label: () => honeyReady() ? 'Pegar mel' : 'Caixa de abelhas', act: () => collectHoney(), draw: (g, t) => drawBeehive(g, tc(15), tc(25) + 8, t) });
  addObj(m, { x: tc(9) + 16, y: tc(29) + 6, box: [36, 8], cond: () => crafted('banquinho'), draw: g => drawWoodBench(g, tc(9) + 16, tc(29) + 6) });
  addObj(m, { x: tc(38), y: tc(8) + 8, noBox: 1, cond: () => crafted('comedouro'), draw: g => { softShadow(g, tc(38), tc(8) + 8, 14, 3, .2); pxRect(g, tc(38) - 14, tc(8) + 1, 28, 7, '#3b2414'); pxRect(g, tc(38) - 13, tc(8) + 2, 26, 4, '#a0703f'); pxRect(g, tc(38) - 12, tc(8) + 1, 24, 2, '#e9c46a'); } });
  addObj(m, { x: tc(4), y: tc(17), noBox: 1, floor: 1, cond: () => crafted('regador'), draw: g => { pxRect(g, tc(4) + 10, tc(14) - 6, 4, tc(20) - tc(14), '#6b4a2a'); for (let r = 14; r <= 19; r++) pxRect(g, tc(4) + 12, tc(r) - 1, tc(13) - tc(4), 2, 'rgba(107,74,42,.75)'); } });
  WEED_SPOTS = null;
}
