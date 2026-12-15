// ===================== v14.1: PRAIA DA AURORA (bairro novo ao sul da vila) + mais moradores =====================
Object.assign(IT, {
  coco: { n: 'Água de coco', ic: 'bottle', c: '#7cb342', p: 8, b: 12, food: 1 },
  picole: { n: 'Picolé de manga', ic: 'box', c: '#ffb300', p: 5, b: 7, food: 1 },
  concha: { n: 'Concha', ic: 'egg', c: '#ffd7c2', p: 15, gift: 1 },
  tainha: { n: 'Tainha', ic: 'fish', c: '#9fb4c7', p: 30 },
  robalo: { n: 'Robalo', ic: 'fish', c: '#c7d3dc', p: 65 },
  garoupa: { n: 'Garoupa', ic: 'fish', c: '#a0522d', p: 120 },
  baiacu: { n: 'Baiacu (bravo)', ic: 'fish', c: '#d4c36a', p: 6 }
});
const FISH_SEA = ['tainha', 'robalo', 'garoupa', 'baiacu'];
Object.assign(FISH_DIFF, { baiacu: 1.3, tainha: 1.4, robalo: 2.0, garoupa: 2.7 });
Object.assign(FISH_CM, { baiacu: [10, 25], tainha: [25, 55], robalo: [35, 90], garoupa: [40, 110] });
{ const _rf = rollFish; rollFish = function (night, perfect) { if (curMap && curMap.id === 'praia') { const q = Math.random(), b = perfect ? .08 : 0; return q < .12 + b ? 'garoupa' : q < .4 ? 'robalo' : q < .78 ? 'tainha' : 'baiacu'; } return _rf(night, perfect); }; }
function fishAllN() { return FISH_ALL.length + FISH_SEA.length; }

// ---------- moradores novos (mais senhores!) ----------
const PRAIA_NPCS = {
  valdir: { n: 'Seu Valdir', map: 'praia', x: 21, y: 14, s: 1.0, look: { old: 1, skin: '#a26a42', hair: 'calvo', hairC: '#bdbdbd', beard: 'bigode', top: 'camiseta', topC: '#ffeb3b', bot: 'bermuda', botC: '#1565c0', shoe: 'sandalia', shoeC: '#5b3a24', hat: 'chapeu', hatC: '#f5deb3' },
    lines: ['Coco gelado, coco gelado! Pra você eu dou o mais docinho, {name}.', 'Trinta anos nesse quiosque. Já vi pedido de casamento, briga, reconciliação... tudo regado a água de coco.', 'A Ana Julia, quando chega na areia, abre um sorriso que ilumina a orla inteira. Repara, Pietro.'] },
  osvaldo: { n: 'Seu Osvaldo', map: 'praia', x: 11, y: 15, s: .98, look: { old: 1, skin: '#f6cfa8', hair: 'raspado', hairC: '#e0e0e0', beard: 'barba', top: 'social', topC: '#90caf9', bot: 'bermuda', botC: '#795548', shoe: 'sandalia', shoeC: '#3e2723', gl: 'quadrado', glC: '#222', hat: 'bone', hatC: '#e53935' },
    lines: ['Dominó é coisa séria, meu jovem. Senta aí se tiver coragem.', 'Eu e o Getúlio jogamos desde 1987. Ele roubou em todas. Eu também.', 'Minha falecida dizia que eu gostava mais do dominó que dela. Mentira. Era empate.'] },
  getulio: { n: 'Seu Getúlio', map: 'praia', x: 14, y: 15, s: 1.0, look: { old: 1, skin: '#c98d5f', hair: 'curto', hairC: '#9e9e9e', beard: 'bigode', top: 'social', topC: '#ffffff', bot: 'calca', botC: '#5d4037', shoe: 'tenis', shoeC: '#fff' },
    lines: ['O Osvaldo diz que eu roubo. Eu digo que é estratégia.', 'Bate a pedra na mesa com força, que é pra assustar o adversário! Pá!', 'Quer saber o segredo de 50 anos de casado? Perder no dominó pra mulher de vez em quando. De propósito.'] },
  bene: { n: 'Seu Bené', map: 'praia', x: 44, y: 21, s: 1.0, look: { old: 1, skin: '#8d5524', hair: 'raspado', hairC: '#eeeeee', beard: 'barba', beardC: '#eee', top: 'camiseta', topC: '#4db6ac', bot: 'bermuda', botC: '#37474f', shoe: 'sandalia', shoeC: '#3e2723', hat: 'chapeu', hatC: '#d7b46a' },
    lines: ['Pescador há 60 anos. O mar não é pra brigar, é pra conversar.', 'Robalo gosta de maré enchendo. Garoupa gosta de paciência. Baiacu gosta de encrenca.', 'Lá do píer, no fim da tarde, dá pra ver o farol do lago lá longe. Engraçado, né? Parece que ele olha pra cá.'] },
  nonato: { n: 'Seu Nonato', map: 'praia', x: 33, y: 13, s: 1.03, look: { old: 1, skin: '#e9b48a', hair: 'calvo', hairC: '#ccc', beard: 'sombra', top: 'camiseta', topC: '#e53935', bot: 'bermuda', botC: '#ffeb3b', shoe: 'sandalia', shoeC: '#111', gl: 'redondo', glC: '#111' },
    lines: ['Fui salva-vidas dessa praia por 35 anos. Hoje eu só salvo o banco da sombra.', 'Regra número um: nunca entra no mar sozinho. Regra número dois: nunca vai embora antes do pôr do sol.', 'Vocês dois me lembram eu e a Dirce. A gente se conheceu aqui, ela tomando caldo, eu salvando.'] },
  zuleide: { n: 'Dona Zuleide', map: 'praia', x: 25, y: 14, s: .95, look: { body: 'f', old: 1, skin: '#6e4428', hair: 'coque', hairC: '#e0e0e0', top: 'vestido', topC: '#ff7043', pat: 'flores', patC: '#fff', bot: 'saialonga', botC: '#ff7043', shoe: 'sandalia', shoeC: '#5b3a24' },
    lines: ['Tapioca quentinha! Com coco, com queijo, com amor.', 'Esses velhos do dominó? Tudo apaixonado. Só não admitem.', 'Menina, essa canga combina com você. Leva pra praia todo dia.'] },
  guto: { n: 'Guto', map: 'praia', x: 50, y: 14, s: 1.05, look: { skin: '#c98d5f', hair: 'ondulado', hairC: '#d4a017', len: .6, beard: 'sombra', top: 'camiseta', topC: '#00acc1', bot: 'bermuda', botC: '#ff7043', shoe: 'sandalia', shoeC: '#111' },
    lines: ['Aula de surf grátis pra casal! Só não pode rir quando o outro cair.', 'O Pietro tem equilíbrio de geladeira, mas tá melhorando.', 'Maré boa hoje, hein!'] },
  marina: { n: 'Marina', map: 'praia', x: 37, y: 19, s: 1.0, look: { body: 'f', skin: '#f6cfa8', hair: 'rabo', hairC: '#3e2723', top: 'camiseta', topC: '#e53935', bot: 'bermuda', botC: '#ffeb3b', shoe: 'sandalia', shoeC: '#111', hat: 'bone', hatC: '#ffeb3b' },
    lines: ['Salva-vidas de plantão! O Seu Nonato me ensinou tudo.', 'Protetor solar, gente. Advogada ou engenheiro, todo mundo queima.', 'Bandeira verde hoje: pode nadar tranquilo.'] },
  // na vila
  arlindo: { n: 'Seu Arlindo', map: 'town', x: 21, y: 20, s: .98, look: { old: 1, skin: '#f6cfa8', hair: 'calvo', hairC: '#e0e0e0', beard: 'bigode', top: 'terno', topC: '#5d4037', bot: 'social', botC: '#3e2723', shoe: 'tenis', shoeC: '#3e2723', hat: 'chapeu', hatC: '#3e2723' },
    lines: ['Dou milho pros pombos da praça todo dia às dez. Eles me esperam. É bom ser esperado.', 'Fui carteiro. Entreguei muita carta de amor nessa vila. A do Bento pra Neide, toda semana.', 'A praia? Desce a rua da praça direto pro sul. Lá tem meus amigos do dominó.'] },
  tonho: { n: 'Seu Tonho', map: 'town', x: 38, y: 13, s: 1.02, look: { old: 1, skin: '#a26a42', hair: 'curto', hairC: '#bdbdbd', beard: 'barba', top: 'camiseta', topC: '#fff', bot: 'calca', botC: '#455a64', shoe: 'tenis', shoeC: '#111', hat: 'bone', hatC: '#1565c0' },
    lines: ['Padeiro aposentado. Ainda acordo às quatro da manhã. O corpo não esquece.', 'Pão francês bom tem que cantar quando aperta. Escuta: crec!', 'Pietro, cuida bem dessa moça. Moça que ri assim é rara.'] }
};
for (const id in PRAIA_NPCS) { const S = PRAIA_NPCS[id]; NPCS[id] = { n: S.n, look: S.look, s: S.s, map: S.map, x: S.x, y: S.y }; NPC_LINES[id] = S.lines; }
try { GIFT_PREF.valdir = { love: ['coco', 'peixeassado', 'queijo'], like: ['pao', 'milho', 'concha'] }; GIFT_PREF.osvaldo = { love: ['bolo', 'churrasco'], like: ['pao', 'queijo'] }; GIFT_PREF.getulio = { love: ['churrasco', 'pamonha'], like: ['milho', 'pao'] }; GIFT_PREF.bene = { love: ['garoupa', 'robalo', 'coco'], like: ['tainha', 'peixe'] }; GIFT_PREF.nonato = { love: ['coco', 'torta'], like: ['concha', 'picole'] }; GIFT_PREF.zuleide = { love: ['rosa', 'concha', 'queijo'], like: ['coco', 'leite'] }; } catch (e) { }

// ---------- o mapa da praia ----------
Object.assign(SHOP_SPR, { pousada: 'shop_c1', sorvete: 'shop_b2', peixaria: 'shop_b0', surf: 'shop_c2', solmar: 'shop_c0', farmacia: 'shop_b1' });
function buildBeach() {
  const m = mkMap('praia', 60, 34, T.SAND); m.name = 'Praia da Aurora';
  m.rect(0, 0, 59, 7, T.GRASS); m.rect(28, 0, 32, 9, T.PATH); m.rect(0, 8, 59, 10, T.STONE);
  m.rect(0, 26, 59, 33, T.WATER); m.rect(44, 22, 45, 31, T.DOCK);
  for (let x = 0; x < 60; x++) { if (x < 28 || x > 32) m.block(x, 0, x, 0); }
  m.block(0, 0, 0, 33); m.block(59, 0, 59, 33);
  for (let x = 0; x < 60; x++) if (m.get(x, 26) === T.WATER) m.block(x, 26, x, 33);
  // bairro da orla: lojas e casinhas coloridas
  const SH = [['pousada', 'Pousada Maré Mansa', 2], ['sorvete', 'Sorveteria Onda Doce', 9], ['peixaria', 'Peixaria do Bené', 16], ['surf', 'Escola de Surf do Guto', 35], ['solmar', 'Restaurante Sol e Mar', 42], ['farmacia', 'Farmácia da Orla', 49]];
  for (const [id, n, sx] of SH) { const w = 6 * TS, h = 6 * TS, x0 = sx * TS, y0 = 1 * TS; addObj(m, { x: x0 + w / 2, y: y0 + h - 2, box: [w - 8, h * .5], boxY: -h * .25 + 2, draw: (g, t) => drawShop(g, x0, y0, w, h, '', '', n, t, '', id) }); addObj(m, { x: x0 + w / 2, y: y0 + h + 10, label: n, act: () => beachShop(id, n), r: 26, noDraw: 1 }); m.lights.push([x0 + w / 2, y0 + h - 30]); }
  for (const [x, s] of [[24, 3], [56, 7]]) addObj(m, { x: tc(x), y: 7 * TS - 2, box: [100, 30], draw: g => drawEuroHouse(g, tc(x), 7 * TS - 2, 'amalfi', s, 104) });
  // calçadão
  for (const x of [4, 12, 20, 36, 44, 52]) { addObj(m, { x: tc(x), y: tc(10) + 8, box: [6, 4], draw: (g, t) => drawLamp(g, tc(x), tc(10) + 8, t) }); m.lights.push([tc(x), tc(10) - 34]); }
  for (const x of [7, 17, 39, 47]) addObj(m, { x: tc(x), y: tc(9), box: [36, 8], draw: g => drawBench(g, tc(x), tc(9)) });
  addObj(m, { x: tc(30), y: tc(1), label: '↑ Vila Aurora', r: 20, noDraw: 1, act: () => toast('Subindo a rua, chega na praça da vila.') });
  // coqueiros
  for (const [x, y] of [[2, 12], [8, 13], [18, 12], [27, 12], [40, 12], [48, 12], [55, 13], [5, 22], [53, 21], [22, 23]]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [10, 6], draw: g => palm(g, tc(x), tc(y) + 10) });
  // guarda-sóis
  for (const [x, y, c] of [[6, 18, '#e53935'], [15, 21, '#1e88e5'], [36, 22, '#fdd835'], [50, 18, '#43a047'], [56, 23, '#ff7043']]) addObj(m, { x: tc(x), y: tc(y) + 18, box: [8, 6], draw: g => drawUmbrella(g, tc(x), tc(y) + 18, c) });
  // barquinhos
  for (const [x, y, c] of [[8, 29, '#1e88e5'], [22, 31, '#e53935'], [36, 29, '#fdd835'], [53, 30, '#43a047']]) addObj(m, { x: tc(x), y: tc(y), noBox: 1, draw: (g, t) => drawBoat(g, tc(x), tc(y), c, t, 0) });
  // quiosque do Seu Valdir
  addObj(m, { x: tc(21), y: tc(12) + 20, box: [80, 20], draw: (g, t) => drawKiosk(g, tc(21), tc(12) + 20, '#7cb342', 'COCO GELADO') });
  addObj(m, { x: tc(21), y: tc(13) + 12, label: 'Quiosque do Seu Valdir', act: () => kioskAct('valdir'), r: 28, noDraw: 1 });
  addObj(m, { x: tc(25), y: tc(12) + 20, box: [80, 20], draw: (g, t) => drawKiosk(g, tc(25), tc(12) + 20, '#ff7043', 'TAPIOCA') });
  addObj(m, { x: tc(25), y: tc(13) + 12, label: 'Tapioca da Dona Zuleide', act: () => kioskAct('zuleide'), r: 28, noDraw: 1 });
  // mesa do dominó
  addObj(m, { x: tc(12) + 16, y: tc(14) + 10, box: [54, 18], draw: g => drawDominoTable(g, tc(12) + 16, tc(14) + 10) });
  addObj(m, { x: tc(12) + 16, y: tc(14) + 24, label: 'Dominó dos senhores', act: () => dominoAct(), r: 34, noDraw: 1 });
  // canga do casal
  addObj(m, { x: tc(27), y: tc(19), floor: 1, label: 'Canga do casal', act: () => cangaAct(), r: 32, draw: (g, t) => drawCanga(g, tc(27), tc(19)) });
  addObj(m, { x: tc(28) + 10, y: tc(18) + 4, box: [8, 6], draw: g => drawUmbrella(g, tc(28) + 10, tc(18) + 4, '#ff5c8a') });
  // castelo de areia
  addObj(m, { x: tc(33), y: tc(21), label: 'Castelo de areia', act: () => castleAct(), r: 30, draw: (g, t) => drawSandCastle(g, tc(33), tc(21), Math.min(5, (W && W.castle) || 0)) });
  // vôlei de praia
  addObj(m, { x: tc(8), y: tc(19), box: [6, 6], label: 'Vôlei de praia', act: () => { ev('beachvolley', {}); startVolley(); }, r: 44, draw: g => drawBeachNet(g, tc(8), tc(19)) });
  // mar
  addObj(m, { x: tc(18), y: tc(25), label: 'Pular as ondas', act: () => waveAct(), r: 40, noDraw: 1 });
  addObj(m, { x: tc(44) + 16, y: tc(29), label: 'Pescar no mar', act: () => startFishing(), r: 48, noDraw: 1 });
  addObj(m, { x: tc(44) + 16, y: tc(24), label: 'Pôr do sol no píer', act: () => sunsetAct(), r: 30, noDraw: 1 });
  // conchas escondidas na areia (uma por dia em cada lugar)
  for (const [x, y, k] of [[4, 24, 1], [13, 24, 2], [30, 24, 3], [40, 23, 4], [57, 24, 5], [49, 22, 6]]) addObj(m, { x: tc(x), y: tc(y) + 6, label: 'Concha', act: () => shellAct(k), r: 24, cond: () => !W.flags['sh' + k + '_' + ME + '_' + gameClock().dayN], draw: (g, t) => { const yy = tc(y) + 6; R_(g, tc(x) - 6, yy - 6, 12, 6, '#ffd7c2'); R_(g, tc(x) - 4, yy - 8, 8, 2, '#ffe9de'); if (Math.sin(t * 3 + k) > .7) R_(g, tc(x) + 4, yy - 12, 2, 2, '#fff'); } });
  // ondinhas na beira
  addObj(m, { x: 0, y: 0, noBox: 1, floor: 1, always: 1, draw: (g, t) => { g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 30; i++) { const x = i * 64 + Math.sin(t + i) * 10, y = 26 * TS + 2 + Math.sin(t * 1.4 + i * 1.7) * 4; g.fillRect(x, y, 34, 3); } } });
  m.exits.push({ x: 28, y: 0, w: 5, to: 'town', tx: 25, ty: 34, dir: 3 });
  m.spawn = { x: tc(30), y: tc(2) };
  return m;
}
function drawKiosk(g, x, y, c, txt) { softShadow(g, x, y, 40, 8, .2); R_(g, x - 34, y - 34, 68, 34, '#c8a06a'); R_(g, x - 34, y - 34, 68, 4, '#8d6e4a'); R_(g, x - 38, y - 58, 76, 10, c); for (let i = 0; i < 6; i++) R_(g, x - 38 + i * 13, y - 48, 7, 6, i % 2 ? c : '#fff'); R_(g, x - 34, y - 48, 3, 14, '#8d6e4a'); R_(g, x + 31, y - 48, 3, 14, '#8d6e4a'); g.font = '700 8px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(txt, x, y - 51); for (let i = 0; i < 3; i++) { g.fillStyle = '#7cb342'; circ(g, x - 18 + i * 10, y - 38, 5); g.fill(); } }
function drawDominoTable(g, x, y) { softShadow(g, x, y, 30, 7, .2); R_(g, x - 26, y - 22, 52, 16, '#6d4c41'); R_(g, x - 24, y - 6, 4, 6, '#4e342e'); R_(g, x + 20, y - 6, 4, 6, '#4e342e'); for (let i = 0; i < 6; i++) { R_(g, x - 20 + i * 7, y - 19, 5, 9, '#fafafa'); R_(g, x - 18 + i * 7, y - 16, 1, 1, '#111'); R_(g, x - 18 + i * 7, y - 12, 1, 1, '#111'); } }
function drawCanga(g, x, y) { g.fillStyle = '#ff9ecf'; g.fillRect(x - 34, y - 14, 68, 26); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) g.fillRect(x - 34 + i * 14, y - 14, 6, 26); g.fillStyle = '#e91e63'; g.font = '700 12px Fredoka'; g.textAlign = 'center'; g.fillText('♥', x, y + 4); }
function drawSandCastle(g, x, y, n) { softShadow(g, x, y, 22, 6, .15); const c = '#e2c48e', d = '#c9a66b'; if (n <= 0) { R_(g, x - 10, y - 4, 20, 4, c); R_(g, x + 12, y - 10, 3, 10, '#e53935'); R_(g, x + 10, y - 12, 7, 3, '#e53935'); return; } R_(g, x - 18, y - 12, 36, 12, c); R_(g, x - 18, y - 12, 36, 2, d); if (n >= 2) { R_(g, x - 20, y - 24, 10, 14, c); R_(g, x + 10, y - 24, 10, 14, c); } if (n >= 3) R_(g, x - 7, y - 30, 14, 20, c); if (n >= 4) { for (const dx of [-20, -7, 10]) for (let k = 0; k < 3; k++) R_(g, x + dx + k * 4, y - (dx === -7 ? 33 : 27), 2, 3, c); R_(g, x - 3, y - 8, 6, 8, d); } if (n >= 5) { R_(g, x - 1, y - 44, 2, 14, '#5d4037'); R_(g, x + 1, y - 44, 9, 6, '#ff5c8a'); } }
function drawBeachNet(g, x, y) { R_(g, x - 44, y - 34, 3, 34, '#ddd'); R_(g, x + 41, y - 34, 3, 34, '#ddd'); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - 41, y - 32 + i * 4); g.lineTo(x + 41, y - 32 + i * 4); g.stroke(); } for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(x - 41 + i * 6, y - 32); g.lineTo(x - 41 + i * 6, y - 20); g.stroke(); } R_(g, x - 41, y - 34, 82, 2, '#1e88e5'); }

// ---------- ligar a praia na vila ----------
{ const _bt = buildTown; buildTown = function () { const m = _bt(); for (let x = 23; x <= 27; x++) m.solid[(m.h - 1) * m.w + x] = 0; m.exits.push({ x: 23, y: m.h - 1, w: 5, to: 'praia', tx: 30, ty: 1, dir: 0 }); addObj(m, { x: tc(27) + 20, y: tc(33) + 10, box: [8, 6], label: '↓ Praia da Aurora', r: 22, act: () => toast('Descendo a rua: Praia da Aurora!'), draw: g => { R_(g, tc(27) + 18, tc(33) - 20, 4, 30, '#6d4c41'); R_(g, tc(27) + 2, tc(33) - 26, 40, 14, '#ffe082'); g.font = '700 8px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#5d4037'; g.fillText('PRAIA ↓', tc(27) + 22, tc(33) - 16); } }); if (!MAPS.praia) buildBeach(); return m; }; }
{ const _gm = goMap; goMap = function (id, tx, ty, dir) { _gm(id, tx, ty, dir); if (id === 'praia') setTimeout(() => { try { ev('beach', {}); if (!gotMine('t:praia') && !csOn) { setGot('t:praia'); playCutscene('praiaChega'); } } catch (e) { } }, 900); }; }

// ---------- o que fazer na praia ----------
function beachShop(id, n) {
  const txt = { pousada: 'Pousada Maré Mansa: "Quarto com vista pro mar. Casal em lua de mel tem desconto, viu?"', sorvete: 'Sorveteria Onda Doce: picolé de manga a R$ 7.', peixaria: 'Peixaria do Bené: o Bené compra seus peixes do mar pelo preço justo. Venda pela caixa de vendas do sítio, ou dê de presente pra ele.', surf: 'Escola de Surf do Guto: "Aula pra casal: um cai, o outro ri, depois troca."', solmar: 'Restaurante Sol e Mar: moqueca pra dois. O cheiro chega até o calçadão.', farmacia: 'Farmácia da Orla: protetor solar em promoção. A Marina agradece.' }[id];
  if (id === 'sorvete') return say([['narr', txt, [['Comprar picolé (R$ 7)', () => { if (!spend(7)) return; invAdd('picole', 1); sfx('coin'); toast('🍦 Picolé de manga na mochila!'); }], ['Agora não', () => { }]]]]);
  if (id === 'solmar') return say([['narr', txt, [['Jantar a dois (R$ 60)', () => { if (!spend(60)) return; sfx('coin'); hobby('solmar', partnerNear(5) ? 'Moqueca a dois de frente pro mar. A Ana Julia roubou o último camarão do Pietro.' : 'Moqueca deliciosa. Mas faltou alguém do outro lado da mesa.', 25); if (partnerNear(5) && !W.flags['solmar_' + gameClock().dayN]) { patch({ flags: { ['solmar_' + gameClock().dayN]: 1 } }); addLove(1); } }], ['Agora não', () => { }]]]]);
  say([['narr', txt]]);
}
function kioskAct(who) {
  if (who === 'valdir') say([['valdir', pick(PRAIA_NPCS.valdir.lines).replace('{name}', CH[ME].name), [['Água de coco (R$ 12)', () => { if (!spend(12)) return; invAdd('coco', 1); sfx('coin'); ev('coco', {}); toast('🥥 Água de coco gelada na mochila!'); }], ['Só conversar', () => talkNPC('valdir')]]]]);
  else say([['zuleide', 'Tapioca de queijo com coco, R$ 10. Sai quentinha!', [['Comer uma (R$ 10)', () => { if (!spend(10)) return; sfx('coin'); hobby('tapioca', 'Tapioca da Dona Zuleide: crocante por fora, derretendo por dentro.', 15); }], ['Só conversar', () => talkNPC('zuleide')]]]]);
}
function dominoAct() {
  const k = 'dom_' + ME + '_' + gameClock().dayN, n = (W.flags[k] || 0);
  if (n >= 3) return say([['osvaldo', 'Chega por hoje, que o Getúlio precisa tirar o cochilo dele. Volta amanhã!']]);
  say([['getulio', 'Uma partida valendo R$ 10? Se ganhar, leva 30. Se perder, paga o coco da rodada.', [['Bora jogar!', () => {
    if (!spend(10)) return; patch({ flags: { [k]: n + 1 } }); ev('domino', {});
    const win = Math.random() < .5;
    if (win) { earn(30); sfx('win'); say([['narr', 'PÁ! A última pedra bateu na mesa.'], ['osvaldo', 'Não acredito! Ganhou de nós dois!'], ['getulio', 'Sorte de principiante. Amanhã tem revanche.']]); }
    else say([['narr', 'O Seu Getúlio bateu a pedra tão forte que o coco do Seu Valdir pulou.'], ['getulio', 'Bati! Paga o coco, jovem!'], [ME, pick(['Eu deixei vocês ganharem. Juro.', 'Isso foi roubado e todo mundo viu.', 'Amanhã eu volto. Treinado.'])]]);
  }], ['Só assistir', () => say([['osvaldo', 'Assistir também é jogar, só que sem perder dinheiro.']])]]]]);
}
function cangaAct() {
  const d = gameClock().dayN, tog = partnerNear(4);
  burst(player.x, player.y - 40, 'heart', tog ? 10 : 4);
  if (tog && !W.flags['canga_' + d]) { patch({ flags: { ['canga_' + d]: 1 } }); addLove(1); }
  if (tog && !gotMine('t:canga')) { setGot('t:canga'); playCutscene('praiaCanga'); return; }
  hobby('canga', tog ? pick(['Deitados na canga, ouvindo o mar. Ninguém falou nada por meia hora. Foi perfeito.', 'A Ana Julia deitou no ombro do Pietro. O Pietro não mexeu o braço até ele formigar.', 'Vocês ficaram adivinhando formato de nuvem. Uma parecia o Paçoca.']) : ME === 'ana' ? 'Sol, mar e areia: o lugar preferido da Ana Julia no mundo. Só falta o Neco aqui.' : 'Que sol bom. Mas a canga é de casal, falta a Piquituxa.', 15);
}
function castleAct() {
  const n = (W.castle || 0); if (n >= 5) { toast('🏰 O castelo de vocês tá completo! A maré leva ele à noite e amanhã dá pra fazer outro.'); return; }
  patch({ castle: n + 1 }); ev('castle', {}); sfx('plant'); burst(player.x, player.y - 30, 'conf', 6);
  toast(['🏰 A base do castelo!', '🏰 Duas torres!', '🏰 A torre do meio!', '🏰 Muralhas e portão!', '🏰 Bandeirinha rosa! Castelo pronto!'][n]);
}
setInterval(() => { try { if (W && W.castle && isNight() && gameClock().hour >= 22) patch({ castle: 0 }); } catch (e) { } }, 20000);
function waveAct() { const tog = partnerNear(5); ev('waves', {}); burst(player.x, player.y - 40, tog ? 'heart' : 'conf', 6); hobby('ondas', tog ? pick(['Vocês pularam sete ondas de mãos dadas e fizeram sete pedidos. Todos iguais.', 'Uma onda maior derrubou o Pietro. A Ana Julia riu tanto que engoliu água.', 'A Ana Julia jogou água no Pietro. Guerra declarada.']) : 'A água tá uma delícia! (A Marina tá de olho, pode ficar tranquilo.)', 15); }
function shellAct(k) { patch({ flags: { ['sh' + k + '_' + ME + '_' + gameClock().dayN]: 1 } }); invAdd('concha', 1); ev('shell', {}); sfx('harvest'); toast('🐚 Achou uma concha! Ótimo presente.'); }
function sunsetAct() { const h = gameClock().hour; ev('sunset', {}); if (h >= 17 && h < 19) hobby('sunset', partnerNear(4) ? 'O sol mergulhou no mar. E vocês dois, abraçados, ficaram até a primeira estrela.' : 'Que pôr do sol lindo. Dava pra ser mais lindo com alguém do lado.', 20); else toast('O pôr do sol aqui é entre 17h e 19h. Vale esperar!'); }

// ---------- missões: Dia de praia ----------
Object.assign(CHAPTERS, { 33: 'Dia de praia' });
MISSIONS.push(
  { id: 'pr_1', ch: 33, who: 'any', t: 'Tem praia na vila?!', d: 'Desça a rua da praça (pro sul) até a Praia da Aurora.', on: 'beach', n: 1, lvl: 1, xp: 60, $: 40 },
  { id: 'pr_2', ch: 33, who: 'ana', t: 'Coco gelado', d: 'Tome uma água de coco no quiosque do Seu Valdir.', on: 'coco', n: 1, lvl: 1, xp: 50, $: 20, pre: 'pr_1',
    end: [['ana', 'Gente. Isso é o paraíso. Areia, coco, mar... Neco, a gente pode morar aqui?'], ['valdir', 'Pode vir todo dia, minha filha. O coco espera.']] },
  { id: 'pr_3', ch: 33, who: 'pietro', t: 'Desafio do dominó', d: 'Jogue uma partida de dominó com os senhores do calçadão.', on: 'domino', n: 1, lvl: 1, xp: 50, $: 20, pre: 'pr_1',
    end: [['osvaldo', 'Esse menino joga bem pra quem é engenheiro.'], ['getulio', 'Engenheiro calcula. Mas dominó é coração, rapaz.'], ['pietro', 'Então eu tô ferrado. Meu coração tá todo com a Piquituxa.']] },
  { id: 'pr_4', ch: 33, who: 'any', t: 'Castelo dos sonhos', d: 'Construa o castelo de areia completo (5 vezes).', on: 'castle', n: 5, lvl: 1, xp: 70, $: 30, pre: 'pr_1' },
  { id: 'pr_5', ch: 33, who: 'any', t: 'Pescaria no mar', d: 'Pesque 3 peixes do mar no píer da praia (o Seu Bené dá dica).', on: 'fish', it: FISH_SEA, n: 3, lvl: 3, xp: 90, $: 50, pre: 'pr_1' },
  { id: 'pr_6', ch: 33, who: 'any', t: 'Colecionadora de conchas', d: 'Ache 4 conchas na areia (aparecem conchas novas todo dia).', on: 'shell', n: 4, lvl: 1, xp: 60, $: 30, pre: 'pr_1' },
  { id: 'pr_7', ch: 33, who: 'coop', near: 1, t: 'Pôr do sol na praia', d: 'Os dois juntos no píer da praia entre 17h e 19h.', on: 'sunset', hours: [17, 19], n: 1, lvl: 3, xp: 200, $: 120, pres: ['pr_2', 'pr_3'], cut: 'praiaSol' }
);

Object.assign(CUTS, {
  praiaChega: () => longScene([
    { map: 'praia', at: [tc(30), tc(10)], big: '🏖️ Praia da Aurora', z: 1.6, lines: [
      ['narr', 'No fim da rua da praça, o cheiro mudou. Sal. Protetor solar. Coco.'], ['ana', 'NECO. NECO. É UMA PRAIA.'], ['pietro', 'Tinha uma praia aqui esse tempo todo?'],
      ['ana', 'Eu não acredito! Areia de verdade! Mar de verdade!'], ['pietro', 'Calma, Piquituxa, você vai sair correndo de chinelo e...'], ['narr', 'Ela já tinha saído correndo. O chinelo ficou pra trás.']] },
    { map: 'praia', at: [tc(13), tc(16)], npcs: ['osvaldo', 'getulio'], lines: [
      ['osvaldo', 'Olha só, gente nova na orla!'], ['getulio', 'Sabem jogar dominó? Não? Ótimo. Gente que não sabe é a que mais paga coco.'], ['pietro', 'Eu sou engenheiro, eu aprendo rápido.'], ['osvaldo', 'Todo mundo diz isso. Senta amanhã.']] },
    { map: 'praia', at: [tc(21), tc(15)], npcs: ['valdir', 'zuleide'], lines: [
      ['valdir', 'Coco gelado pros pombinhos!'], ['zuleide', 'E tapioca, que ninguém é de ferro.'], ['ana', 'Neco, eu vou morar nesse quiosque.']] },
    { map: 'praia', at: [tc(27), tc(20)], z: 2.6, lines: [
      ['narr', 'Na areia, um guarda-sol rosa e uma canga com um coração no meio. Como se estivesse esperando os dois.'],
      ['ana', 'Sabe o que eu mais queria quando a gente namorava de longe? Um dia de praia. Só um. Com você.'], ['pietro', 'Então a gente tem um agora. Todo dia, se você quiser.'],
      ['ana', 'Todo dia eu quero.'], ['narr', 'Dica: a canga do casal, o castelo de areia, as conchas, o dominó dos senhores e o píer de pesca no mar. E o pôr do sol, entre 17h e 19h.']] }]),
  praiaCanga: () => longScene([{ map: 'praia', at: [tc(27), tc(19)], sit: 1, big: 'Na canga', lines: [
    ['ana', 'Neco, fecha o olho. Escuta.'], ['pietro', 'Escutando.'], ['ana', 'É o mesmo barulho do áudio que eu te mandava quando ia na praia sem você. Lembra?'],
    ['pietro', 'Lembro. Eu ouvia o áudio de onda no ônibus e todo mundo achava que eu era maluco.'], ['ana', 'Eu mandava pra você sentir que tava junto.'], ['pietro', 'E eu sentia. Só que agora é melhor: tem você do lado, com areia no cabelo.'],
    ['ana', 'Tem areia no meu cabelo?!'], ['pietro', 'Muita. Tá linda.']] }]),
  praiaSol: () => longScene([
    { map: 'praia', at: [tc(44) + 16, tc(24)], sit: 1, dir: 0, big: '🌅 Pôr do sol na praia', z: 2.2, lines: [
      ['narr', 'O céu pegou fogo: laranja, rosa, lilás. O mar copiou tudo.'], ['ana', 'Esse é o lugar mais bonito do mundo.'], ['pietro', 'Você disse isso do píer do lago.'],
      ['ana', 'E é verdade lá também. O lugar mais bonito do mundo é onde você tá.'], ['pietro', 'Isso foi brega.'], ['ana', 'Aprendi com você.']] },
    { map: 'praia', at: [tc(44) + 16, tc(24)], npcs: ['bene', 'nonato'], z: 2.6, lines: [
      ['bene', '(lá da ponta do píer) Repara, Nonato. Igualzinho a gente e as nossas, quarenta anos atrás.'], ['nonato', 'Só que eu era mais bonito.'], ['bene', 'Era nada.'],
      ['narr', 'Lá longe, do outro lado das árvores, o farol do lago piscou uma vez. Como se dissesse oi.'],
      ['pietro', 'Piquituxa. Promete que a gente volta aqui todo verão?'], ['ana', 'Todo verão, todo feriado e todo dia que der.'],
      ['narr', 'E o sol sumiu no mar, devagar, como quem não queria ir embora também.']] }])
});
