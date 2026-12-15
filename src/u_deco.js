// ===================== DECORAR A CASA (estilo The Sims) =====================
// Catálogo de móveis, comprar, posicionar com encaixe na grade, mover, espelhar, guardar e vender.
// Tudo salvo em W.furn = { id: { k, x, y, on (1 colocado, 0 guardado, -1 vendido), fl (espelhado) } }
const FURN_CATS = [['hha', '⭐ Nota'], ['pintar', '🎨 Paredes e chão'], ['sala', '🛋 Sala e mesas'], ['moveis', '🗄 Móveis e luz'], ['planta', '🪴 Plantas'], ['tapete', '🟪 Tapetes'], ['parede', '🖼 Parede'], ['esp', '✨ Especiais'], ['guard', '📦 Guardados']];
const MAKE_TXT = () => ME === 'ana' ? 'Ana Julia fez uma make caprichada. Arrasou!' : 'Pietro tentou passar rímel. Melhor não.';
const FURN = {
  // ---- sala e mesas
  sofaW: { n: 'Sofá branco', s: 'sofaFront', sc: .8, p: 380, cat: 'sala', act: () => hobby('sofa', 'Cochilar no sofá', 4), lab: 'Sofá' },
  sofaG: { n: 'Sofá verde', s: 'sofaFront2', sc: .8, p: 380, cat: 'sala', act: () => hobby('sofa', 'Cochilar no sofá', 4), lab: 'Sofá' },
  sofaC: { n: 'Sofá caramelo (de costas)', s: 'sofaBack', sc: .8, p: 360, cat: 'sala' },
  sofaV: { n: 'Sofá verde (de costas)', s: 'sofaBack2', sc: .8, p: 360, cat: 'sala' },
  tableLow: { n: 'Mesinha de centro', s: 'tableLow', sc: .9, p: 120, cat: 'sala', surf: 12 },
  tableR: { n: 'Mesinha redonda', s: 'tableRound', cr: [0, 0, 32, 32], sc: .75, p: 80, cat: 'sala', surf: 16 },
  tableBig: { n: 'Mesa comprida com toalha', s: 'tableBig', sc: .55, p: 320, cat: 'sala', box: [40, 40] },
  chair: { n: 'Cadeira de madeira', s: 'chair', sc: .8, p: 60, cat: 'sala', box: [16, 8] },
  stool: { n: 'Banquinho', s: 'stool', sc: .8, p: 40, cat: 'sala', box: [14, 6] },
  desk: { n: 'Escrivaninha', s: 'desk', sc: .8, p: 220, cat: 'sala', surf: 20 },
  tvset: { n: 'TV com rack', p: 520, cat: 'sala', vw: 70, vh: 54, box: [60, 10], draw: (g, x, y, t) => { spr(g, 'shelf', x, y + 2, .5, 1, .7); spr(g, 'tv', x, y - 12, .5, 1, .7); }, act: () => tvAct(), lab: 'TV e videogame' },
  // ---- móveis e luz
  lampFloor: { n: 'Abajur de chão', s: 'lampFloor', sc: .75, p: 90, cat: 'moveis', box: [12, 8], light: 1 },
  lampArc: { n: 'Luminária de arco', s: 'lampArc', sc: .8, p: 110, cat: 'moveis', box: [12, 8], light: 1 },
  lampTable: { n: 'Luminária de mesa', s: 'lampTable', sc: .6, p: 70, cat: 'moveis', top: 1, light: 1 },
  bookcase: { n: 'Estante de livros', s: 'bookcase', sc: .62, p: 220, cat: 'moveis', box: [20, 10], act: () => readAct(), lab: 'Ler um livro' },
  wardrobe: { n: 'Armário alto', s: 'wardrobe', sc: .6, p: 260, cat: 'moveis' },
  wardrobe2: { n: 'Cômoda escura', s: 'wardrobe2', sc: .7, p: 180, cat: 'moveis', surf: 22 },
  dresser: { n: 'Cômoda clara', s: 'dresser', sc: .7, p: 180, cat: 'moveis', surf: 22, act: () => hobby('make', MAKE_TXT(), 4), lab: 'Penteadeira (maquiagem)' },
  vanity: { n: 'Penteadeira com espelho', s: 'vanity', sc: .7, p: 280, cat: 'moveis', act: () => hobby('make', MAKE_TXT(), 4), lab: 'Penteadeira (maquiagem)' },
  endtable: { n: 'Criado-mudo', s: 'endtable', sc: .8, p: 70, cat: 'moveis', box: [14, 8], surf: 17 },
  mirror: { n: 'Espelho de chão', s: 'mirror', sc: .7, p: 150, cat: 'moveis', box: [18, 8], act: () => openCustom('mirror'), lab: 'Espelho (trocar o visual)' },
  clock: { n: 'Relógio de pêndulo', s: 'clock', sc: .7, p: 240, cat: 'moveis', box: [12, 8] },
  fireplace: { n: 'Lareira de pedra', s: 'fireplace', sc: .7, p: 600, cat: 'moveis', light: 1, act: () => hobby('lareira', 'Vocês sentam pertinho da lareira. Quentinho e aconchegante.', 5), lab: 'Lareira' },
  fireplace2: { n: 'Lareira de tijolos', s: 'fireplace2', sc: .7, p: 550, cat: 'moveis', light: 1, act: () => hobby('lareira', 'Vocês sentam pertinho da lareira. Quentinho e aconchegante.', 5), lab: 'Lareira' },
  bedS: { n: 'Cama de hóspedes', s: 'bed', sc: .6, p: 420, cat: 'moveis', box: [36, 44], boxY: -4 },
  // ---- plantas
  palm: { n: 'Palmeira no vaso', s: 'plantPot', cr: [0, 22, 32, 52], sc: .6, p: 70, cat: 'planta', box: [12, 8] },
  flowerBox: { n: 'Vasinho de flores', s: 'plantPot', cr: [0, 0, 32, 22], sc: .7, p: 45, cat: 'planta', top: 1 },
  vasePot: { n: 'Vaso azul', s: 'vasePot', sc: .7, p: 60, cat: 'planta', box: [14, 8] },
  vaseFl: { n: 'Plantinha', s: 'vaseFl', sc: .7, p: 35, cat: 'planta', top: 1 },
  flowerPot: { n: 'Vaso de flores', s: 'flowerPot', sc: .8, p: 60, cat: 'planta', box: [14, 8] },
  fern: { n: 'Samambaia', s: 'fern', sc: .55, p: 90, cat: 'planta', box: [22, 8] },
  bouquet: { n: 'Buquê', s: 'bouquet', sc: .9, p: 30, cat: 'planta', top: 1 },
  xmas: { n: 'Árvore de Natal', s: 'xmasTree', sc: .6, p: 300, cat: 'planta', box: [26, 10], light: 1 },
  present: { n: 'Presente', s: 'present1', sc: .7, p: 40, cat: 'planta', top: 1 },
  // ---- tapetes (no chão, dá pra pisar)
  rugP: { n: 'Tapete rosa', s: 'rug', sc: .62, p: 160, cat: 'tapete', floor: 1 },
  rugA: { n: 'Tapete azul', s: 'rug2', sc: .62, p: 160, cat: 'tapete', floor: 1 },
  rugPg: { n: 'Tapetão rosa', s: 'rug', sc: .78, p: 220, cat: 'tapete', floor: 1 },
  rugAg: { n: 'Tapetão azul', s: 'rug2', sc: .78, p: 220, cat: 'tapete', floor: 1 },
  rugPs: { n: 'Tapetinho rosa', s: 'rug', sc: .32, p: 70, cat: 'tapete', floor: 1 },
  rugAs: { n: 'Tapetinho azul', s: 'rug2', sc: .32, p: 70, cat: 'tapete', floor: 1 },
  // ---- parede
  art1: { n: 'Quadro da cachoeira', s: 'painting0', cr: [0, 0, 39, 28], sc: .7, p: 120, cat: 'parede', wall: 1 },
  art2: { n: 'Quadro do veleiro', s: 'painting0', cr: [0, 30, 39, 31], sc: .7, p: 120, cat: 'parede', wall: 1 },
  wreath: { n: 'Guirlanda', s: 'wreath', sc: .9, p: 60, cat: 'parede', wall: 1 },
  garland: { n: 'Festão de Natal', s: 'garland', sc: .7, p: 80, cat: 'parede', wall: 1 },
  stained: { n: 'Janela vitral', s: 'stained', sc: .55, p: 250, cat: 'parede', wall: 1 },
  curtain: { n: 'Cortina dourada', s: 'curtain', sc: .5, p: 140, cat: 'parede', wall: 1 },
  shelf: { n: 'Prateleira', s: 'shelf', sc: .6, p: 90, cat: 'parede', wall: 1 },
  // ---- especiais
  piano: { n: 'Piano', p: 900, cat: 'esp', vw: 36, vh: 34, box: [36, 16], draw: (g, x, y) => drawPiano(g, x, y), act: () => hobby('piano', 'Tocar uma música no piano', 8), lab: 'Piano' },
  vitrola: { n: 'Vitrola', p: 350, cat: 'esp', vw: 28, vh: 36, box: [24, 14], draw: (g, x, y, t) => drawVitrola(g, x, y, t), act: () => hobby('vitrola', 'Dançar um sertanejo na sala', 6), lab: 'Vitrola' },
  aquario: { n: 'Aquário', p: 500, cat: 'esp', vw: 32, vh: 32, box: [30, 14], draw: (g, x, y, t) => drawAquarium(g, x, y, t), act: () => hobby('aquario', 'Ficar olhando os peixinhos', 3), lab: 'Aquário' },
  petbed: { n: 'Caminha do Paçoca', p: 90, cat: 'esp', vw: 38, vh: 18, box: [30, 10], draw: (g, x, y) => drawPetBed(g, x, y), act: () => hobby('caminha', 'Vocês arrumam a caminha do Paçoca. Ele já deita e dá três voltinhas.', 3), lab: 'Caminha do Paçoca' },
  laptop: { n: 'Notebook', s: 'laptop', sc: .8, p: 300, cat: 'esp', top: 1 },
  barrel: { n: 'Barril', s: 'barrel', sc: .6, p: 50, cat: 'esp', box: [14, 8] },
  crate: { n: 'Caixote', s: 'crate', sc: .8, p: 30, cat: 'esp', box: [16, 8] },
  crateIso: { n: 'Caixote de lado', s: 'crateIso', sc: .8, p: 30, cat: 'esp', box: [20, 8] },
};
// ---- móveis principais da casa (dá pra mover e espelhar, mas não vender: as missões usam eles)
const DECO_ON = k => () => !!(W && W.deco[k]);
Object.assign(FURN, {
  cBed: { n: 'Cama de casal', core: 1, vw: 80, vh: 124, box: [90, 70], boxY: -30, draw: (g, x, y, t) => drawBed(g, x, y - 118, t), act: () => bedAct(), lab: 'Cama', r: 46 },
  cNight: { n: 'Criado-mudo com abajur', core: 1, vw: 26, vh: 46, box: [24, 14], draw: (g, x, y) => drawNightstand(g, x, y), light: 1 },
  cCloset: { n: 'Guarda-roupa', core: 1, vw: 42, vh: 72, box: [44, 14], draw: (g, x, y) => drawWardrobe(g, x, y), act: () => openCustom('closet'), lab: 'Guarda-roupa', r: 34 },
  cTub: { n: 'Banheira', core: 1, vw: 80, vh: 32, box: [80, 28], draw: (g, x, y) => drawTub(g, x, y), act: () => hobby('banho', 'Banho de espuma relaxante', 6), lab: 'Banheira', r: 36 },
  cSink: { n: 'Pia com espelho', core: 1, vw: 46, vh: 54, box: [20, 10], draw: (g, x, y) => drawSink(g, x, y), act: () => openCustom('mirror'), lab: 'Espelho', r: 28 },
  cToilet: { n: 'Vaso sanitário', core: 1, vw: 20, vh: 28, box: [18, 12], draw: (g, x, y) => drawToilet(g, x, y) },
  cEasel: { n: 'Cavalete de pintura', core: 1, vw: 36, vh: 50, box: [24, 10], draw: (g, x, y, t) => drawEasel(g, x, y, t), act: () => openPaint(), lab: 'Cavalete: pintar um quadro', r: 30 },
  cDeskPc: { n: 'Mesa do computador', core: 1, vw: 58, vh: 48, box: [56, 14], draw: (g, x, y, t) => drawDesk(g, x, y, t, 'pc'), act: () => jobAct('pietro'), lab: 'Computador (programar)', r: 32 },
  cDeskLaw: { n: 'Mesa de advocacia', core: 1, vw: 58, vh: 48, box: [56, 14], draw: (g, x, y, t) => drawDesk(g, x, y, t, 'law'), act: () => jobAct('ana'), lab: 'Mesa de advocacia', r: 32 },
  cTV: { n: 'TV e videogame', core: 1, vw: 72, vh: 58, box: [60, 10], draw: (g, x, y, t) => drawTV(g, x, y, t), act: () => tvAct(), lab: 'TV e videogame', r: 40 },
  cSofa: { n: 'Sofá da sala', core: 1, vw: 94, vh: 34, box: [84, 22], draw: (g, x, y) => drawSofa(g, x, y), act: () => hobby('sofa', 'Cochilar no sofá', 4), lab: 'Sofá', r: 40 },
  cShelf: { n: 'Estante de livros dupla', core: 1, vw: 44, vh: 62, box: [44, 16], draw: (g, x, y) => drawBookshelf(g, x, y), act: () => readAct(), lab: 'Estante de livros', r: 32 },
  cClock: { n: 'Relógio da sala', core: 1, vw: 14, vh: 46, box: [12, 6], draw: (g, x, y, t) => drawClock(g, x, y - 30, t), act: () => clockAct(), lab: 'Relógio da sala', r: 30 },
  cRug: { n: 'Tapete redondo', core: 1, floor: 1, vw: 108, vh: 44, cond: () => !!(W && (W.deco.tapete || W.after)), draw: (g, x, y) => { g.fillStyle = '#c2417a'; ell(g, x, y, 54, 22); g.fill(); g.strokeStyle = '#ffcc33'; g.lineWidth = 2; ell(g, x, y, 46, 17); g.stroke(); } },
  cAqua: { n: 'Aquário', core: 1, vw: 32, vh: 32, box: [30, 14], cond: DECO_ON('aquario'), draw: (g, x, y, t) => drawAquarium(g, x, y, t), act: () => hobby('aquario', 'Ficar olhando os peixinhos', 3), lab: 'Aquário' },
  cPiano: { n: 'Piano', core: 1, vw: 36, vh: 34, box: [36, 16], cond: DECO_ON('piano'), draw: (g, x, y) => drawPiano(g, x, y), act: () => hobby('piano', 'Tocar uma música no piano', 8), lab: 'Piano' },
  cVitrola: { n: 'Vitrola', core: 1, vw: 28, vh: 36, box: [24, 14], cond: DECO_ON('vitrola'), draw: (g, x, y, t) => drawVitrola(g, x, y, t), act: () => hobby('vitrola', 'Dançar um sertanejo na sala', 6), lab: 'Vitrola' },
  cTroph: { n: 'Estante de troféus', core: 1, vw: 38, vh: 42, box: [36, 10], cond: DECO_ON('trofeus'), draw: (g, x, y) => drawTrophies(g, x, y), act: () => showSouvenirs(), lab: 'Estante de troféus e lembranças' },
  cXmas: { n: 'Árvore de Natal grande', core: 1, vw: 54, vh: 72, box: [24, 12], cond: DECO_ON('arvore'), draw: (g, x, y, t) => drawXmasTree(g, x, y, t, 1), light: 1 },
  cPlant: { n: 'Vaso de planta', core: 1, vw: 18, vh: 42, box: [14, 8], cond: DECO_ON('plantas'), draw: (g, x, y, t) => drawPotPlant(g, x, y, t) },
  cFridge: { n: 'Geladeira', core: 1, vw: 30, vh: 60, box: [26, 14], draw: (g, x, y) => drawFridge(g, x, y), act: () => openInventory(), lab: 'Geladeira', r: 30 },
  cStove: { n: 'Fogão', core: 1, vw: 60, vh: 46, box: [60, 14], draw: (g, x, y, t) => drawStove(g, x, y, t), act: () => openCook(), lab: 'Fogão', r: 36 },
  cCounter: { n: 'Bancada da cozinha', core: 1, vw: 96, vh: 40, box: [94, 14], draw: (g, x, y) => drawCounter(g, x, y) },
  cTable: { n: 'Mesa de jantar', core: 1, vw: 112, vh: 56, box: [90, 30], boxY: -6, draw: (g, x, y) => drawTable(g, x, y), act: () => tableAct(), lab: 'Mesa de jantar', r: 44 },
});
const FURN_CORE = {
  c_bed: ['cBed', tc(5), 4 * TS + 28], c_n1: ['cNight', tc(2), tc(2) + 10], c_n2: ['cNight', tc(8), tc(2) + 10], c_closet: ['cCloset', tc(8), tc(6) + 8], c_pl1: ['cPlant', tc(2), tc(6) + 6],
  c_tub: ['cTub', tc(13), tc(2) + 12], c_sink: ['cSink', tc(15), tc(5) + 8], c_wc: ['cToilet', tc(11), tc(6) + 6],
  c_easel: ['cEasel', tc(19), tc(4) + 6], c_pc: ['cDeskPc', tc(24), tc(2) + 8], c_law: ['cDeskLaw', tc(24), tc(6) + 4],
  c_tv: ['cTV', tc(8), tc(9) + 4], c_sofa: ['cSofa', tc(8), tc(12) + 14], c_books: ['cShelf', tc(2), tc(10) + 4], c_clock: ['cClock', tc(11), 9 * TS + 12], c_rug: ['cRug', tc(7), tc(15) - 6],
  c_aqua: ['cAqua', tc(1) + 8, tc(16) + 8], c_piano: ['cPiano', tc(12), tc(16) + 8], c_vit: ['cVitrola', tc(12), tc(11) + 6], c_tro: ['cTroph', tc(4), tc(9) + 4], c_xmas: ['cXmas', tc(2), tc(14) + 8], c_pl2: ['cPlant', tc(12), tc(14)],
  c_fridge: ['cFridge', tc(16), tc(9) + 6], c_stove: ['cStove', tc(18) + 16, tc(9) + 6], c_counter: ['cCounter', tc(22) + 16, tc(9) + 6], c_table: ['cTable', tc(21) + 16, tc(14) + 10], c_pl3: ['cPlant', tc(26), tc(16) + 6],
};
for (const k in FURN) {
  const f = FURN[k]; f.k = k;
  if (f.s) { const r = OBJ_IDX[f.s]; const w = f.cr ? f.cr[2] : r[2], h = f.cr ? f.cr[3] : r[3]; f.vw = w * f.sc; f.vh = h * f.sc; }
  if (!f.box && !f.floor && !f.wall && !f.top) f.box = [Math.round(f.vw * .82), Math.round(Math.max(8, Math.min(16, f.vh * .28)))];
  if (f.top) f.box = [10, 6];
}
function drawPetBed(g, x, y) { y -= 2; softShadow(g, x, y + 2, 18, 5, .2); g.fillStyle = '#b5523b'; g.beginPath(); g.ellipse(x, y, 17, 8, 0, 0, 7); g.fill(); g.fillStyle = '#f2d7b6'; g.beginPath(); g.ellipse(x, y - 1, 12, 5, 0, 0, 7); g.fill(); g.font = '700 6px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('PAÇOCA', x, y + 7); }
// desenha um móvel com a âncora em (x, y): base no meio; tapete no centro
function drawFurnDef(g, f, x, y, fl, t) {
  if (f.draw) { if (fl) { g.save(); g.translate(x, 0); g.scale(-1, 1); f.draw(g, 0, y, t); g.restore(); } else f.draw(g, x, y, t); return; }
  const r = OBJ_IDX[f.s]; if (!r || !ART.ok) return;
  const c = f.cr || [0, 0, r[2], r[3]], w = c[2] * f.sc, h = c[3] * f.sc, ay = f.floor ? .5 : 1;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (fl) g.scale(-1, 1);
  g.drawImage(ART.im.obj, r[0] + c[0], r[1] + c[1], c[2], c[3], Math.round(-w / 2), Math.round(-h * ay), Math.round(w), Math.round(h));
  g.restore();
}
// móveis que já vinham na casa: viram móveis normais (dá pra mover, guardar, vender)
const FURN_START = {
  d0: ['rugA', tc(5), tc(5) + 22], d1: ['rugPg', tc(21) + 16, tc(4)], d2: ['rugP', tc(8), tc(10) + 24], d3: ['rugAg', tc(21) + 16, tc(14) + 2], d4: ['rugPs', tc(13), tc(5) + 10],
  d5: ['dresser', tc(4), tc(7) + 8], d6: ['lampFloor', tc(1) + 4, tc(4) + 8], d7: ['palm', tc(11), tc(4) + 4], d8: ['bookcase', tc(26) - 2, tc(4) + 10], d9: ['lampFloor', tc(17), tc(2) + 4],
  d10: ['stool', tc(20) + 4, tc(5) + 2], d11: ['tableLow', tc(8), tc(11) + 4], d12: ['vaseFl', tc(8) - 6, tc(11) + 5], d13: ['endtable', tc(4) + 6, tc(12) + 12], d14: ['lampTable', tc(4) + 6, tc(12) + 13],
  d15: ['palm', tc(1) + 6, tc(13) + 4], d16: ['petbed', tc(10) + 10, tc(16) + 10], d17: ['palm', tc(15) + 4, tc(16) + 8], d18: ['barrel', tc(25) + 6, tc(16) + 8], d19: ['palm', tc(26), tc(11) + 4],
  d20: ['shelf', tc(22) + 16, 9 * TS - 2],
};
// quanto um móvel principal andou desde o lugar original (pra coração do momento ir junto)
function furnShift(id) { const D = FURN_CORE[id], e = W && W.furn && W.furn[id]; if (!D || !e || e.on !== 1) return [0, 0]; return [e.x - D[1], e.y - D[2]]; }
function furnInit() {
  if (!W.flags.furnCore) { const f = {}; for (const id in FURN_CORE) { const [k, x, y] = FURN_CORE[id]; f[id] = { k, x, y, on: 1, fl: 0 }; } patch({ furn: f, flags: { furnCore: 1 } }); }
  if (W.flags.furn0) return;
  const f = {}; for (const id in FURN_START) { const [k, x, y] = FURN_START[id]; f[id] = { k, x, y, on: 1, fl: 0 }; }
  patch({ furn: f, flags: { furn0: 1 } });
}
// ---------- objetos da casa a partir de W.furn ----------
let furnSig = '';
function furnList() { const L = []; const F = (W && W.furn) || {}; for (const id in F) { const e = F[id]; if (e && e.on === 1 && FURN[e.k]) L.push(Object.assign({ id }, e)); } return L; }
// acha a superfície (mesa, cômoda…) embaixo de um enfeite pequeno
function furnSurfAt(x, y, L, skip) {
  for (const s of L) { const f = FURN[s.k]; if (!f.surf || (skip && skip.has(s.id))) continue; if (Math.abs(x - s.x) <= f.vw / 2 - 3 && Math.abs(y - (s.y + 1)) <= 2) return s; }
  return null;
}
function furnSync(force) {
  const m = MAPS.house; if (!m || !W) return; homeHook(); homeSync();
  const sig = JSON.stringify(W.furn || {}) + '|' + (decoHold ? [...decoHold.hide].join(',') : '');
  if (!force && sig === furnSig) return; furnSig = sig;
  m.objs = m.objs.filter(o => !o.furn);
  if (!m.baseLights) m.baseLights = m.lights.slice();
  m.lights = m.baseLights.slice();
  const L = furnList();
  // nas cenas do casal os móveis principais voltam pro lugar original (as cenas foram montadas assim)
  const coreDef = []; for (const e of L) { const f = FURN[e.k], D = FURN_CORE[e.id]; if (f.core && D && (D[1] !== e.x || D[2] !== e.y) && f.box) coreDef.push(furnRect(f, D[1], D[2])); }
  for (const e of L) {
    if (decoHold && decoHold.hide.has(e.id)) continue;
    const f = FURN[e.k], id = e.id, x = e.x, y = e.y, fl = e.fl, D = f.core && FURN_CORE[id] ? { x: FURN_CORE[id][1], y: FURN_CORE[id][2] } : null;
    const sf = f.top ? furnSurfAt(x, y, L) : null, lift = sf ? FURN[sf.k].surf : 0;
    const hideCs = !f.core && !f.wall && coreDef.some(r => rectHit(r, f.floor ? furnRect(f, x, y) : [x - f.vw / 2, y - 10, x + f.vw / 2, y]));
    const o = { furn: id, fk: e.k, x, y: sf ? sf.y + .5 : y, lift };
    o.draw = D ? (g, t) => { if (csOn) drawFurnDef(g, f, D.x, D.y, 0, t); else drawFurnDef(g, f, x, y, fl, t); } : (g, t) => drawFurnDef(g, f, x, y - lift, fl, t);
    if (D) o.dyn = () => csOn ? D : o;
    if (f.cond || hideCs) o.cond = () => (!f.cond || f.cond()) && !(hideCs && csOn);
    if (f.floor || f.wall) { o.floor = 1; o.noBox = 1; }
    else if (sf) o.noBox = 1;
    else { o.box = f.box; if (f.boxY) o.boxY = f.boxY; }
    if (f.act) { o.act = f.act; o.label = f.lab || f.n; o.r = f.r || Math.max(26, Math.min(44, f.vw / 2 + 8)); }
    addObj(m, o);
    if (f.light && (!f.cond || f.cond())) m.lights.push([x, y - lift - f.vh * .6]);
  }
  // os de parede vão primeiro (atrás dos tapetes não importa: ficam na parede)
  m.objs.sort((a, b) => (b.floor && b.furn && FURN[b.fk].wall ? 1 : 0) - (a.floor && a.furn && FURN[a.fk].wall ? 1 : 0));
}
// ---------- regras de onde pode colocar ----------
function rectHit(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }
function objRect(o) { const d = o.dyn ? o.dyn() : o; const by = d.y + (o.boxY || 0); return [d.x - o.box[0] / 2, by - o.box[1], d.x + o.box[0] / 2, by]; }
function furnRect(f, x, y) { if (f.floor) return [x - f.vw / 2 + 4, y - f.vh / 2 + 3, x + f.vw / 2 - 4, y + f.vh / 2 - 3]; return [x - f.box[0] / 2, y + (f.boxY || 0) - f.box[1], x + f.box[0] / 2, y + (f.boxY || 0)]; }
function isWallT(m, tx, ty) { return tx >= 0 && ty >= 0 && tx < m.w && ty < m.h && m.get(tx, ty) === T.WALL; }
function tileFree(m, tx, ty) { return tx >= 0 && ty >= 0 && tx < m.w && ty < m.h && !m.solid[ty * m.w + tx] && m.get(tx, ty) !== T.WALL; }
// cômodos alcançáveis a partir da porta: nada pode prender alguém ou esconder a cama, o fogão…
function reachSet(m) {
  const seen = new Uint8Array(m.w * m.h), q = [[6, 17]]; seen[17 * m.w + 6] = 1;
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen[ny * m.w + nx]) continue; if (!tileOk(m, nx, ny)) continue; seen[ny * m.w + nx] = 1; q.push([nx, ny]); } }
  return seen;
}
function actReachable(m, seen, o) {
  const d = o.dyn ? o.dyn() : o; const R = (o.r || 30) + 18;
  for (let ty = Math.max(0, Math.floor((d.y - R) / TS)); ty <= Math.min(m.h - 1, Math.floor((d.y + R) / TS)); ty++)
    for (let tx = Math.max(0, Math.floor((d.x - R) / TS)); tx <= Math.min(m.w - 1, Math.floor((d.x + R) / TS)); tx++)
      if (seen[ty * m.w + tx] && Math.hypot(tc(tx) - d.x, tc(ty) + 4 - (d.y - 8)) < R) return true;
  return false;
}
let reachBase = null;
function furnCheck(f, x, y, ids) {
  const m = MAPS.house; ids = ids || new Set();
  if (f.wall) {
    const ty = Math.floor((y - 1) / TS), x0 = x - f.vw / 2 + 1, x1 = x + f.vw / 2 - 1;
    for (let px = x0; px <= x1; px += 4) { const tx = Math.floor(px / TS); if (!isWallT(m, tx, ty) || isWallT(m, tx, ty + 1) || ty + 1 >= m.h) return 'Quadros e enfeites vão na parede do fundo de um cômodo'; }
    for (let tx = Math.floor(x0 / TS); tx <= Math.floor(x1 / TS); tx++) {
      if ((m.frames || []).some(([fx, fy]) => fx === tx && fy === ty)) return 'Aí já tem um quadro de vocês';
      if (tx === 21 && ty === 0) return 'Aí já tem outra coisa na parede';
    }
    for (const o of m.objs) {
      if (o.furn && ids.has(o.furn)) continue; if (o.cond && !o.cond()) continue;
      if (o.furn && FURN[o.fk].wall) { const g = FURN[o.fk]; if (Math.abs(o.y - y) < 4 && Math.abs(o.x - x) < (g.vw + f.vw) / 2 - 2) return 'Encostado em outro enfeite'; continue; }
      if (o.box && !o.noBox) { const r = objRect(o); if (r[2] > x0 && r[0] < x1 && r[3] > y && r[3] < y + 26) return 'Um móvel alto está na frente'; }
    }
    return '';
  }
  const R = furnRect(f, x, y);
  for (let py = R[1]; py <= R[3]; py += Math.max(4, (R[3] - R[1]) / 3)) for (let px = R[0]; px <= R[2]; px += Math.max(4, (R[2] - R[0]) / 4)) {
    const tx = Math.floor(Math.min(px, R[2] - .5) / TS), ty = Math.floor(Math.min(py, R[3] - .5) / TS); if (!tileFree(m, tx, ty)) return 'Precisa ficar dentro de um cômodo';
  }
  const door = [6 * TS - 6, 16 * TS + 4, 7 * TS + 6, 19 * TS]; if (rectHit(R, door)) return 'Isso bloquearia a porta de entrada';
  if (f.floor) return '';
  if (f.top) { const sf = furnSurfAt(x, y, furnList(), ids); if (sf) { for (const o of m.objs) if (o.furn && !ids.has(o.furn) && FURN[o.fk].top && o.lift && Math.abs(o.x - x) < 9 && Math.abs(o.y - (sf.y + .5)) < 2) return 'Já tem um enfeite aí em cima'; return ''; } }
  for (const o of m.objs) {
    if (!o.box || o.noBox || (o.cond && !o.cond()) || (o.furn && ids.has(o.furn))) continue;
    if (rectHit(R, objRect(o))) return 'Está encostando em outro móvel';
  }
  for (const p of [player, PARTNER && PARTNER.m === 'house' ? { x: PARTNER.x, y: PARTNER.y } : null]) if (p && curMap === m && rectHit(R, [p.x - 9, p.y - 8, p.x + 9, p.y + 2])) return 'Tem alguém em pé aí';
  // não pode prender ninguém nem tapar o acesso à cama, fogão, geladeira…
  const tmp = addObj(m, { furn: '__tmp', fk: f.k, x, y, box: f.box, boxY: f.boxY });
  let why = '';
  try {
    const seen = reachSet(m);
    if (curMap === m && !seen[Math.floor(player.y / TS) * m.w + Math.floor(player.x / TS)] && reachBase && reachBase.seen[Math.floor(player.y / TS) * m.w + Math.floor(player.x / TS)]) why = 'Você ficaria preso aí dentro';
    if (!why && reachBase) for (const o of m.objs) { if (!o.act || o === tmp || (o.cond && !o.cond()) || (o.furn && ids.has(o.furn))) continue; if (reachBase.ok.has(o) && !actReachable(m, seen, o)) { why = 'Isso tapa o caminho até: ' + (typeof o.label === 'function' ? o.label(W) : o.label || 'um móvel'); break; } }
  } finally { m.objs.splice(m.objs.indexOf(tmp), 1); }
  return why;
}
function furnReachBase() { const m = MAPS.house; const seen = reachSet(m); const ok = new Set(); for (const o of m.objs) if (o.act && (!o.cond || o.cond()) && actReachable(m, seen, o)) ok.add(o); reachBase = { seen, ok }; }

// ---------- modo decorar ----------
let decoOn = false, decoCat = 'sala', decoHold = null, decoSel = null, decoCam = { x: 0, y: 0 }, decoPtr = null, decoMin = false, decoMouse = null;
function decoAvailable() { return !!(W && curMap && curMap.id === 'house' && !csOn && !miniOn); }
function openDeco() {
  if (!decoAvailable()) { toast('O modo decorar funciona dentro de casa.'); return; }
  if (dlgOpen()) return; closeModal();
  decoOn = true; paused = true; decoHold = null; decoSel = null; decoMin = false; player.path = null; player.goal = null;
  decoCam.x = cam.x; decoCam.y = cam.y; joy.on = false; joy.x = joy.y = 0;
  document.body.classList.add('decoing'); furnSync(true); furnReachBase(); decoUI();
}
function closeDeco() {
  if (!decoOn) return; decoCancel(); decoOn = false; decoSel = null; paused = dlgOpen() || $('modal').style.display === 'flex';
  document.body.classList.remove('decoing'); const p = $('deco'); if (p) p.style.display = 'none'; const tp = $('decoTop'); if (tp) tp.style.display = 'none'; furnSync(true);
  if (!canStand(curMap, player.x, player.y)) { const sp = curMap.spawn; player.x = sp.x; player.y = sp.y; }
  toast('Casa decorada! ✨', 1600);
}
function decoCamStep(dt) {
  const sp = 300 * dt; let dx = 0, dy = 0;
  if (keys.ArrowLeft || keys.a) dx -= 1; if (keys.ArrowRight || keys.d) dx += 1; if (keys.ArrowUp || keys.w) dy -= 1; if (keys.ArrowDown || keys.s) dy += 1;
  decoCam.x += dx * sp; decoCam.y += dy * sp;
  const hw = VW / 2 / ZOOM, hh = VH / 2 / ZOOM, mw = curMap.w * TS, mh = curMap.h * TS, pb = decoPanelH() / ZOOM;
  decoCam.x = mw < hw * 2 ? mw / 2 : clamp(decoCam.x, hw, mw - hw);
  decoCam.y = mh + pb < hh * 2 ? (mh + pb) / 2 : clamp(decoCam.y, hh, mh - hh + pb);
  cam.x = lerp(cam.x, decoCam.x, Math.min(1, dt * 10)); cam.y = lerp(cam.y, decoCam.y, Math.min(1, dt * 10));
}
function decoPanelH() { const p = $('deco'); return p && p.style.display !== 'none' ? p.offsetHeight : 0; }
function decoSnap(f, wx, wy) {
  if (f.wall) { const ty = clamp(Math.floor(wy / TS), 0, MAPS.house.h - 1); let best = ty; for (const d of [0, 1, -1, 2, -2]) { const yy = ty + d; if (isWallT(MAPS.house, Math.floor(wx / TS), yy) && !isWallT(MAPS.house, Math.floor(wx / TS), yy + 1)) { best = yy; break; } } return [Math.round(wx / 8) * 8, (best + 1) * TS - 2]; }
  if (f.floor) return [Math.round(wx / 8) * 8, Math.round(wy / 8) * 8];
  if (f.top) { const L = furnList(), skip = decoHold ? decoHold.hide : null; for (const s of L) { const g = FURN[s.k]; if (!g.surf || (skip && skip.has(s.id))) continue; if (Math.abs(wx - s.x) < g.vw / 2 - 2 && wy > s.y - g.surf - 12 && wy < s.y + 4) return [clamp(Math.round(wx / 4) * 4, s.x - g.vw / 2 + 5, s.x + g.vw / 2 - 5), s.y + 1]; } }
  return [Math.round(wx / 8) * 8, Math.round((wy + f.box[1] / 2) / 8) * 8];
}
function decoSetGhost(wx, wy) {
  if (!decoHold) return; const f = FURN[decoHold.k]; const [x, y] = decoSnap(f, wx, wy);
  if (x === decoHold.x && y === decoHold.y && decoHold.why !== undefined) return;
  decoHold.x = x; decoHold.y = y; decoHold.why = furnCheck(f, x, y, decoHold.hide); decoUI();
}
// pega um móvel (novo do catálogo, guardado ou já colocado)
function decoPick(k, id, src) {
  decoCancel(); const f = FURN[k]; if (!f) return;
  decoSel = null; decoHold = { k, id: id || null, src, fl: id && W.furn[id] ? W.furn[id].fl || 0 : 0, x: null, y: null, why: undefined, hide: new Set(), kids: [] };
  if (id && src === 'map') {
    decoHold.hide.add(id); const e = W.furn[id]; decoHold.ox = e.x; decoHold.oy = e.y;
    if (f.surf) for (const k2 of furnList()) if (FURN[k2.k].top && furnSurfAt(k2.x, k2.y, [Object.assign({ id }, e)])) { decoHold.hide.add(k2.id); decoHold.kids.push({ id: k2.id, dx: k2.x - e.x }); }
  }
  if (isTouch) decoMin = true;
  furnSync(true); furnReachBase();
  let wx, wy; if (decoHold.ox != null) { wx = decoHold.ox; wy = decoHold.oy - (f.box && !f.floor && !f.wall ? f.box[1] / 2 : 0); } else if (!isTouch && decoMouse) [wx, wy] = screenToWorld(decoMouse[0], decoMouse[1]); else [wx, wy] = screenToWorld(VW / 2, (VH - decoPanelH()) / 2);
  decoSetGhost(wx, wy); sfx('tap'); decoUI();
}
function decoCancel() { if (!decoHold) return; decoHold = null; decoMin = false; furnSync(true); decoUI(); }
function decoFlip() { if (decoHold) { decoHold.fl = decoHold.fl ? 0 : 1; decoUI(); return; } if (decoSel && W.furn[decoSel]) { patch({ furn: { [decoSel]: { fl: W.furn[decoSel].fl ? 0 : 1 } } }); furnSync(true); sfx('tap'); } }
function decoPlace() {
  const h = decoHold; if (!h || h.x == null) return;
  const f = FURN[h.k]; h.why = furnCheck(f, h.x, h.y, h.hide); if (h.why) { toast('Não dá pra colocar aqui: ' + h.why); sfx('bad'); decoUI(); return; }
  let id = h.id;
  if (!id) { if (!spend(f.p)) return; id = 'f' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  const p = { [id]: { k: h.k, x: h.x, y: h.y, on: 1, fl: h.fl } };
  for (const c of h.kids) p[c.id] = { x: h.x + c.dx, y: h.y + 1, on: 1 };
  patch({ furn: p }); if (!h.id) { stat('furn'); if (typeof addXp === 'function') addXp(2); }
  decoHold = null; decoSel = null; decoMin = false; furnSync(true); sfx('plant'); burstDeco(h.x, h.y); homeRewardCheck(); decoUI();
}
function burstDeco(x, y) { try { burst(x, y - 14, 'conf', 12); } catch (e) { } }
function decoStore(id) {
  id = id || decoSel; if (!id || !W.furn[id]) return; const e = W.furn[id], f = FURN[e.k];
  if (f.core) { toast('Esse é um móvel principal da casa: dá pra mudar de lugar, mas não guardar.'); return; }
  const p = { [id]: { on: 0 } }; let n = 0;
  if (f.surf) for (const k2 of furnList()) if (FURN[k2.k].top && furnSurfAt(k2.x, k2.y, [Object.assign({ id }, e)])) { p[k2.id] = { on: 0 }; n++; }
  patch({ furn: p }); decoSel = null; furnSync(true); sfx('tap'); toast(f.n + ' foi para os Guardados' + (n ? ' (com o que estava em cima)' : '') + '.'); decoUI();
}
function decoReset(id) {
  const D = FURN_CORE[id], e = W.furn[id]; if (!D || !e) return; const f = FURN[e.k];
  const why = furnCheck(f, D[1], D[2], new Set([id])); if (why) { toast('Não dá pra voltar pro lugar original: ' + why + '. Tire o que está lá primeiro.'); sfx('bad'); return; }
  patch({ furn: { [id]: { x: D[1], y: D[2], fl: 0 } } }); decoSel = null; furnSync(true); sfx('plant'); decoUI();
}
function decoSell(id) {
  id = id || decoSel; if (!id || !W.furn[id]) return; const e = W.furn[id], f = FURN[e.k], v = Math.floor(f.p / 2);
  if (f.core) return;
  if (e.on === 1 && f.surf) { const kids = furnList().filter(k2 => FURN[k2.k].top && furnSurfAt(k2.x, k2.y, [Object.assign({ id }, e)])); if (kids.length) patch({ furn: Object.fromEntries(kids.map(k2 => [k2.id, { on: 0 }])) }); }
  patch({ furn: { [id]: { on: -1 } } }); earn(v); decoSel = null; furnSync(true); toast('Vendido: ' + f.n + ' (+R$ ' + v + ')'); decoUI();
}
// toque / clique na casa durante o modo decorar
function decoHit(wx, wy) {
  let best = null, bz = -1e9;
  for (const o of MAPS.house.objs) {
    if (!o.furn || o.furn === '__tmp' || (o.cond && !o.cond())) continue; const f = FURN[o.fk], y = o.furn && W.furn[o.furn] ? W.furn[o.furn].y : o.y, yy = y - (o.lift || 0);
    const r = f.floor ? [o.x - f.vw / 2, y - f.vh / 2, o.x + f.vw / 2, y + f.vh / 2] : [o.x - f.vw / 2 - 2, yy - f.vh - 2, o.x + f.vw / 2 + 2, yy + 3];
    if (wx < r[0] || wx > r[2] || wy < r[1] || wy > r[3]) continue;
    const z = f.floor ? -1e6 - f.vw * f.vh : f.wall ? -1e5 : o.y + (o.lift ? 1 : 0);
    if (z > bz) { bz = z; best = o; }
  }
  return best;
}
function decoPointer(e, kind) {
  const [cx, cy] = evXY(e.clientX, e.clientY), mouse = e.pointerType === 'mouse';
  if (mouse) decoMouse = [cx, cy];
  const [wx, wy] = screenToWorld(cx, cy);
  if (kind === 'down') {
    decoPtr = { id: e.pointerId, x: cx, y: cy, cx: decoCam.x, cy: decoCam.y, moved: false, mode: null };
    if (decoHold) {
      if (mouse) { decoSetGhost(wx, wy); decoPlace(); decoPtr.mode = 'none'; return; }
      decoPtr.mode = 'ghost'; decoSetGhost(wx, wy); return;
    }
    const o = decoHit(wx, wy);
    decoPtr.mode = o ? 'sel' : 'pan'; decoPtr.hit = o ? o.furn : null; return;
  }
  if (kind === 'move') {
    if (mouse && !decoPtr && decoHold) { decoSetGhost(wx, wy); return; }
    if (!decoPtr || decoPtr.id !== e.pointerId) return;
    const dd = Math.hypot(cx - decoPtr.x, cy - decoPtr.y); if (dd > 8) decoPtr.moved = true;
    if (decoPtr.mode === 'ghost') decoSetGhost(wx, wy);
    else if (decoPtr.mode === 'sel' && decoPtr.moved && !mouse) { const id = decoPtr.hit; decoPick(W.furn[id].k, id, 'map'); decoPtr.mode = 'ghost'; decoSetGhost(wx, wy); }
    else if (decoPtr.mode === 'pan' && decoPtr.moved) { decoCam.x = decoPtr.cx - (cx - decoPtr.x) / ZOOM; decoCam.y = decoPtr.cy - (cy - decoPtr.y) / ZOOM; }
    else if (decoPtr.mode === 'sel' && decoPtr.moved && mouse) { const id = decoPtr.hit; decoPick(W.furn[id].k, id, 'map'); decoPtr.mode = 'none'; }
    return;
  }
  if (kind === 'up') {
    if (!decoPtr || decoPtr.id !== e.pointerId) return; const P = decoPtr; decoPtr = null;
    if (P.mode === 'sel' && !P.moved) { decoSel = decoSel === P.hit ? null : P.hit; sfx('tap'); decoUI(); }
    else if (P.mode === 'pan' && !P.moved && decoSel) { decoSel = null; decoUI(); }
  }
}
function decoKey(k, e) {
  if (k === 'Escape') { e.preventDefault(); if (decoHold) decoCancel(); else if (decoSel) { decoSel = null; decoUI(); } else closeDeco(); return true; }
  if (k === 'r' || k === 'f') { decoFlip(); return true; }
  if ((k === 'Enter' || k === ' ') && decoHold) { e.preventDefault(); decoPlace(); return true; }
  if ((k === 'Delete' || k === 'Backspace') && decoSel) { decoStore(); return true; }
  if (k === 'm' && decoSel) { decoPick(W.furn[decoSel].k, decoSel, 'map'); return true; }
  return true;
}
// desenho extra no mundo: grade, móvel selecionado e o "fantasma" do móvel na mão
function decoDraw(g, t) {
  const m = curMap; if (!m || m.id !== 'house') return;
  g.save();
  g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 1;
  for (let x = 1; x < m.w; x++) { g.beginPath(); g.moveTo(x * TS, 0); g.lineTo(x * TS, m.h * TS); g.stroke(); }
  for (let y = 1; y < m.h; y++) { g.beginPath(); g.moveTo(0, y * TS); g.lineTo(m.w * TS, y * TS); g.stroke(); }
  if (decoSel && W.furn[decoSel]) {
    const o = m.objs.find(o => o.furn === decoSel); if (o) { const f = FURN[o.fk], yy = W.furn[decoSel].y - (o.lift || 0); const a = .6 + Math.sin(t * 6) * .3; g.strokeStyle = `rgba(255,204,51,${a})`; g.lineWidth = 2; g.setLineDash([4, 3]); if (f.floor) g.strokeRect(o.x - f.vw / 2, yy - f.vh / 2, f.vw, f.vh); else g.strokeRect(o.x - f.vw / 2 - 2, yy - f.vh - 2, f.vw + 4, f.vh + 5); g.setLineDash([]); }
  }
  const h = decoHold;
  if (h && h.x != null) {
    const f = FURN[h.k], bad = !!h.why;
    let lift = 0; if (f.top) { const sf = furnSurfAt(h.x, h.y, furnList(), h.hide); if (sf) lift = FURN[sf.k].surf; }
    const R = f.wall ? [h.x - f.vw / 2, h.y - f.vh, h.x + f.vw / 2, h.y] : f.top && lift ? [h.x - 6, h.y - lift - 3, h.x + 6, h.y - lift + 3] : furnRect(f, h.x, h.y);
    g.fillStyle = bad ? 'rgba(255,70,70,.35)' : 'rgba(110,231,120,.35)'; g.fillRect(R[0], R[1], R[2] - R[0], R[3] - R[1]);
    g.strokeStyle = bad ? '#ff5c5c' : '#6ee778'; g.lineWidth = 1.5; g.strokeRect(R[0], R[1], R[2] - R[0], R[3] - R[1]);
    g.globalAlpha = .55 + Math.sin(t * 5) * .15; drawFurnDef(g, f, h.x, h.y - lift, h.fl, t);
    for (const c of h.kids) { const e = W.furn[c.id]; if (e) drawFurnDef(g, FURN[e.k], h.x + c.dx, h.y + 1 - (FURN[h.k].surf || 0), e.fl, t); }
    g.globalAlpha = 1;
  }
  g.restore();
}
// ---------- painel ----------
const decoThumbs = {};
function decoThumb(k) {
  if (decoThumbs[k]) return decoThumbs[k]; const f = FURN[k]; const c = document.createElement('canvas'); c.width = c.height = 112; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const s = Math.min(2.6, 92 / Math.max(f.vw, f.vh)); g.translate(56, f.floor ? 56 : 56 + f.vh * s / 2); g.scale(s, s);
  try { drawFurnDef(g, f, 0, 0, 0, 0); } catch (e) { }
  return decoThumbs[k] = c.toDataURL();
}
function decoUI() {
  if (!decoOn) return;
  let p = $('deco');
  if (!p) {
    p = document.createElement('div'); p.id = 'deco'; document.body.appendChild(p);
    const top = document.createElement('div'); top.id = 'decoTop'; document.body.appendChild(top);
  }
  p.style.display = 'flex'; const top = $('decoTop'); top.style.display = 'flex';
  const stored = Object.entries(W.furn || {}).filter(([id, e]) => e && e.on === 0 && FURN[e.k]);
  const h = decoHold, sel = decoSel && W.furn[decoSel] ? W.furn[decoSel] : null;
  let hint;
  if (h) { const f = FURN[h.k]; hint = h.why ? '❌ ' + h.why : (isTouch ? '✅ Pode colocar! Arraste pra ajustar e aperte Colocar.' : '✅ Pode colocar! Clique pra colocar (R espelha, Esc cancela).'); if (f.wall && !h.why) hint = '✅ Na parede! ' + (isTouch ? 'Aperte Colocar.' : 'Clique pra colocar.'); }
  else if (sel) hint = FURN[sel.k].core ? FURN[sel.k].n + ': móvel principal, dá pra mover e espelhar.' : FURN[sel.k].n + ': mover, espelhar, guardar ou vender.';
  else if (decoCat === 'pintar') hint = 'Escolha o cômodo e toque numa cor de parede ou num chão. Muda na hora.';
  else if (decoCat === 'hha') hint = 'Nota da casa: capriche nos cômodos e complete conjuntos pra ganhar estrelas e prêmios.';
  else hint = isTouch ? 'Toque num móvel pra mexer nele, ou escolha um novo aqui embaixo. Arraste o dedo pra olhar a casa.' : 'Clique num móvel pra mexer nele, ou escolha um novo aqui embaixo. Arrastar ou WASD mexe a câmera.';
  let acts = '';
  if (h) acts = `<button class="pri" id="dkOk" ${h.why ? 'disabled' : ''}>✔ ${h.id ? 'Colocar' : 'Comprar · R$ ' + FURN[h.k].p}</button><button id="dkFl">↔ Espelhar</button><button id="dkNo">✖ Cancelar</button>`;
  else if (sel && FURN[sel.k].core) acts = `<button class="pri" id="dkMv">✋ Mover</button><button id="dkFl">↔ Espelhar</button>${FURN_CORE[decoSel] && (FURN_CORE[decoSel][1] !== sel.x || FURN_CORE[decoSel][2] !== sel.y) ? '<button id="dkRs">↩ Lugar original</button>' : ''}<button id="dkDs">✖</button>`;
  else if (sel) acts = `<button class="pri" id="dkMv">✋ Mover</button><button id="dkFl">↔ Espelhar</button><button id="dkSt">📦 Guardar</button><button id="dkSl">💰 Vender R$ ${Math.floor(FURN[sel.k].p / 2)}</button><button id="dkDs">✖</button>`;
  top.innerHTML = `<div class="card dkT"><b>🛋 Decorar a casa</b><em class="dkMoney">R$ ${money().toLocaleString('pt-BR')} · <span class="dkStars">${starsTxt(homeScore().stars)}</span></em><span id="dkHint">${hint}</span></div><div class="dkA">${acts}</div><button id="dkExit" class="pri">✔ Pronto</button>`;
  let items = '';
  if (decoCat === 'pintar') items = paintPanelHTML();
  else if (decoCat === 'hha') items = hhaPanelHTML();
  else if (decoCat === 'guard') {
    items = stored.length ? stored.map(([id, e]) => `<button class="dkI" data-g="${id}"><img src="${decoThumb(e.k)}"><span>${FURN[e.k].n}</span><small>guardado</small></button>`).join('') : '<p class="dkE">Nada guardado. Quando você guarda um móvel, ele fica aqui pra usar de novo de graça.</p>';
  } else items = Object.values(FURN).filter(f => f.cat === decoCat).map(f => `<button class="dkI${money() < f.p ? ' poor' : ''}" data-k="${f.k}"><img src="${decoThumb(f.k)}"><span>${f.n}</span><small>R$ ${f.p}</small></button>`).join('');
  p.innerHTML = `<div class="dkTabs">${FURN_CATS.map(([k, n]) => `<button data-c="${k}" class="${k === decoCat ? 'on' : ''}">${n}${k === 'guard' && stored.length ? ' (' + stored.length + ')' : ''}</button>`).join('')}<button id="dkMin" title="Esconder catálogo">${decoMin ? '▴' : '▾'}</button></div><div class="dkRow" style="${decoMin ? 'display:none' : ''}">${items}</div>`;
  p.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { decoCat = b.dataset.c; decoMin = false; decoUI(); });
  p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const f = FURN[b.dataset.k]; if (money() < f.p) { toast('Faltam R$ ' + (f.p - money()) + ' pra comprar ' + f.n + '.'); return; } decoPick(f.k, null, 'shop'); });
  p.querySelectorAll('[data-room]').forEach(b => b.onclick = () => { paintRoom = +b.dataset.room; const r = MAPS.house.rooms[paintRoom]; decoCam.x = (r[1] + r[3] + 1) / 2 * TS; decoCam.y = (r[2] + r[4] + 1) / 2 * TS; decoUI(); });
  p.querySelectorAll('[data-wp]').forEach(b => b.onclick = () => paintApply('wp', b.dataset.wp.split(',').map(Number)));
  p.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => paintApply('fl', b.dataset.fl));
  p.querySelectorAll('[data-g]').forEach(b => b.onclick = () => decoPick(W.furn[b.dataset.g].k, b.dataset.g, 'stored'));
  $('dkMin').onclick = () => { decoMin = !decoMin; decoUI(); };
  $('dkExit').onclick = () => closeDeco();
  const B = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
  B('dkOk', decoPlace); B('dkFl', decoFlip); B('dkNo', decoCancel); B('dkMv', () => decoPick(sel.k, decoSel, 'map')); B('dkSt', () => decoStore()); B('dkSl', () => decoSell()); B('dkDs', () => { decoSel = null; decoUI(); }); B('dkRs', () => decoReset(decoSel));
}
// botão "Decorar" só aparece dentro de casa
function decoBtnTick() {
  const b = $('bDeco'); if (!b) return; const show = curMap && curMap.id === 'house' && !decoOn;
  if ((b.style.display !== 'none') !== show) b.style.display = show ? '' : 'none';
}
function decoSelect(id) { if (!decoOn || !W.furn[id]) return; decoCancel(); decoSel = id; decoUI(); }
function __dk() { return { hold: decoHold, sel: decoSel, on: decoOn, scr: (wx, wy) => [(wx - cam.x) * ZOOM + VW / 2, (wy - cam.y) * ZOOM + VH / 2], tc }; }
// ===================== PINTAR PAREDES E TROCAR O CHÃO (como no modo construção do The Sims) =====================
// W.home = { wp: { iCômodo: [coluna, linha] da cartela de paredes }, fl: { iCômodo: chave do piso } }
const FLOORS = {
  wMel: { n: 'Madeira mel', w: [64, 0] }, wClara: { n: 'Madeira clara', w: [128, 0] }, wCaramelo: { n: 'Madeira caramelo', w: [96, 0] }, wEscura: { n: 'Madeira escura', w: [32, 0] }, wCafe: { n: 'Madeira café', w: [0, 0] },
  wAreia: { n: 'Assoalho areia', w: [96, 96] }, wCinza: { n: 'Assoalho cinza', w: [64, 96] }, wLilas: { n: 'Assoalho lilás', w: [32, 96] }, wNoite: { n: 'Assoalho noite', w: [0, 96] },
  tBranco: { n: 'Azulejo branco', t: [[0, 0], [1, 0]] }, tBege: { n: 'Azulejo bege', t: [[0, 1], [0, 0]] }, tCinza: { n: 'Azulejo cinza', t: [[1, 1], [1, 2]] }, tRosa: { n: 'Azulejo rosado', t: [[0, 2], [0, 1]] },
  tAzul: { n: 'Azulejo azul-noite', t: [[2, 0], [2, 1]] }, tTerra: { n: 'Lajota terracota', t: [[3, 0], [3, 1]] }, tXadrez: { n: 'Xadrez clássico', t: [[0, 0], [2, 2]] },
};
const PAINT_WALL = 30, PAINT_FLOOR = 60;
function roomAt(m, x, y) { if (!m.rooms) return -1; for (let i = 0; i < m.rooms.length; i++) { const [, x0, y0, x1, y1] = m.rooms[i]; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return i; } return -1; }
function drawFloorOpt(g, F, x, y, px, py) {
  if (F.w) { g.drawImage(ART.im.wood_floor, F.w[0], F.w[1] + (y % 3) * 32, 32, 32, px, py, 32, 32); return; }
  for (let q = 0; q < 4; q++) { const c = F.t[((x * 2 + (q & 1)) + (y * 2 + (q >> 1))) % 2]; g.drawImage(ART.im.tile_floor, c[0] * 32, c[1] * 32, 32, 32, px + (q & 1) * 16, py + (q >> 1) * 16, 16, 16); }
}
function homeHook() {
  const m = MAPS.house; if (!m || m.homeHooked) return; m.homeHooked = 1; const baseCol = m.wallCol;
  m.wallCol = (x, y) => { const H = W && W.home; const ri = roomAt(m, x, y + 1); if (H && H.wp && ri >= 0 && H.wp[ri]) return H.wp[ri]; return baseCol(x, y); };
  m.floorAt = (x, y) => { const H = W && W.home; if (!H || !H.fl) return null; const ri = roomAt(m, x, y); const k = ri >= 0 ? H.fl[ri] : null; return k && FLOORS[k] ? FLOORS[k] : null; };
}
let homeSig = '';
function homeSync() { const s = JSON.stringify((W && W.home) || {}); if (s === homeSig) return; homeSig = s; delete staticCache.house; }
let paintRoom = -1;
function paintRoomGuess() { const m = MAPS.house; const r = roomAt(m, Math.floor(cam.x / TS), Math.floor(cam.y / TS)); return r >= 0 ? r : 3; }
function paintApply(kind, val) {
  const ri = paintRoom, cost = kind === 'wp' ? PAINT_WALL : PAINT_FLOOR; const cur = W.home && W.home[kind] && W.home[kind][ri];
  if (JSON.stringify(cur) === JSON.stringify(val)) return;
  if (!spend(cost)) return;
  patch({ home: { [kind]: { [ri]: val } } }); homeSync(); sfx('plant'); homeRewardCheck();
  if (!(W.flags.paint1)) patch({ flags: { paint1: 1 } });
  decoUI();
}
const swatchCache = {};
function wallSwatch(cx, cy) { const k = cx + ',' + cy; if (swatchCache[k]) return swatchCache[k]; const c = document.createElement('canvas'); c.width = 32; c.height = 32; const g = c.getContext('2d'); g.drawImage(ART.im.walls, cx * 96 + 32, cy * 128 + 30, 32, 32, 0, 0, 32, 32); return swatchCache[k] = c.toDataURL(); }
function floorSwatch(k) { if (swatchCache[k]) return swatchCache[k]; const c = document.createElement('canvas'); c.width = 32; c.height = 32; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; drawFloorOpt(g, FLOORS[k], 0, 0, 0, 0); return swatchCache[k] = c.toDataURL(); }
function paintPanelHTML() {
  const m = MAPS.house; if (paintRoom < 0) paintRoom = paintRoomGuess();
  const H = W.home || {}, wpCur = JSON.stringify((H.wp || {})[paintRoom] || null), flCur = (H.fl || {})[paintRoom];
  let h = m.rooms.map(([n], i) => `<button class="dkRoom${i === paintRoom ? ' on' : ''}" data-room="${i}">${n}</button>`).join('');
  h += `<span class="dkLbl">🖌 Parede · R$ ${PAINT_WALL}</span>`;
  for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 16; cx++) h += `<button class="dkSw${wpCur === JSON.stringify([cx, cy]) ? ' on' : ''}" data-wp="${cx},${cy}" style="background-image:url(${wallSwatch(cx, cy)})"></button>`;
  h += `<span class="dkLbl">🟫 Chão · R$ ${PAINT_FLOOR}</span>`;
  for (const k in FLOORS) h += `<button class="dkSw fl${flCur === k ? ' on' : ''}" data-fl="${k}" title="${FLOORS[k].n}" style="background-image:url(${floorSwatch(k)})"></button>`;
  return h;
}
// ===================== NOTA DA CASA (inspirada na Academia do Lar Feliz) =====================
// pontos por móvel, variedade, cômodos caprichados, conjuntos temáticos e cômodos pintados. Cada estrela nova dá prêmio.
const HOME_SETS = [
  { n: 'Natal em casa', d: 'árvore de Natal + presente + guirlanda ou festão', ok: H => (H.xmas || H.cXmas) && H.present && (H.wreath || H.garland) },
  { n: 'Cantinho da leitura', d: 'estante + luminária de chão ou de arco + poltrona, sofá ou cadeira', ok: H => (H.bookcase || H.cShelf) && (H.lampArc || H.lampFloor) && (H.chair || H.sofaW || H.sofaG || H.sofaC || H.sofaV || H.cSofa) },
  { n: 'Jardim de inverno', d: '6 plantas ou vasos pela casa', ok: (H, n) => n.plant >= 6 },
  { n: 'Galeria de arte', d: '3 quadros ou enfeites de parede', ok: (H, n) => n.wall >= 3 },
  { n: 'Noite de música', d: 'piano + vitrola', ok: H => (H.piano || H.cPiano) && (H.vitrola || H.cVitrola) },
  { n: 'Canto do Paçoca', d: 'caminha do Paçoca + um tapetinho', ok: H => H.petbed && (H.rugPs || H.rugAs) },
  { n: 'Noite aconchegante', d: 'lareira + tapete + sofá', ok: H => (H.fireplace || H.fireplace2) && (H.rugP || H.rugA || H.rugPg || H.rugAg || H.cRug) && (H.sofaW || H.sofaG || H.cSofa) },
];
const HOME_STARS = [250, 420, 600, 800, 1050];
function homeScore() {
  const m = MAPS.house, L = furnList().filter(e => { const f = FURN[e.k]; return !f.cond || f.cond(); });
  const have = {}, n = { plant: 0, wall: 0 }, perRoom = {}; let items = 0;
  for (const e of L) {
    const f = FURN[e.k]; have[e.k] = (have[e.k] || 0) + 1;
    items += f.core ? 2 : Math.max(2, Math.round(f.p / 25));
    if (f.cat === 'planta' || e.k === 'cPlant') n.plant++; if (f.wall) n.wall++;
    if (!f.core) { const ri = roomAt(m, Math.floor(e.x / TS), Math.floor((f.wall ? e.y + 8 : e.y - 4) / TS)); if (ri >= 0) perRoom[ri] = (perRoom[ri] || 0) + 1; }
  }
  const kinds = Object.keys(have).filter(k => !FURN[k].core).length, variety = kinds * 5;
  const rooms = Object.values(perRoom).filter(c => c >= 4).length * 20;
  const sets = HOME_SETS.filter(s => s.ok(have, n)), setPts = sets.length * 40;
  const H = W.home || {}, painted = new Set([...Object.keys(H.wp || {}), ...Object.keys(H.fl || {})]).size * 12;
  const total = items + variety + rooms + setPts + painted, stars = HOME_STARS.filter(v => total >= v).length;
  return { total, stars, items, variety, rooms, setPts, painted, sets, kinds, next: HOME_STARS[stars] || null };
}
function starsTxt(s) { return '★'.repeat(s) + '☆'.repeat(5 - s); }
function homeRewardCheck() {
  const S = homeScore(), got = W.flags.hha || 0; if (S.stars <= got) return;
  let cash = 0, xp = 0; for (let s = got + 1; s <= S.stars; s++) { cash += 150 * s; xp += 20 * s; }
  patch({ flags: { hha: S.stars } }); earn(cash); if (typeof addXp === 'function') addXp(xp);
  if (S.stars >= 5 && got < 5 && typeof addLove === 'function') addLove(3, 'casa');
  celebrate(); sfx('win'); toast('🏠 Nota da casa: ' + starsTxt(S.stars) + '! Prêmio: R$ ' + cash + (S.stars >= 5 && got < 5 ? ' e +3 💞' : ''), 5000);
}
function hhaPanelHTML() {
  const S = homeScore();
  let h = `<div class="dkCard"><b style="font-size:20px;color:var(--acc)">${starsTxt(S.stars)}</b><span>${S.total} pontos${S.next ? ' · próxima estrela com ' + S.next : ' · nota máxima!'}</span><small>Cada estrela nova dá dinheiro e XP. Com 5 estrelas vocês ganham +3 💞.</small></div>`;
  h += `<div class="dkCard"><b>Como a nota é feita</b><small>Móveis: ${S.items} · Variedade (${S.kinds} tipos): ${S.variety} · Cômodos caprichados (4+ coisas): ${S.rooms} · Conjuntos: ${S.setPts} · Cômodos pintados: ${S.painted}</small></div>`;
  for (const s of HOME_SETS) { const ok = S.sets.includes(s); h += `<div class="dkCard${ok ? ' ok' : ''}"><b>${ok ? '✅' : '⬜'} ${s.n}</b><small>${s.d} · +40</small></div>`; }
  return h;
}
