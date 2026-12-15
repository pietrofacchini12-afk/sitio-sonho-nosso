// ===================== v14.2: viagens a dois (1ª vez só juntos e prontos), lugares maiores, Roma e Noronha =====================
Object.assign(IT, {
  carbonara: { n: 'Carbonara', ic: 'plate', c: '#ffe082', p: 85, food: 1, gift: 1 },
  peixetelha: { n: 'Peixe na telha', ic: 'plate', c: '#ff8a65', p: 80, food: 1, gift: 1 },
  postal: { n: 'Cartão-postal', ic: 'box', c: '#90caf9', p: 15, gift: 1 }
});
Object.assign(MARKS, {
  coliseu(g, cx, b) {
    const c = '#d8c39a', d = '#b49a6c';
    g.fillStyle = shade(c, -.06); g.beginPath(); g.ellipse(cx, b - 70, 110, 80, 0, Math.PI, 0); g.fill();
    for (let row = 0; row < 3; row++) { const y = b - 30 - row * 42, w = 220 - row * 14; R_(g, cx - w / 2, y - 40, w, 40, row % 2 ? c : shade(c, .04)); R_(g, cx - w / 2, y - 40, w, 3, d); for (let i = 0; i < 9 - row; i++) { const ax = cx - w / 2 + 10 + i * (w - 20) / (9 - row); g.fillStyle = '#5b4a36'; g.beginPath(); g.moveTo(ax, y - 4); g.lineTo(ax, y - 26); g.arc(ax + 7, y - 26, 7, Math.PI, 0); g.lineTo(ax + 14, y - 4); g.fill(); } }
    g.fillStyle = shade(c, -.15); g.beginPath(); g.moveTo(cx + 80, b - 156); g.lineTo(cx + 110, b - 120); g.lineTo(cx + 110, b - 30); g.lineTo(cx + 90, b - 30); g.fill();
  },
  morro(g, cx, b) {
    for (const [dx, h, w] of [[-50, 170, 80], [50, 150, 74]]) { g.fillStyle = '#4e7d3a'; g.beginPath(); g.moveTo(cx + dx - w, b); g.quadraticCurveTo(cx + dx - w * .4, b - h * 1.25, cx + dx, b - h); g.quadraticCurveTo(cx + dx + w * .5, b - h * 1.1, cx + dx + w, b); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(cx + dx, b - h); g.quadraticCurveTo(cx + dx + w * .5, b - h * 1.1, cx + dx + w, b); g.lineTo(cx + dx + 8, b); g.fill(); }
    g.fillStyle = '#c9a66b'; g.fillRect(cx - 140, b - 8, 280, 8);
  }
});
const NEW_DEST = [
  { id: 'noronha', n: 'Fernando de Noronha', pais: 'Brasil', lvl: 4, cost: 420, st: 'branca', mark: 'morro', markN: 'Morro Dois Irmãos', food: 'peixetelha', price: 22, aw: '#00897b', souv: 'Conchinha da Baía do Sancho', back: 'cliffs', theme: 'mar', sky: ['#7fd3ff', '#fff3d6'], souvAt: [37, 18],
    npc: [{ id: 'zeca', n: 'Seu Zeca', x: 20, y: 14, look: { old: 1, skin: '#8d5524', hair: 'raspado', hairC: '#eee', beard: 'barba', top: 'camiseta', topC: '#00897b', bot: 'bermuda', botC: '#37474f', shoe: 'sandalia', shoeC: '#3e2723', hat: 'chapeu', hatC: '#d7b46a' }, lines: ['Bem-vindos à ilha mais bonita do Brasil, meus filhos!', 'Aqui tartaruga tem preferência. Até na fila do peixe.'] },
      { id: 'iara', n: 'Iara', x: 30, y: 17, look: { body: 'f', skin: '#a26a42', hair: 'cacheadolongo', hairC: '#1b1b1b', top: 'camiseta', topC: '#ffeb3b', bot: 'bermuda', botC: '#00897b', shoe: 'sandalia', shoeC: '#111' }, lines: ['Sou guia de mergulho. Quer ver tartaruga de pertinho? É ali no mar!', 'Fim de tarde, todo mundo vai pro forte ver o sol sumir.'] }],
    talk: [['zeca', 'Sabiam que a ilha só deixa entrar um tanto de gente por vez? É pra natureza respirar.'], ['zeca', 'Golfinho rotador aparece toda manhã na baía. Rodopiando, feito casal dançando forró.'], ['ana', 'Neco. NECO. Golfinho. Tartaruga. Praia. Eu tô no paraíso.'], ['pietro', 'Eu sabia que ia ser seu lugar preferido. Tô contando: você falou "paraíso" onze vezes desde o barco.']],
    spot: { x: 26, y: 20, label: 'Mergulho com tartarugas', act: 'swim', lines: [['narr', 'Máscara, snorkel e silêncio. Uma tartaruga enorme passa nadando devagar do lado da Ana Julia.'], ['ana', '(saindo da água) ELA OLHOU PRA MIM! Neco, ela olhou pra mim!']] },
    photo: [['ana', 'Neco, foto com o Morro Dois Irmãos atrás. Dois irmãos... e dois apaixonados.'], ['pietro', 'Esse trocadilho foi horrível e eu amei.'], ['narr', 'Clique! A foto vai pro álbum do casal.']],
    arrive: [['narr', 'O trem dos sonhos parou num lugar que nenhum trem chega: uma ilha no meio do Atlântico.'], ['ana', 'NÃO. ACREDITO. Fernando de Noronha?!'], ['pietro', 'Surpresa, Piquituxa. Eu sei que praia é o seu lugar.'], ['ana', 'Neco, eu vou chorar.'], ['pietro', 'Pode chorar. Mas passa protetor antes.'], ['narr', 'A água era tão clara que dava pra ver os peixinhos do píer.']] },
  { id: 'roma', n: 'Roma', pais: 'Itália (Lácio)', lvl: 5, cost: 520, st: 'toscana', mark: 'coliseu', markN: 'Coliseu', food: 'carbonara', price: 24, aw: '#b23a2a', souv: 'Moedinha da Fontana di Trevi', back: 'hills', theme: 'roma', sky: ['#9ecfff', '#ffe6c2'], souvAt: [36, 22],
    npc: [{ id: 'giuseppe', n: 'Seu Giuseppe', x: 20, y: 14, look: { old: 1, skin: '#e9b48a', hair: 'calvo', hairC: '#ddd', beard: 'bigode', top: 'social', topC: '#f5f5f5', bot: 'social', botC: '#3e2723', shoe: 'tenis', shoeC: '#3e2723', hat: 'chapeu', hatC: '#3e2723' }, lines: ['Benvenuti a Roma, ragazzi! Roma não foi feita num dia, e não se conhece num dia.', 'Carbonara de verdade não leva creme. Se alguém botar creme, me chama.'] },
      { id: 'francesca', n: 'Francesca', x: 31, y: 20, look: { body: 'f', skin: '#f6cfa8', hair: 'ondulado', hairC: '#5d4037', len: .9, top: 'vestido', topC: '#b23a2a', bot: 'saia', botC: '#b23a2a', shoe: 'salto', shoeC: '#111' }, lines: ['Jogue a moeda na Fontana de costas, com a mão direita por cima do ombro esquerdo. É a regra!', 'Uma moeda: você volta pra Roma. Duas: você se apaixona. Três: você casa.'] }],
    talk: [['giuseppe', 'Aquilo ali é o Coliseu. Quase dois mil anos de pé. Cabiam cinquenta mil pessoas.'], ['pietro', 'Cinquenta mil... sem concreto armado. Piquituxa, eu tô emocionado de verdade.'], ['ana', 'O Império Romano de novo, Neco?'], ['pietro', 'Eu penso no Império Romano TODO DIA. Agora eu tô DENTRO dele.'], ['giuseppe', 'Ah, o rapaz é dos bons. Vou contar a história dos gladiadores pra ele, tem uma hora?'], ['ana', 'Ele tem a vida inteira, Seu Giuseppe.']],
    spot: { x: 27, y: 21, label: 'Fontana di Trevi', act: 'trevi', lines: [['narr', 'Vocês viram de costas pra fonte. Uma moeda cada, por cima do ombro.'], ['ana', 'Eu joguei três.'], ['pietro', 'Três é casar. A gente já é casado.'], ['ana', 'Então é pra casar de novo. Com você. De novo.']] },
    photo: [['pietro', 'Piquituxa, foto no Coliseu. É o dia mais feliz da minha vida.'], ['ana', 'Mais feliz que o nosso casamento?'], ['pietro', '...empate técnico. Mas você tá na foto, então ganha.'], ['narr', 'Clique! A foto vai pro álbum do casal.']],
    arrive: [['narr', 'O trem dos sonhos apitou entre ruínas, cúpulas e cheiro de café.'], ['pietro', 'Isso é... isso é ROMA.'], ['ana', 'Neco, você tá tremendo.'], ['pietro', 'Piquituxa, eu penso no Império Romano todo dia. TODO DIA. E agora eu tô aqui. Com você.'], ['ana', 'Eu sei, amor. Eu planejei essa viagem só pra ver essa sua cara.'], ['pietro', 'Que cara?'], ['ana', 'Essa. De criança na loja de brinquedo.'], ['narr', 'Uma vespa passou buzinando. Um senhor de chapéu acenou da praça.']] }
];
const ARRIVE = {
  obidos: [['narr', 'Muralhas de pedra, casinhas brancas com faixa azul, flores em todas as janelas.'], ['ana', 'Neco, parece cidade de livro de conto de fadas.'], ['pietro', 'É que é. Uma vila inteira dentro de uma muralha.'], ['ana', 'E tem livraria dentro de igreja! Tchau, eu moro aqui agora.']],
  sangimignano: [['narr', 'Torres altas de pedra apontando pro céu da Toscana. Cheiro de pão e de vinho.'], ['pietro', 'Catorze torres medievais. Piquituxa, você sabe o que isso significa pra um engenheiro?'], ['ana', 'Que você vai medir todas?'], ['pietro', 'Que eu vou medir todas.']],
  positano: [['narr', 'Casinhas coloridas penduradas no penhasco, descendo até o mar azul.'], ['ana', 'Neco... isso é real?'], ['pietro', 'É sonho. Mas a gente tá junto, então conta como real.'], ['ana', 'Praia E Itália. Você me conhece.']],
  gordes: [['narr', 'Uma vila de pedra no alto do morro e campos de lavanda até onde a vista alcança.'], ['ana', 'O cheiro, Neco! Cheiro de lavanda no ar inteiro!'], ['pietro', 'Vou te comprar um saquinho de lavanda pra cada gaveta da casa.'], ['ana', 'A gente tem muitas gavetas.'], ['pietro', 'Eu sei. Eu montei todas.']],
  grindelwald: [['narr', 'Montanhas de neve, chalés de madeira e um sino de vaca tocando lá longe.'], ['pietro', 'Piquituxa, tá frio.'], ['ana', 'Vem cá que eu te esquento.'], ['pietro', 'Tá muito frio. Vou precisar de muito abraço.'], ['ana', 'Espertinho.']],
  oia: [['narr', 'Casinhas brancas e cúpulas azuis sobre o mar da Grécia. O vento cheira a sal.'], ['ana', 'É igual as fotos que eu salvava quando a gente namorava de longe.'], ['pietro', 'Você mandava todas pra mim com a legenda "um dia".'], ['ana', 'E hoje é o dia.']],
  kyoto: [['narr', 'Templos de madeira, lanternas vermelhas e pétalas de cerejeira voando devagar.'], ['ana', 'Neco, que silêncio bonito.'], ['pietro', 'Até o vento aqui é educado.'], ['ana', 'Vamos andar de mãos dadas e não falar nada um pouquinho?'], ['pietro', 'Vamos.']],
  montecarlo: [['narr', 'Iates, prédios elegantes e... aquilo é uma curva de Fórmula 1?'], ['pietro', 'PIQUITUXA. É A CURVA DO GRAND HOTEL.'], ['ana', 'Respira, Neco.'], ['pietro', 'Eu tô respirando! Tô respirando muito!'], ['ana', 'Eu sabia que ia valer a pena só pra ver você assim.']]
};
for (const D of NEW_DEST) { DEST.push(D); DEST_ID[D.id] = D; ARRIVE[D.id] = D.arrive; for (const N of D.npc) { NPCS[N.id] = { n: N.n, look: N.look, s: N.look.old ? .95 : 1, map: D.id, x: N.x, y: N.y }; NPC_LINES[N.id] = N.lines; } }
for (const D of NEW_DEST) {
  const c = () => !!W.trips[D.id], k = 'tr_' + D.id + '_';
  MISSIONS.push(
    { id: k + 1, ch: 14, who: 'any', t: D.n + ': conhecer o lugar', d: 'Converse com ' + D.npc[0].n + ' na praça de ' + D.n + '.', on: 'talk', it: D.npc[0].id, n: 1, lvl: D.lvl, xp: 60, $: 40, cond: c, end: D.talk },
    { id: k + 2, ch: 14, who: 'any', t: D.n + ': sabor local', d: 'Coma ' + IT[D.food].n + ' na barraquinha da praça.', on: 'eat', it: D.food, n: 1, lvl: D.lvl, xp: 50, $: 20, cond: c },
    { id: k + 3, ch: 14, who: 'any', t: D.n + ': lembrança escondida', d: 'Tem uma lembrança brilhando em algum canto de ' + D.n + '. Ache!', on: 'souv', it: D.id, n: 1, lvl: D.lvl, xp: 70, $: 30, cond: c },
    { id: k + 4, ch: 14, who: 'coop', near: 1, t: D.n + ': foto do casal', d: 'Vão juntos ao coração rosa na frente do ' + D.markN + ' e tirem uma foto.', on: 'photo', it: D.id, n: 1, lvl: D.lvl, xp: 150, $: 80, cond: c, pres: [k + 1], end: D.photo }
  );
}
try { const a = ACH.find(x => x.id === 'w3'); if (a) a.d = 'Carimbe todos os destinos do passaporte.'; } catch (e) { }
{ const _ds = drawSpot; drawSpot = function (g, D, x, y, t) { if (D.spot.act === 'trevi') return drawTrevi(g, x, y, t); return _ds(g, D, x, y, t); }; }
function drawTrevi(g, x, y, t) {
  softShadow(g, x, y, 60, 10, .2); R_(g, x - 60, y - 70, 120, 56, '#e8dcc2'); for (let i = 0; i < 4; i++) R_(g, x - 52 + i * 34, y - 70, 8, 56, '#d4c4a0'); R_(g, x - 64, y - 76, 128, 8, '#cdbf9f');
  R_(g, x - 8, y - 66, 16, 24, '#f5efe0'); g.fillStyle = '#4fc3f7'; g.beginPath(); g.ellipse(x, y - 6, 62, 12, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) g.fillRect(x - 40 + i * 18 + Math.sin(t * 3 + i) * 3, y - 8, 10, 2); g.fillStyle = 'rgba(180,230,255,.8)'; g.fillRect(x - 2, y - 42, 4, 32 + Math.sin(t * 6) * 2);
}

// ---------- lugares maiores e mais interativos (a parte nova de cada destino, do lado leste) ----------
const STREET = {
  obidos: ['Fado ao vivo', 'Um senhor canta fado na viela. A Ana Julia encosta no ombro do Pietro.'], sangimignano: ['Acordeão na praça', 'Um acordeão toca uma tarantela. O Pietro tenta dançar. A praça inteira ri junto.'],
  positano: ['Bandolim no mirante', 'Um bandolim toca "Torna a Surriento". O mar faz o resto.'], gordes: ['Violino entre as lavandas', 'Uma violinista toca valsa no meio das flores roxas.'],
  grindelwald: ['Trompa dos Alpes', 'Uma trompa enorme ecoa nas montanhas. O Pietro jura que sentiu no peito.'], oia: ['Bouzouki no pôr do sol', 'Música grega, passinhos de mãos dadas e o mar laranja.'],
  kyoto: ['Koto no templo', 'Notas lentas de koto. Vocês dançam devagarinho, quase sem mexer.'], montecarlo: ['Jazz no cassino', 'Um saxofone toca jazz. A Ana Julia puxa o Pietro pela gravata imaginária.'],
  noronha: ['Forró pé de serra', 'Sanfona, zabumba e triângulo na areia. Forró agarradinho até o sol se pôr.'], roma: ['Violino na Piazza Navona', '"That\'s Amore" num violino. O Pietro canta errado de propósito.']
};
function extendDest(D) {
  const m = MAPS[D.id]; if (!m || m.w < 50) return; const X = 40;
  if (D.theme === 'mar' || D.theme === 'porto') { m.rect(39, 19, 39, 20, D.theme === 'porto' ? T.STONE : T.SAND); m.rect(39, 21, 39, 26, T.WATER); m.block(39, 21, 39, 26); m.rect(X, 19, m.w - 1, 20, D.theme === 'porto' ? T.STONE : T.SAND); m.rect(X, 21, m.w - 1, 26, T.WATER); for (let x = X; x < m.w; x++) m.block(x, 21, x, 26); }
  m.rect(43, 14, 53, 18, T.STONE); m.rect(47, 13, 49, 13, T.STONE);
  const seedB = hash(D.lvl, 9) * 1000 | 0;
  for (const [cx, i] of [[44, 0], [51, 1]]) { const px = tc(cx), by = 9 * TS + 28; addObj(m, { x: px, y: by, box: [114, 40], draw: g => drawEuroHouse(g, px, by, D.st, seedB + i) }); addObj(m, { x: px, y: by + 14, label: 'Porta', act: () => houseDoor(D), r: 22, noDraw: 1 }); m.lights.push([px, by - 40]); }
  // fonte dos desejos
  const fx = tc(48), fy = tc(16) + 10;
  addObj(m, { x: fx, y: fy, box: [70, 24], boxY: -6, label: 'Fonte dos desejos', act: () => wishAct(D), r: 48, draw: (g, t) => drawPlazaFountain(g, fx, fy + 8, t) });
  // músico de rua
  const [stN, stT] = STREET[D.id] || ['Músico de rua', 'Música boa na praça.'];
  addObj(m, { x: tc(44), y: tc(15), box: [20, 10], label: stN + ' (dançar)', act: () => danceAct(D, stT), r: 34, draw: (g, t) => drawStreetMusician(g, tc(44), tc(15), t) });
  // feirinha de cartão-postal
  addObj(m, { x: tc(52), y: tc(15) + 10, box: [60, 16], draw: g => drawPostalStall(g, tc(52), tc(15) + 10, D) });
  addObj(m, { x: tc(52), y: tc(16) + 8, label: 'Feirinha de cartões-postais', act: () => postalAct(D), r: 30, noDraw: 1 });
  // banco do mirante
  addObj(m, { x: tc(47) + 16, y: tc(19) + 30, box: [36, 8], label: 'Banco do casal', act: () => benchAct(D), r: 36, draw: g => drawBench(g, tc(47) + 16, tc(19) + 30) });
  // gatinho de rua
  addObj(m, { x: tc(53), y: tc(19) + 20, label: 'Gatinho de rua', act: () => { burst(player.x, player.y - 30, 'heart', 4); hobby('gato_' + D.id, pick(['O gatinho se esfregou na perna da Ana Julia e ignorou o Pietro completamente.', 'Miau. (O Sr. Bigode ia ficar com ciúmes.)', 'O gatinho deitou de barriga pra cima. Armadilha clássica.']), 5); }, r: 26, draw: (g, t) => drawStrayCat(g, tc(53), tc(19) + 20, t) });
  for (const [x, y] of [[42, 13], [54, 13], [42, 19], [54, 18]]) { addObj(m, { x: tc(x), y: tc(y) + 8, box: [6, 4], draw: (g, t) => D.theme === 'jardim' ? drawStoneLantern(g, tc(x), tc(y) + 8) : drawLamp(g, tc(x), tc(y) + 8, t) }); m.lights.push([tc(x), tc(y) - 34]); }
  if (D.id === 'roma') romaExtras(m);
  if (!(D.theme === 'mar' || D.theme === 'porto')) for (const [x, y] of [[41, 22], [45, 24], [50, 23], [54, 24]]) addObj(m, { x: tc(x), y: tc(y) + 10, box: [18, 10], draw: (g, t) => drawTree(g, tc(x), tc(y) + 10, t, D.snow ? 1 : 0, x) });
}
function drawStreetMusician(g, x, y, t) { softShadow(g, x, y, 12, 4); g.save(); g.translate(x, y); g.scale(1, 1); drawChar(g, 0, 0, Object.assign({}, DEFLOOK.pietro, { skin: '#c98d5f', hair: 'curto', hairC: '#222', top: 'social', topC: '#5d4037', bot: 'calca', botC: '#263238', shoe: 'tenis', shoeC: '#111', hat: 'chapeu', hatC: '#222', beard: 'bigode', old: 1 }), 0, t, false, 1); g.restore(); R_(g, x + 8, y - 26, 14, 10, '#8d6e4a'); R_(g, x + 20, y - 30, 2, 14, '#5d4037'); for (let i = 0; i < 2; i++) { const k = (t * .8 + i * .5) % 1; g.globalAlpha = 1 - k; g.font = '700 12px Fredoka'; g.fillStyle = '#ffcc33'; g.fillText('♪', x + 18 + i * 8, y - 40 - k * 24); g.globalAlpha = 1; } }
function drawPostalStall(g, x, y, D) { softShadow(g, x, y, 34, 6); R_(g, x - 30, y - 22, 60, 22, '#8d6e4a'); R_(g, x - 34, y - 44, 68, 8, D.aw || '#e53935'); R_(g, x - 30, y - 36, 2, 14, '#5d4037'); R_(g, x + 28, y - 36, 2, 14, '#5d4037'); for (let i = 0; i < 5; i++) R_(g, x - 26 + i * 11, y - 20, 9, 7, ['#90caf9', '#ffcc80', '#a5d6a7', '#f48fb1', '#fff59d'][i]); }
function drawStrayCat(g, x, y, t) { softShadow(g, x, y, 8, 3); const b = Math.sin(t * 2) > .8 ? 1 : 0; R_(g, x - 7, y - 8, 14, 7, '#ffb74d'); R_(g, x + 4, y - 13, 7, 7, '#ffb74d'); R_(g, x + 4, y - 15, 2, 2, '#ffb74d'); R_(g, x + 9, y - 15, 2, 2, '#ffb74d'); R_(g, x - 10, y - 12 + b, 3, 6, '#ffb74d'); R_(g, x + 6, y - 11, 1, 1, '#111'); R_(g, x + 9, y - 11, 1, 1, '#111'); }
function wishAct(D) {
  if (!spend(5)) return; sfx('coin'); burst(player.x, player.y - 30, 'conf', 6); ev('wish', { it: D.id });
  const tog = partnerNear(6), k = 'wish_' + D.id + '_' + gameClock().dayN;
  if (tog && !W.flags[k]) { patch({ flags: { [k]: 1 } }); addLove(1); }
  say([[ME, ME === 'ana' ? pick(['(Pedido: que o Neco nunca perca esse sorriso bobo.)', '(Pedido: mais mil viagens. Todas com ele.)', '(Pedido: que a gente nunca mais precise de ligação pra dormir junto.)']) : pick(['(Pedido: que a Piquituxa seja feliz assim todo dia.)', '(Pedido: que ela nunca canse das minhas piadas.)', '(Pedido: ganhar dela no vôlei. Uma vez só. Por favor.)'])], ['narr', tog ? 'Vocês jogaram a moeda juntos. Ninguém contou o pedido. Mas os dois sorriram igual.' : 'A moeda afundou brilhando. Um desejo a mais no mundo.']]);
}
function danceAct(D, txt) {
  const tog = partnerNear(5); ev('tdance', { it: D.id }); burst(player.x, player.y - 40, tog ? 'heart' : 'conf', tog ? 12 : 4);
  const k = 'dance_' + D.id + '_' + gameClock().dayN; if (tog && !W.flags[k]) { patch({ flags: { [k]: 1 } }); addLove(1); }
  if (tog && !gotMine('dance:' + D.id)) { setGot('dance:' + D.id); DANCE_D = [D, txt]; playCutscene('tripDance'); return; }
  hobby('danca_' + D.id, tog ? txt : 'A música é linda, mas dançar sozinho não tem graça. Chama ' + CH[CH[ME].other].name + '!', 15);
}
let DANCE_D = null, TRIP_D = null;
function postalAct(D) {
  say([['narr', 'Cartões-postais de ' + D.n + ', R$ 15 cada. Dá pra mandar pra alguém da vila (ou guardar).', [['Comprar um', () => { if (!spend(15)) return; invAdd('postal', 1); sfx('coin'); toast('📮 Cartão-postal de ' + D.n + ' na mochila! Ótimo presente pros moradores.'); }], ['Agora não', () => { }]]]]);
}
function benchAct(D) {
  const tog = partnerNear(4); burst(player.x, player.y - 40, 'heart', tog ? 8 : 3);
  hobby('banco_' + D.id, tog ? pick(['Sentados no banco, vendo ' + D.n + ' passar. A Ana Julia contou as pessoas de mão dada: 14. "Com a gente, 15."', 'O Pietro tentou explicar a estrutura da praça. A Ana Julia dormiu no ombro dele no meio. Ele achou um sucesso.', 'Vocês ficaram inventando a história de cada pessoa que passava. O senhor de chapéu virou espião aposentado.']) : 'Um banco lindo pra dois. Falta um.', 10);
}
{ const _bd = buildDest; buildDest = function (D) { const m = _bd(D); try { extendDest(D); } catch (e) { console.warn(e); } return m; }; }

// ---------- a primeira viagem pra cada lugar é a dois: os dois juntos e prontos ----------
function onlineWorld() { const w = curWorldObj(); return !!(w && w.type === 'online'); }
function tripFresh(t) { return t && now() - t < 120000; }
function tripClick(D) {
  const other = CH[ME].other, on = CH[other].name;
  if (W.trips[D.id] || !onlineWorld()) { if (!spend(D.cost)) return; sfx('coin'); travelAbroad(D); return; }
  if (!partnerOnline()) { toast('✈ A primeira viagem pra ' + D.n + ' é a dois! Chame ' + on + ' pra entrar no jogo.', 4500); return; }
  if (!partnerNear(8)) { toast('✈ Fiquem juntinhos (um perto do outro) pra embarcar a primeira vez pra ' + D.n + '.', 4500); return; }
  if (money() < D.cost) { toast('Falta dinheiro: a passagem é R$ ' + D.cost + '.'); return; }
  patch({ tripReady: { [D.id]: { [ME]: now() } } }); closeModal(); sfx('gift');
  toast('✈ Você está pronto(a) pra ' + D.n + '! Esperando ' + on + ' confirmar.', 4500);
}
const tripAsked = {};
function tripTick() {
  if (!W || !ME || !player || KICKED || !W.tripReady) return;
  const other = CH[ME].other;
  for (const D of DEST) {
    const r = W.tripReady[D.id]; if (!r) continue;
    const go = (W.tripGo || {})[D.id] || 0;
    // os dois prontos: quem confirmou por último paga e dá a partida
    if (tripFresh(r[ME]) && tripFresh(r[other]) && go < Math.max(r[ME], r[other]) && (r[ME] > r[other] || (r[ME] === r[other] && ME === 'pietro'))) {
      if (!spend(D.cost)) { patch({ tripReady: { [D.id]: { [ME]: 0 } } }); return; }
      patch({ tripGo: { [D.id]: now() } }); return;
    }
    // embarque (nos dois aparelhos)
    if (go && now() - go < 90000 && lsGet('tripGone_' + D.id + '_' + ME, 0) !== go && !csOn) { lsSet('tripGone_' + D.id + '_' + ME, go); try { closeModal(); } catch (e) { } tripTogether(D); return; }
    // convite do outro
    if (tripFresh(r[other]) && !tripFresh(r[ME]) && tripAsked[D.id] !== r[other] && !csOn && !dlgOpen() && $('modal').style.display !== 'flex' && !miniOn) {
      tripAsked[D.id] = r[other];
      const b = openModal('✈ Viagem a dois', `<p><b>${esc(CH[other].name)}</b> está pronto(a) pra conhecer <b>${esc(D.n)}</b> (${esc(D.pais)}) com você!</p><canvas id="trCv" width="320" height="180" style="width:100%;border-radius:10px"></canvas><p>Passagem: R$ ${D.cost} (paga do caixa do casal). Fiquem pertinho e confirmem.</p><div class="row"><button class="pri" id="trYes">✈ Estou pronto(a)!</button><button id="trNo">Agora não</button></div>`);
      try { drawDestCard($('trCv').getContext('2d'), D, 320, 180, gtime); } catch (e) { }
      $('trYes').onclick = () => { if (!partnerNear(8)) { toast('Chegue pertinho de ' + CH[other].name + ' pra embarcar juntos!'); return; } patch({ tripReady: { [D.id]: { [ME]: now() } } }); closeModal(); };
      $('trNo').onclick = () => closeModal();
      return;
    }
  }
}
setInterval(() => { try { tripTick(); } catch (e) { } }, 1000);
function tripTogether(D) {
  patch({ trips: { [D.id]: (W.trips[D.id] || 0) + 1 } }); addXp(30); ev('trip', { it: D.id });
  goMap(D.id, 3, 11, 2); TRIP_D = D;
  setTimeout(() => { toast('✈ ' + D.n + ' · ' + D.pais, 2600); sfx('win'); if (!gotMine('trip:' + D.id)) { setGot('trip:' + D.id); playCutscene('tripArrive'); } }, 900);
}
{ const _ot = openTravel; openTravel = function () { _ot(); document.querySelectorAll('[data-gd]').forEach(x => { const D = DEST[+x.dataset.gd]; if (!W.trips[D.id] && onlineWorld()) x.textContent = '💞 Viajar juntos'; x.onclick = () => tripClick(D); }); const p = document.querySelector('#mbody p'); if (p && onlineWorld()) p.insertAdjacentHTML('beforeend', ' <br><small>💞 A primeira viagem pra cada lugar é a dois: fiquem juntos, um clica em "Viajar juntos" e o outro confirma.</small>'); }; }
Object.assign(CUTS, {
  tripArrive: () => { const D = TRIP_D; const L = ARRIVE[D.id] || [['narr', 'Bem-vindos a ' + D.n + '!']]; const n0 = D.npc[0]; return longScene([
    { map: D.id, at: [tc(6), tc(11)], big: '✈ ' + D.n, z: 1.8, lines: L },
    { map: D.id, at: [tc(20), tc(13)], npcs: [n0.id], z: 2.4, lines: [[n0.id, n0.lines[0]], [n0.id, n0.lines[1] || 'Fiquem à vontade!'], ['ana', 'Neco, a gente tem que conhecer tudo.'], ['pietro', 'Tudo. A comida, a fonte, a feirinha, o músico da praça...'], ['narr', 'Dica: do lado leste tem fonte dos desejos, músico pra dançar, feirinha e banco do casal.']] }]); },
  tripDance: () => { const [D, txt] = DANCE_D; return longScene([{ map: D.id, at: [tc(45), tc(16)], big: '💃 ' + (STREET[D.id] || ['Dança'])[0], z: 2.6, lines: [
    ['narr', txt], ['ana', 'Neco, dança comigo.'], ['pietro', 'Aqui? Na frente de todo mundo?'], ['ana', 'Ninguém conhece a gente aqui.'], ['pietro', 'Bom argumento.'],
    ['narr', 'Um passo pra cá, um passo pra lá. O Pietro pisou no pé dela duas vezes. Ela riu nas duas.'], ['ana', 'Lembra quando a gente dançava na chamada de vídeo? Cada um no seu quarto?'], ['pietro', 'Eu batia no guarda-roupa toda vez.'], ['ana', 'Agora tem espaço.'], ['pietro', 'Agora tem você.'], ['narr', 'Quando a música acabou, umas pessoas aplaudiram. A Ana Julia fez reverência. O Pietro ficou vermelho igual nariz de palhaço.']] }]); }
});

function romaExtras(m) {
  addObj(m, { x: tc(10), y: tc(21) + 10, box: [40, 12], label: 'Passeio de Vespa', act: () => { const tog = partnerNear(5); burst(player.x, player.y - 40, tog ? 'heart' : 'conf', 6); hobby('vespa', tog ? pick(['Vocês deram a volta no Coliseu de Vespa. A Ana Julia na garupa gritando "MAIS DEVAGAR" e rindo ao mesmo tempo.', 'O Pietro errou a rotatória três vezes. A Ana Julia disse que foi o melhor tour da vida.']) : 'Uma Vespa vermelha linda. Mas Vespa sem garupa não é Vespa.', 20); }, r: 34, draw: g => drawVespa(g, tc(10), tc(21) + 10) });
  addObj(m, { x: tc(34), y: tc(22) + 6, box: [22, 10], label: 'Pintor de rua (retrato do casal, R$ 30)', act: () => { if (!spend(30)) return; sfx('coin'); const tog = partnerNear(5); if (tog && !W.flags['retrato_roma']) { patch({ flags: { retrato_roma: 1 } }); addLove(2); } say([['narr', tog ? 'O pintor olhou pros dois por um minuto inteiro e desenhou rapidinho.' : 'O pintor desenhou um retrato... com um espaço vazio do lado.'], ['narr', tog ? 'No retrato: a Ana Julia rindo e o Pietro olhando pra ela, não pra frente. "Sempre assim", disse o pintor.' : '"Volta com quem falta", disse o pintor, sorrindo.']]); }, r: 32, draw: (g, t) => drawEasel(g, tc(34), tc(22) + 6) });
  for (const [x, y] of [[3, 23], [7, 24], [14, 24], [24, 24], [29, 23], [37, 24]]) addObj(m, { x: tc(x), y: tc(y) + 12, box: [12, 8], draw: g => spr(g, winterArt() ? 'wcypress' : 'cypress', tc(x), tc(y) + 12, .5, 1) });
}
function drawVespa(g, x, y) { softShadow(g, x, y, 22, 5); R_(g, x - 18, y - 16, 30, 10, '#c62828'); R_(g, x + 8, y - 26, 6, 12, '#c62828'); R_(g, x + 6, y - 28, 12, 3, '#333'); R_(g, x - 14, y - 20, 14, 4, '#3e2723'); g.fillStyle = '#222'; circ(g, x - 14, y - 4, 5); g.fill(); circ(g, x + 12, y - 4, 5); g.fill(); g.fillStyle = '#aaa'; circ(g, x - 14, y - 4, 2); g.fill(); circ(g, x + 12, y - 4, 2); g.fill(); }
function drawEasel(g, x, y) { softShadow(g, x, y, 14, 4); g.strokeStyle = '#6d4c41'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x, y - 40); g.lineTo(x + 10, y); g.stroke(); R_(g, x - 13, y - 38, 26, 20, '#fff8e1'); R_(g, x - 9, y - 34, 6, 8, '#ff9ecf'); R_(g, x + 2, y - 34, 6, 8, '#90caf9'); }
