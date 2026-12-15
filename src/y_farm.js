// ===================== O SÍTIO CRESCE: terrenos, padaria e máquinas (estilo Hay Day) =====================

// ---------- terrenos à venda ----------
const LAND = {
  t1: { n: 'Fundo da horta', d: '+27 canteiros: as três últimas fileiras da horta.', lvl: 6, cost: 2500, sign: [9, 17] },
  t2: { n: 'Terreno do leste', d: '+21 canteiros novos, do outro lado da estrada, perto do lago.', lvl: 10, cost: 6000, sign: [34, 16] }
};
const EAST = { x: 31, y: 15, w: 7, h: 3, first: 54 }; // canteiros 54..74
function landOwned(id) { return !!(W && W.land && W.land[id]); }
function plotsUnlocked() { if (!W) return 12; if (W.after || landOwned('t1')) return 54; return Math.min(27, 12 + (level() - 1) * 4); }
function plotOpen(i) { return i < 54 ? i < plotsUnlocked() : landOwned('t2') && i < EAST.first + EAST.w * EAST.h; }
function plotLockText(i) {
  if (i >= 54) return 'à venda';
  if (i >= 27 && !landOwned('t1') && !W.after) return level() >= LAND.t1.lvl ? 'à venda' : 'nível ' + LAND.t1.lvl;
  return 'nível ' + plotLevel(i);
}
function plotLockMsg(i) {
  if (i >= 54 || (i >= 27 && !landOwned('t1') && !W.after)) { openLand(); return; }
  toast('Esse canteiro libera no nível ' + plotLevel(i) + '.');
}
function openPlots() { const L = []; for (let j = 0; j < plotsUnlocked(); j++) L.push(j); if (landOwned('t2')) for (let j = 0; j < EAST.w * EAST.h; j++) L.push(EAST.first + j); return L; }
function landInit() {
  if (!W || W.flags.landInit) return;
  // quem já tinha mais de 27 canteiros (pelo nível ou plantado) ganha o fundo da horta de presente
  const old = Math.min(54, 12 + (level() - 1) * 4); let used = false; for (let j = 27; j < 54; j++) if (W.plots['p' + j] && W.plots['p' + j].c) used = true;
  patch({ flags: { landInit: 1 }, ...((old > 27 || used) ? { land: { t1: 'presente' } } : {}) });
}
function openLand(focus) {
  let h = '<p style="margin-top:0">O sítio tá ficando bonito! Quando a fazenda cresce, dá pra comprar terreno e plantar mais.</p><div class="grid">';
  for (const [id, L] of Object.entries(LAND)) {
    const own = landOwned(id), lv = level() >= L.lvl;
    h += `<div class="it"><b>${own ? '✅ ' : '🪧 '}${esc(L.n)}</b><small>${esc(L.d)}</small><small>${own ? 'É de vocês!' : 'Nível ' + L.lvl + ' · R$ ' + L.cost.toLocaleString('pt-BR')}</small>${own ? '' : `<button class="pri" data-land="${id}" ${lv ? '' : 'disabled'}>${lv ? 'Comprar' : '🔒 Nível ' + L.lvl}</button>`}</div>`;
  }
  const b = openModal('🪧 Terrenos à venda', h + '</div>');
  b.onclick = e => { const x = e.target.closest('[data-land]'); if (!x) return; const L = LAND[x.dataset.land]; if (level() < L.lvl || landOwned(x.dataset.land) || !spend(L.cost)) return; patch({ land: { [x.dataset.land]: ME } }); sfx('win'); celebrate(); toast('🪧 Terreno comprado: ' + L.n + '!', 4000); ev('land', { it: x.dataset.land }); for (const k in staticCache) delete staticCache[k]; closeModal(); };
}
function drawSaleSign(g, x, y, t, txt) {
  pxRect(g, x - 2, y - 26, 4, 26, '#6b4423');
  pxRect(g, x - 22, y - 40, 44, 18, '#7a5134'); pxRect(g, x - 20, y - 38, 40, 14, '#f5e6c8');
  g.fillStyle = '#b91c1c'; g.font = '700 8px Fredoka'; g.textAlign = 'center'; g.fillText(txt, x, y - 28);
}
function drawEastPlot(g, i, x, y, t) {
  g.imageSmoothingEnabled = false; const p = W.plots['p' + i], wet = p && p.c && p.w, ox = wet ? 160 : 0, oy = winterArt() && !wet ? 128 : 0;
  g.drawImage(ART.im.tilled_soil, 32 + ox, 32 + oy, 32, 32, Math.round(x - 16), Math.round(y - 16), 32, 32);
}

// ---------- padaria e máquinas ----------
Object.assign(IT, {
  paoqueijo: { n: 'Pão de queijo', ic: 'bread', c: '#f6d365', p: 70, food: 1 },
  sonho: { n: 'Sonho de padaria', ic: 'bread', c: '#f7c59f', p: 95, food: 1, gift: 1 },
  broa: { n: 'Broa de milho', ic: 'bread', c: '#e9c46a', p: 60, food: 1 },
  cookie: { n: 'Cookie', ic: 'box', c: '#a0703f', p: 65, food: 1, gift: 1 },
  rosca: { n: 'Rosca de laranja', ic: 'cake', c: '#f59e0b', p: 140, food: 1 },
  manteiga: { n: 'Manteiga', ic: 'cheese', c: '#fde68a', p: 70 },
  iogurte: { n: 'Iogurte de morango', ic: 'bottle', c: '#fbcfe8', p: 85, food: 1 },
  doceleite: { n: 'Doce de leite', ic: 'bottle', c: '#c08040', p: 95, food: 1, gift: 1 },
  sucolaranja: { n: 'Suco de laranja', ic: 'bottle', c: '#fb923c', p: 80, food: 1 },
  sucouva: { n: 'Suco de uva', ic: 'bottle', c: '#7c3aed', p: 100, food: 1 },
  sucomorango: { n: 'Suco de morango', ic: 'bottle', c: '#f43f5e', p: 90, food: 1 },
  sucomelancia: { n: 'Suco de melancia', ic: 'bottle', c: '#ef4444', p: 120, food: 1 },
  geleia: { n: 'Geleia de morango', ic: 'bottle', c: '#be123c', p: 130, food: 1, gift: 1 },
  doceabobora: { n: 'Doce de abóbora', ic: 'bottle', c: '#f08a24', p: 120, food: 1 },
  bombom: { n: 'Bombom de morango', ic: 'box', c: '#5a3220', p: 110, food: 1, gift: 1 },
  mangada: { n: 'Doce de manga', ic: 'bottle', c: '#f2c14e', p: 140, food: 1 }
});
const MACH = {
  padaria: { n: 'Padaria', e: '🥖', lvl: 7, cost: 2000, slots: 2, rec: {
    pao: { need: { trigo: 2 }, t: 60, xp: 5, out: 3 },
    paoqueijo: { need: { queijo: 1, ovo: 1, leite: 1 }, t: 120, xp: 8 },
    broa: { need: { milho: 2, leite: 1 }, t: 120, xp: 8 },
    cookie: { need: { trigo: 1, chocolate: 1, ovo: 1 }, t: 90, xp: 8 },
    sonho: { need: { trigo: 2, ovo: 1, leite: 1 }, t: 180, xp: 11 },
    rosca: { need: { trigo: 2, ovo: 2, laranja: 1 }, t: 240, xp: 15 } } },
  laticinios: { n: 'Laticínios', e: '🧀', lvl: 12, cost: 3500, slots: 2, rec: {
    queijo: { need: { leite: 2 }, t: 60, xp: 6 },
    manteiga: { need: { leite: 3 }, t: 90, xp: 8 },
    iogurte: { need: { leite: 2, morango: 1 }, t: 120, xp: 10 },
    doceleite: { need: { leite: 3 }, t: 180, xp: 12 } } },
  sucos: { n: 'Máquina de sucos', e: '🧃', lvl: 14, cost: 5000, slots: 2, rec: {
    sucolaranja: { need: { laranja: 3 }, t: 90, xp: 9 },
    sucomorango: { need: { morango: 3 }, t: 90, xp: 10 },
    sucouva: { need: { uva: 3 }, t: 120, xp: 11 },
    sucomelancia: { need: { melancia: 1 }, t: 150, xp: 13 } } },
  doces: { n: 'Fábrica de doces', e: '🍬', lvl: 16, cost: 8000, slots: 2, rec: {
    bombom: { need: { chocolate: 2, morango: 1 }, t: 120, xp: 12 },
    geleia: { need: { morango: 4 }, t: 180, xp: 14 },
    doceabobora: { need: { abobora: 1, leite: 1 }, t: 180, xp: 14 },
    mangada: { need: { manga: 3 }, t: 240, xp: 17 } } }
};
const FACTORY = { x: 34, y: 13 }; // prédio "Padaria & Máquinas" no sítio
function machOwned(id) { return !!(W && W.mach && W.mach[id] && W.mach[id].own); }
function factoryOn() { return machOwned('padaria'); }
function srcHint(k) {
  if (IT[k] && IT[k].b) return 'compra no mercado';
  if (CROPS[k]) return 'planta na horta';
  return { ovo: 'galinheiro', leite: 'vaca do curral', laranja: 'pomar', manga: 'pomar', jabuticaba: 'pomar', mel: 'caixa de abelhas', queijo: 'Laticínios ou fogão' }[k] || 'produz no sítio';
}
function machReady() { let n = 0; for (const id in MACH) if (machOwned(id)) for (let s = 0; s < MACH[id].slots; s++) { const q = W.mach[id]['s' + s]; if (q && q.r && now() - q.t >= MACH[id].rec[q.r].t * 1000) n++; } return n; }
function openFactory(tab) {
  const ids = Object.keys(MACH); tab = tab && MACH[tab] ? tab : (ids.find(id => machOwned(id) && machHasReady(id)) || 'padaria');
  const M = MACH[tab], own = machOwned(tab);
  let h = `<div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">${ids.map(id => `<button data-tab="${id}" class="${id === tab ? 'pri' : ''}">${MACH[id].e} ${esc(MACH[id].n)}${machOwned(id) ? '' : ' 🔒'}</button>`).join('')}</div>`;
  if (!own) {
    const lv = level() >= M.lvl;
    h += `<div class="it"><b>${M.e} ${esc(M.n)}</b><small>Produz: ${Object.keys(M.rec).map(k => esc(IT[k].n)).join(', ')}.</small><small>Nível ${M.lvl} · R$ ${M.cost.toLocaleString('pt-BR')}</small><button class="pri" data-buy="${tab}" ${lv ? '' : 'disabled'}>${lv ? (tab === 'padaria' ? 'Construir a padaria' : 'Comprar a máquina') : '🔒 Libera no nível ' + M.lvl}</button></div>`;
  } else {
    const S = W.mach[tab]; h += '<div class="grid">';
    for (let s = 0; s < M.slots; s++) { const q = S['s' + s]; if (q && q.r) { const left = M.rec[q.r].t - (now() - q.t) / 1000; h += `<div class="it"><div class="top"><canvas data-ic="${q.r}"></canvas><div><b>${esc(IT[q.r].n)}${(M.rec[q.r].out || 1) > 1 ? ' ×' + M.rec[q.r].out : ''}</b><br><small>${left > 0 ? 'Pronto em ' + fmtT(left) : 'Pronto!'}</small></div></div>${left <= 0 ? `<button class="pri" data-get="${s}">Pegar</button>` : ''}</div>`; } else h += `<div class="it"><b>Espaço ${s + 1}</b><small>Livre</small></div>`; }
    h += '</div><h3>O que dá pra fazer</h3><div class="grid">';
    const free = [...Array(M.slots).keys()].find(s => !(S['s' + s] && S['s' + s].r));
    for (const [r, R] of Object.entries(M.rec)) {
      const miss = Object.entries(R.need).filter(([k, n]) => invN(k) < n), can = !miss.length;
      const buyable = miss.length && miss.every(([k]) => IT[k] && IT[k].b), cost = miss.reduce((a, [k, n]) => a + (IT[k].b || 0) * (n - invN(k)), 0);
      h += `<div class="it"><div class="top"><canvas data-ic="${r}"></canvas><div><b>${esc(IT[r].n)}${(R.out || 1) > 1 ? ' ×' + R.out : ''}</b><br><small>${fmtT(R.t)} · vende por R$ ${IT[r].p * (R.out || 1)}</small></div></div>
        <small>${Object.entries(R.need).map(([k, n]) => `<span style="${invN(k) >= n ? 'color:#16a34a' : 'color:#dc2626'}">${esc(IT[k].n)} ${invN(k)}/${n}</span>`).join(' · ')}</small>
        ${miss.length ? `<small style="opacity:.75">Falta: ${miss.map(([k, n]) => esc(IT[k].n) + ' (' + srcHint(k) + ')').join(', ')}</small>` : ''}
        ${can ? `<button class="pri" data-mk="${r}" ${free !== undefined ? '' : 'disabled'}>${free !== undefined ? 'Produzir' : 'Espaços cheios'}</button>` : buyable ? `<button data-fill="${r}">🛒 Comprar o que falta · R$ ${cost}</button>` : ''}</div>`;
    }
    h += '</div>';
  }
  const b = openModal('🏭 Padaria & Máquinas', h); paintIcons(b);
  b.onclick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.tab) { openFactory(x.dataset.tab); return; }
    if (x.dataset.buy) { const id = x.dataset.buy, Mb = MACH[id]; if (level() < Mb.lvl || machOwned(id) || !spend(Mb.cost)) return; patch({ mach: { [id]: { own: ME } } }); sfx('win'); celebrate(); toast(Mb.e + ' ' + Mb.n + ' é de vocês!', 3500); ev('build', { it: id }); for (const k in staticCache) delete staticCache[k]; openFactory(id); return; }
    if (x.dataset.get !== undefined) { const q = W.mach[tab]['s' + x.dataset.get]; if (!q || !q.r) return; const r = q.r, R = M.rec[r]; if (now() - q.t < R.t * 1000) return; patch({ mach: { [tab]: { ['s' + x.dataset.get]: { r: '', t: 0 } } } }); invAdd(r, R.out || 1); addXp(R.xp); sfx('harvest'); ev('make', { it: r, k: tab }); openFactory(tab); return; }
    if (x.dataset.fill) { const R = M.rec[x.dataset.fill], miss = Object.entries(R.need).filter(([k, n]) => invN(k) < n), cost = miss.reduce((a, [k, n]) => a + IT[k].b * (n - invN(k)), 0); if (!spend(cost)) return; for (const [k, n] of miss) invAdd(k, n - invN(k)); sfx('coin'); toast('Comprado o que faltava!'); openFactory(tab); return; }
    if (x.dataset.mk) { const r = x.dataset.mk, R = M.rec[r], S = W.mach[tab], free = [...Array(M.slots).keys()].find(s => !(S['s' + s] && S['s' + s].r)); if (free === undefined || !Object.entries(R.need).every(([k, n]) => invN(k) >= n)) return; for (const [k, n] of Object.entries(R.need)) invAdd(k, -n); patch({ mach: { [tab]: { ['s' + free]: { r, t: now(), by: ME } } } }); sfx('plant'); toast('Produzindo: ' + IT[r].n); openFactory(tab); }
  };
}
function machHasReady(id) { const M = MACH[id]; for (let s = 0; s < M.slots; s++) { const q = W.mach[id]['s' + s]; if (q && q.r && now() - q.t >= M.rec[q.r].t * 1000) return true; } return false; }
function drawFactory(g, x, y, t) {
  if (!factoryOn()) { drawSaleSign(g, x, y, t, level() >= MACH.padaria.lvl ? 'PADARIA?' : 'NÍVEL ' + MACH.padaria.lvl); return; }
  const n = OBJ_IDX.shop_c0 ? 'shop_c0' : 'shop_b0', s = .5;
  softShadow(g, x, y - 2, sprW(n) * s / 2, 5, .16); spr(g, n, x, y, .5, 1, s);
  plaque(g, x, y - sprH(n) * s * .55, 'Padaria & Máquinas', 8);
  const owned = Object.keys(MACH).filter(machOwned); owned.forEach((id, i) => { g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(MACH[id].e, x - (owned.length - 1) * 9 + i * 18, y - sprH(n) * s - 4); });
  if (machReady()) { const by = y - sprH(n) * s - 18 + Math.sin(t * 4) * 2; g.fillStyle = '#16a34a'; circ(g, x + 26, by, 8); g.fill(); g.fillStyle = '#fff'; g.font = '700 10px Fredoka'; g.fillText('✓', x + 26, by + 4); }
  if (isNight()) { g.fillStyle = 'rgba(255,214,120,.3)'; g.fillRect(x - 12, y - 30, 14, 12); }
}
function addFarmGrowthObjects() {
  const m = MAPS.farm; addVisitBubble();
  // canteiros do terreno do leste
  for (let r = 0; r < EAST.h; r++) for (let c = 0; c < EAST.w; c++) {
    const i = EAST.first + r * EAST.w + c, px = EAST.x + c, py = EAST.y + r;
    addObj(m, { x: tc(px), y: tc(py) + 10, plot: i, floor: 1, label: 'Canteiro', cond: () => landOwned('t2'), act: () => plotAct(i), draw: (g, t) => drawEastPlot(g, i, tc(px), tc(py), t), r: 20 });
    addObj(m, { x: tc(px), y: tc(py) + 11, noBox: 1, cond: () => { const p = W.plots['p' + i]; return landOwned('t2') && !!(p && p.c); }, draw: (g, t) => drawPlotCrop(g, i, tc(px), tc(py), t) });
  }
  // o mato some de onde vira terreno ou prédio
  const inRect = (o, x0, y0, x1, y1) => o.x >= tc(x0) && o.x < tc(x1) && o.y >= tc(y0) && o.y < tc(y1);
  for (const o of m.objs) if (o.label === 'Cortar o mato') {
    const c0 = o.cond || (() => true);
    if (inRect(o, EAST.x - .5, EAST.y - .2, EAST.x + EAST.w + .5, EAST.y + EAST.h + .2)) o.cond = () => c0() && !landOwned('t2');
    else if (inRect(o, FACTORY.x - 2, FACTORY.y - 2, FACTORY.x + 2, FACTORY.y + 1.5)) o.cond = () => c0() && !factoryOn();
  }
  // placas de terreno à venda
  for (const [id, L] of Object.entries(LAND)) { const [sx, sy] = L.sign; addObj(m, { x: tc(sx), y: tc(sy) + 12, noBox: 1, r: 26, label: '🪧 ' + L.n + ' (à venda)', cond: () => !landOwned(id) && !(id === 't1' && W.after), act: () => openLand(), draw: (g, t) => drawSaleSign(g, tc(sx), tc(sy) + 12, t, 'À VENDA') }); }
  // prédio da padaria e máquinas
  const fx = tc(FACTORY.x), fy = tc(FACTORY.y) + 4;
  addObj(m, { x: fx, y: fy, box: [64, 14], boxY: -6, r: 44, label: () => !factoryOn() ? '🪧 Terreno pra padaria' : machReady() ? 'Padaria & Máquinas: tem coisa pronta!' : 'Padaria & Máquinas', act: () => openFactory(), draw: (g, t) => drawFactory(g, fx, fy, t) });
}
// "Plantar tudo" também usa os canteiros do terreno novo
function plantAllOpen(k) { let c = 0; for (const j of openPlots()) { if (seedN(k) <= 0) break; const q = W.plots['p' + j]; if (!q || !q.c) { plant(j, k, true); c++; } } return c; }

// ---------- missões: o sítio cresce ----------
Object.assign(CHAPTERS, { 28: 'O sítio cresce' });
MISSIONS.push(
  { id: 'fz_terreno', ch: 28, who: 'any', t: 'Mais terra pra plantar', d: 'Compre um terreno: toque na placa "À VENDA" na horta.', on: 'land', n: 1, lvl: 6, xp: 120, $: 0,
    end: [['pietro', 'Piquituxa, compramos terra! Agora a gente é fazendeiro de verdade.'], ['ana', 'A gente já era. Agora a gente é fazendeiro com dívida.'], ['pietro', '...com muita alface pela frente.']] },
  { id: 'fz_padaria', ch: 28, who: 'any', t: 'Cheirinho de pão', d: 'Construa a padaria no sítio (do lado direito da estrada, perto do lago).', on: 'build', it: 'padaria', n: 1, lvl: 7, xp: 150, $: 0,
    end: [['ana', 'Uma padaria nossa! Eu quero sonho todo domingo.'], ['pietro', 'Sonho de padaria no Sítio Sonho Nosso. Faz sentido demais.']] },
  { id: 'fz_fornada', ch: 28, who: 'any', t: 'Primeira fornada', d: 'Produza 5 coisas na padaria.', on: 'make', n: 5, lvl: 7, pre: 'fz_padaria', xp: 120, $: 150,
    end: [['narr', 'A vila inteira sentiu o cheiro. A Dona Cida veio pedir a receita do pão de queijo.']] },
  { id: 'fz_maquina', ch: 28, who: 'any', t: 'Fábrica de sonhos', d: 'Compre uma máquina na Padaria & Máquinas (Laticínios, Sucos ou Doces).', on: 'build', it: ['laticinios', 'sucos', 'doces'], n: 1, lvl: 12, pre: 'fz_padaria', xp: 250, $: 0,
    end: [['pietro', 'Engenheiro feliz é engenheiro com máquina nova.'], ['ana', 'Só não vai desmontar pra "ver como funciona".'], ['pietro', '...só um pouquinho.']] }
);

// ---------- visitas: com o tempo, moradores vêm até o sítio pedir coisas ----------
const VISITORS = {
  cida: { want: ['ovo', 'leite', 'trigo', 'milho'], hi: 'Ai, meus filhos, acabou tudo na fornada de hoje! Vocês me salvam?', bye: 'Deus abençoe esse sítio! Amanhã tem bolo pros dois.' },
  ze: { want: ['tomate', 'alface', 'milho', 'pao'], hi: 'O X-Sítio tá vendendo igual água! Preciso de reforço.', bye: 'Valeu! Vou botar no cardápio: "ingredientes do casal mais bonito da vila".' },
  hana: { want: ['peixe', 'arroz', 'alface'], hi: 'Hoje o sushi tá lotado. Vocês têm o que eu preciso?', bye: 'Arigatô! Mesa pra dois perto da janela, sempre que quiserem.' },
  neide: { want: ['rosa', 'girassol', 'mel'], hi: 'Tem um noivado na vila e eu fiquei sem flor! Podem me ajudar?', bye: 'O Bento ia adorar ver vocês assim, cuidando de todo mundo.' },
  lucia: { want: ['morango', 'mel', 'ovo'], hi: 'Inventei uma máscara de cabelo de morango e mel. Confia. Me ajuda?', bye: 'Ana Julia, passa no salão que eu testo em você primeiro! ...Pietro, você não.' },
  marcos: { want: ['ovo', 'leite', 'melancia'], hi: 'Fala, casal! Meu shake pós-treino precisa de coisa boa do sítio.', bye: 'Valeu! Agora sim: bíceps de produtor rural.' },
  vale: { want: ['girassol', 'morango', 'uva'], hi: 'Vou fazer um piquenique com o Marcos e quero tudo do sítio de vocês!', bye: 'Vocês são os melhores padrinhos do mundo. Já falei isso? Vou falar de novo.' },
  padre: { want: ['uva', 'pao', 'trigo'], hi: 'Paz e bem! A quermesse é domingo e a barraca da paróquia tá vazia...', bye: 'Que Deus multiplique a colheita de vocês. E a paciência do Pietro no trânsito.' },
  tico: { want: ['milho', 'morango', 'melancia'], hi: 'Oi! Minha mãe falou que se eu pedir com educação vocês ajudam. Por favor?', bye: 'Obrigado! Quando eu crescer eu quero um sítio igual o de vocês!' }
};
function visitOn() { return !!(W && W.visit && W.visit.npc && now() < W.visit.until); }
function visitAvail(k) { if (CROPS[k]) return CROPS[k].lvl <= level(); if (k === 'mel') return W.flags && (W.flags.bees || level() >= 6); if (k === 'peixe') return level() >= 2; return true; }
function visitMake() {
  const ids = Object.keys(VISITORS).filter(id => NPCS[id] && VISITORS[id].want.some(visitAvail)); if (!ids.length) return;
  const npc = pick(ids), V = VISITORS[npc], ks = V.want.filter(visitAvail).sort(() => Math.random() - .5).slice(0, level() >= 8 ? 2 : 1);
  const need = {}; let val = 0; for (const k of ks) { const n = Math.max(1, Math.min(8, Math.round((2 + level() / 3) * (IT[k].p > 40 ? .5 : 1) * (.7 + Math.random() * .6)))); need[k] = n; val += IT[k].p * n; }
  patch({ visit: { npc, need, $: Math.round(val * 1.6 / 5) * 5 + 20, xp: 20 + Math.round(val / 10), t: now(), until: now() + 25 * 60000 }, visitLast: now() });
  toast('🚶 ' + NPCS[npc].n + ' veio até o sítio pedir uma coisa! Tá na frente da casa.', 5000); sfx('gift');
}
function visitTick() {
  if (!W || !player || csOn || level() < 2 || (typeof TUT !== 'undefined' && TUT)) return;
  if (W.visit && W.visit.npc && now() >= W.visit.until) { patch({ visit: { npc: '' } }); if (curMap.id === 'farm') placeNPCs(); return; }
  if (!visitOn() && now() - (W.visitLast || 0) > 8 * 60000 && Math.random() < .2) { visitMake(); if (curMap.id === 'farm') placeNPCs(); }
}
setInterval(() => { try { visitTick(); } catch (e) { } }, 15000);
function openVisit() {
  const v = W.visit, V = VISITORS[v.npc], N = NPCS[v.npc]; if (!visitOn() || !V) return;
  const ok = Object.entries(v.need).every(([k, n]) => invN(k) >= n);
  say([[v.npc, V.hi]], () => {
    const h = `<p style="margin-top:0"><b>${esc(N.n)}</b> precisa de:</p><p>${Object.entries(v.need).map(([k, n]) => `<span style="${invN(k) >= n ? 'color:#16a34a' : 'color:#dc2626'}">${esc(IT[k].n)} ${invN(k)}/${n}</span> <small style="opacity:.7">(${srcHint(k)})</small>`).join('<br>')}</p><p>Paga: <b>R$ ${v.$}</b> · +${v.xp} XP · +1 💞</p><p style="opacity:.7;font-size:13px">Fica aqui mais uns ${Math.max(1, Math.round((v.until - now()) / 60000))} min.</p><div class="row"><button class="pri" id="vGive" ${ok ? '' : 'disabled'}>Entregar</button><button id="vNo">Agora não</button></div>`;
    const b = openModal('🚶 Pedido de ' + N.n, h);
    $('vNo').onclick = () => closeModal();
    $('vGive').onclick = () => { if (!visitOn() || !Object.entries(v.need).every(([k, n]) => invN(k) >= n)) return; for (const [k, n] of Object.entries(v.need)) invAdd(k, -n); const npc = v.npc; patch({ visit: { npc: '' }, love: (W.love || 0) + 1 }); earn(v.$); soldAdd(v.$); addXp(v.xp); sfx('coin'); closeModal(); ev('visit', { it: npc }); say([[npc, VISITORS[npc].bye]]); placeNPCs(); };
  });
}
{ const _place = placeNPCs; placeNPCs = function () { _place(); if (curMap && curMap.id === 'farm' && visitOn() && NPCS[W.visit.npc]) { const x = tc(25), y = tc(11) + 6; npcs.push({ id: W.visit.npc, visitor: 1, x, y, hx: x, hy: y, dir: 0, moving: false, wait: 2, tx: 0, ty: 0 }); } }; }
{ const _talk = talkNPC; talkNPC = function (id, n) { if (n && n.visitor) { n.talking = true; n.dir = player.y < n.y ? 3 : 0; openVisit(); setTimeout(() => { n.talking = false; }, 4000); return; } return _talk(id, n); }; }
function addVisitBubble() { const m = MAPS.farm; addObj(m, { x: 0, y: 0, noBox: 1, noCs: 1, cond: () => visitOn() && curMap.id === 'farm', dyn: () => { const n = npcs.find(q => q.visitor); return n ? { x: n.x, y: n.y + 2 } : { x: 0, y: 0 }; }, draw: (g, t) => { const n = npcs.find(q => q.visitor); if (!n) return; const y = n.y - 70 + Math.sin(t * 4) * 2; g.fillStyle = '#ffcc33'; circ(g, n.x, y, 9); g.fill(); g.fillStyle = '#5a3a00'; g.font = '700 13px Fredoka'; g.textAlign = 'center'; g.fillText('!', n.x, y + 5); } }); }
Object.assign(CHAPTERS, { 29: 'Bons vizinhos' });
MISSIONS.push({ id: 'vz_1', ch: 29, who: 'any', t: 'Bons vizinhos', d: 'Atenda 3 pedidos de moradores que vierem até o sítio (eles aparecem na frente da casa, com um "!").', on: 'visit', n: 3, lvl: 2, xp: 150, $: 150,
  end: [['ana', 'Neco, a vila inteira vem pedir coisa pra gente agora.'], ['pietro', 'É o preço da fama. Somos os fazendeiros mais amados da Vila Aurora.'], ['ana', 'Ou os únicos.'], ['pietro', 'Detalhe.']] });

// ---------- tour rápido da vila depois do casamento ----------
function townSpot(re) { const M = MAPS.town; for (const o of M.objs) { let lb = o.label; try { if (typeof lb === 'function') lb = lb(W); } catch (e) { lb = ''; } if (typeof lb === 'string' && re.test(lb)) return [o.x, o.y]; } return null; }
CUTS.vilaTour = function () {
  const T = MAPS.town, [cx, cy] = townSpot(/^Fonte da praça/) || [tc(26), tc(20)]; const { P, A } = coupleActors(cx, cy + 40, { dir: 0 });
  const sc = mapScene(T, [P, A], { bg: '#2f6a3a' });
  const stop = (re, sp, txt, z = 2) => { const at = townSpot(re); return { sp, txt, minT: .6, enter: () => { const [x, y] = at || [cx, cy]; P.x = x + 22; A.x = x - 22; P.y = A.y = y + 40; P.dir = A.dir = 0; CS.target = [x, y - 30, z]; }, upd: () => { const t = CS.target; camTo(t[0], t[1], t[2], .06); } }; };
  return [
    { enter: () => { useScene(sc); camSet(cx, cy, .9); CS.fade = 1; CS.fadeTo = 0; }, big: 'Bem-vindos à Vila Aurora', auto: 2.5, minT: 1 },
    stop(/^Fonte da praça/, 'narr', 'A praça, o coração da vila. Do sítio, é só descer a estrada lá de baixo.', 1.6),
    stop(/^Mercado da Cida/, 'ana', 'O mercado da Dona Cida: sementes, pão, carne e o que faltar pra cozinha.'),
    stop(/^Lanchonete do Zé/, 'pietro', 'A lanchonete do Seu Zé! Lanche pronto, e ele compra coisa do sítio também.'),
    stop(/^Quadro de pedidos/, 'narr', 'O Quadro de pedidos: a vila pede, vocês entregam e ganham dinheiro e XP.'),
    stop(/^Floricultura/, 'ana', 'A floricultura da Dona Neide. Sementes de flor e buquê pra presentear.'),
    stop(/^Igreja/, 'pietro', 'A igreja onde a gente casou. Missa a dois dá mais XP.'),
    stop(/^Quadra/, 'ana', 'A quadra: vôlei pra mim, pênalti pro Neco.'),
    stop(/^Academia/, 'pietro', 'E a academia. Treinar junto dá coração pro casal.'),
    { sp: 'narr', txt: 'Ainda tem salão, boutique, pet shop, sushi, cinema e galeria. Pra rever: Menu → 🏘 Tour da vila.', minT: .6, upd: () => camTo(cx, cy, 1, .05) }
  ];
};
