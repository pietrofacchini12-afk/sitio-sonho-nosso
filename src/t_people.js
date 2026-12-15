// ===================== GENTE NA VILA + MOMENTOS DO CASAL =====================
// 1) figurantes (vila viva)  2) personagens novos com história  3) "Nós dois": cutscenes do casal

// ---------- gerador de visual de figurante ----------
const F_SKINS = ['#ffe0c7', '#f6cfa8', '#e9b48a', '#c98d5f', '#a26a42', '#6e4428', '#4a2c1a'];
const F_HAIRC = ['#111', '#2b1d16', '#3a2418', '#6d4c41', '#8a5a2b', '#b33a2a', '#e0b25a', '#d6d6d6', '#9e9e9e'];
const F_COLS = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#fb8c00', '#00897b', '#f06292', '#5d4037', '#37474f', '#ffffff', '#3949ab', '#c0ca33', '#26c6da'];
function fillerLook(seed, o = {}) {
  const h = k => hash(seed, k, 41), pk = (a, k) => a[Math.floor(h(k) * a.length) % a.length];
  const f = o.f !== undefined ? o.f : h(1) < .5, old = o.old !== undefined ? o.old : h(2) < .16, kid = !old && h(3) < .12;
  const hairF = ['liso', 'rabo', 'coque', 'cacheadolongo', 'chanel', 'ondulado', 'tranca', 'franja', 'blackpower', 'cachinho'];
  const hairM = ['curto', 'topete', 'raspado', 'baguncado', 'espetado', 'cacheado', 'joaozinho', 'franjao', 'calvo'];
  const skin = pk(F_SKINS, 4), hairC = old ? pk(['#d6d6d6', '#9e9e9e', '#e5e5e5'], 5) : pk(F_HAIRC.slice(0, 7), 5);
  const fancy = o.fancy;
  const L = {
    body: f ? 'f' : '', old: old ? 1 : 0, kid: kid ? 1 : 0, skin, hair: f ? pk(hairF, 6) : (old && h(7) < .5 ? 'calvo' : pk(hairM, 6)), hairC, len: .6 + h(8) * .4,
    top: fancy ? (f ? pk(['vestido', 'social', 'vestido'], 9) : pk(['terno', 'social', 'social'], 9)) : (f ? pk(['camiseta', 'vestido', 'social', 'cropped', 'camiseta'], 9) : pk(['camiseta', 'social', 'futebol', 'camiseta'], 9)),
    topC: pk(F_COLS, 10), pat: h(11) < .2 ? pk(['listras', 'flores', 'xadrez'], 12) : 'lisa', patC: '#ffffff',
    bot: f ? pk(['saia', 'calca', 'saialonga', 'short'], 13) : pk(['calca', 'bermuda', 'calca'], 13), botC: pk(['#1e3a8a', '#111827', '#37474f', '#5d4037', '#f5f5f5', '#795548'], 14),
    shoe: f ? pk(['sandalia', 'tenis', 'salto'], 15) : 'tenis', shoeC: pk(['#111', '#5b3a24', '#fff', '#c62828'], 16),
    beard: !f && !kid && h(17) < .3 ? pk(['barba', 'bigode', 'sombra'], 18) : '', gl: h(19) < .15 ? pk(['redondo', 'quadrado', 'gatinho'], 20) : '', glC: '#333',
    hat: !fancy && h(21) < .12 ? pk(['bone', 'chapeu'], 22) : '', hatC: pk(F_COLS, 23), earr: f && h(24) < .5 ? 1 : 0, lips: f && h(25) < .4 ? '#c2185b' : '', blush: f && h(26) < .3 ? 1 : 0
  };
  if (fancy && f && h(27) < .3) { L.hat = 'laco'; L.hatC = pk(F_COLS, 28); }
  return L;
}

// ---------- figurantes da Vila Aurora ----------
const FILLER_NAMES_F = ['Dona Lurdes', 'Sofia', 'Carla', 'Dona Zezé', 'Júlia', 'Mariana', 'Dona Rosa', 'Helena', 'Laura', 'Dona Conceição'];
const FILLER_NAMES_M = ['Seu Tonico', 'Gabriel', 'Lucas', 'Seu Arlindo', 'Pedro Henrique', 'Thiago', 'Seu Juca', 'Mateus', 'Caio', 'Seu Valdir'];
const FILLER_LINES = [
  'Bom dia! Que dia bonito pra ficar na praça, né?', 'Vocês são do sítio? O casal mais famoso da vila!', 'Tô indo no mercado da Cida, dizem que chegou morango.',
  'Já foram no cinema essa semana? Tá passando filme de romance.', 'Ô, o cachorrinho de vocês é uma graça!', 'Minha avó dizia: casa com amor não tem parede fria.',
  'Fui no culto domingo e o padre falou bonito demais.', 'Vocês viram o pôr do sol ontem? Parecia pintura.', 'Se eu fosse vocês, ia no festival da praça. Sempre tem coisa boa.',
  'Ah, o amor... dá pra ver de longe que vocês se gostam.', 'Tô treinando vôlei. Um dia eu ganho da Ana Julia!', 'O Seu Zé fez um lanche hoje que olha... nem te conto.',
  'Chuva de tarde é bom pra horta, viu?', 'Vi vocês dois de mão dada ontem. Que coisa mais linda.', 'Minha filha quer ser advogada que nem a Ana Julia!', 'Meu filho quer ser engenheiro que nem o Pietro!'
];
const FILLER_SPOTS = [[12, 12], [37, 12], [21, 17], [29, 21], [24, 28], [44, 12], [8, 25], [40, 25], [17, 13], [33, 13], [26, 9], [5, 12], [46, 25], [31, 26], [19, 21], [13, 25], [35, 17], [22, 6], [42, 9], [10, 27]];
const FILLERS = [];
FILLER_SPOTS.forEach(([x, y], i) => {
  const f = i % 2 === 0, L = fillerLook(i * 7 + 3, { f });
  const nm = (f ? FILLER_NAMES_F : FILLER_NAMES_M)[Math.floor(i / 2) % 10];
  const id = 'f_' + i; L.old = /^(Dona|Seu)/.test(nm) ? 1 : 0; if (L.old) { L.hairC = '#d6d6d6'; L.kid = 0; }
  NPCS[id] = { n: nm, look: L, s: L.kid ? .72 : (L.old ? .94 : .96 + hash(i, 4) * .1), map: 'town', x, y, filler: 1 };
  NPC_LINES[id] = [FILLER_LINES[i % FILLER_LINES.length], FILLER_LINES[(i * 5 + 3) % FILLER_LINES.length]];
  FILLERS.push(id);
});
// turistas e moradores nos destinos
const DEST_FILL = { obidos: ['Rui', 'Dona Fátima', 'Inês'], sangimignano: ['Luca', 'Francesca', 'Paolo'], positano: ['Sofia', 'Giuseppe', 'Turista alemão'], gordes: ['Camille', 'Pierre', 'Turista japonesa'], grindelwald: ['Lukas', 'Anna', 'Esquiador'], oia: ['Yannis', 'Maria', 'Turista americana'], kyoto: ['Yuki', 'Haruto', 'Turista brasileira'], montecarlo: ['Jules', 'Chloé', 'Fã de F1'] };
const DEST_FILL_LINES = ['Que lugar lindo, né? Vim de longe só pra ver isso.', 'Vocês estão em lua de mel? Têm cara de recém-casados!', 'Experimenta a comida da barraquinha, é a melhor da região.', 'Tira uma foto ali na frente, fica perfeita!', 'Eu venho aqui todo ano. Nunca enjoa.', 'Brasileiros? Adoro o Brasil!'];
Object.keys(DEST_FILL).forEach((d, di) => DEST_FILL[d].forEach((nm, i) => {
  const id = 'df_' + d + i, L = fillerLook(500 + di * 10 + i, { f: /a$|Dona|Anna|Camille|Chloé|Yuki|Maria|Inês|Sofia|Francesca|turista (japonesa|brasileira|americana)/i.test(nm) });
  const spots = [[8, 14], [29, 14], [12, 18], [27, 16], [35, 11], [6, 11]];
  const [x, y] = spots[(i * 2 + di) % spots.length];
  NPCS[id] = { n: nm, look: L, s: .96, map: d, x, y, filler: 1 }; NPC_LINES[id] = [DEST_FILL_LINES[(i + di) % 6], DEST_FILL_LINES[(i + di + 3) % 6]];
}));

// ---------- personagens novos com história ----------
const STORY = {
  rafa: { n: 'Rafael', look: { skin: '#c98d5f', hair: 'curto', hairC: '#111', top: 'social', topC: '#c62828', bot: 'calca', botC: '#263238', shoe: 'tenis', shoeC: '#111', beard: 'sombra' }, s: 1.06, x: 35, y: 9, lines: ['Sou bombeiro da vila. Apagar fogo eu sei. Falar de sentimento... aí complica.', 'A Bia é a mulher da minha vida. Só falta eu conseguir falar isso sem gaguejar.'] },
  bia: { n: 'Beatriz', look: { body: 'f', skin: '#f6cfa8', hair: 'ondulado', hairC: '#6d4c41', len: .9, top: 'vestido', topC: '#f8bbd0', pat: 'flores', patC: '#fff', bot: 'saia', botC: '#f8bbd0', shoe: 'sandalia', shoeC: '#fff', lips: '#d6455d', blush: 1, gl: 'redondo', glC: '#6d4c41' }, s: .95, x: 37, y: 10, lines: ['Sou professora da escolinha. As crianças já sabem que eu vou casar e não param de perguntar!', 'Ana Julia, o seu casamento foi o mais lindo que eu já vi. Eu chorei junto com o Pietro.'] },
  cotinha: { n: 'Dona Cotinha', look: { body: 'f', old: 1, skin: '#e9b48a', hair: 'coque', hairC: '#e5e5e5', top: 'social', topC: '#7e57c2', pat: 'flores', patC: '#fff', bot: 'saialonga', botC: '#4527a0', shoe: 'sandalia', shoeC: '#5b3a24', gl: 'redondo', glC: '#5b3a24' }, s: .9, x: 21, y: 19, lines: ['Meu Joaquim me escrevia uma carta toda sexta-feira. Sessenta e dois anos de cartas.', 'Senta aqui, meus amores. Velha gosta de conversar.'] },
  jorge: { n: 'Seu Jorge', look: { old: 1, skin: '#a26a42', hair: 'calvo', hairC: '#9e9e9e', top: 'macacao', topC: '#1565c0', bot: 'calca', botC: '#1565c0', shoe: 'tenis', shoeC: '#111', beard: 'bigode' }, s: 1.02, x: 45, y: 31, lines: ['Esse fusca era do meu pai. Um dia ele anda de novo, ah se anda.', 'Pietro, você que é engenheiro, entende de motor?'] }
};
const STORY_IDS = Object.keys(STORY);
for (const id in STORY) { const S = STORY[id]; NPCS[id] = { n: S.n, look: S.look, s: S.s, map: 'town', x: S.x, y: S.y }; NPC_LINES[id] = S.lines; }
Object.assign(CHAPTERS, { 15: 'Histórias da vila' });
MISSIONS.push(
  // Rafa e Bia: o casal de noivos que se inspira em vocês
  { id: 'h_rb1', ch: 15, who: 'pietro', t: 'Conselho de homem pra homem', d: 'O Rafael, bombeiro da vila, quer falar com você. Ele está perto do cinema.', on: 'talk', it: 'rafa', n: 1, lvl: 3, xp: 60, $: 30,
    end: [['rafa', 'Pietro, posso te perguntar uma coisa? Como você soube que a Ana Julia era a mulher da sua vida?'], ['pietro', 'Não teve um dia só. Foi um monte de dia pequeno. Um dia eu percebi que tudo de bom que acontecia comigo, eu queria contar pra ela primeiro.'], ['rafa', '...É isso. É exatamente isso que eu sinto pela Bia.'], ['pietro', 'Então você já sabe, Rafa. Só falta ter coragem.']] },
  { id: 'h_rb2', ch: 15, who: 'ana', t: 'Medo de noiva', d: 'A Beatriz anda nervosa com o casamento. Converse com ela.', on: 'talk', it: 'bia', n: 1, lvl: 3, xp: 60, $: 30, pre: 'h_rb1',
    end: [['bia', 'Ana Julia, e se eu tropeçar no altar? E se eu esquecer os votos? E se...'], ['ana', 'Bia, quer saber um segredo? No meu casamento eu nem lembro do que eu falei direito. Eu só lembro da cara do Pietro chorando.'], ['ana', 'No fim, não é sobre a festa. É sobre olhar pra ele e ter certeza.'], ['bia', 'E você tem certeza até hoje?'], ['ana', 'Todo dia. Até nos dias que ele deixa a toalha molhada na cama.']] },
  { id: 'h_rb3', ch: 15, who: 'coop', near: 1, t: 'Padrinhos', d: 'O Rafa e a Bia querem que vocês sejam os padrinhos! Vão juntos à igreja pra aceitar.', on: 'church', n: 1, lvl: 4, xp: 150, $: 100, pre: 'h_rb2',
    end: [['bia', 'Vocês aceitam ser nossos padrinhos? Vocês são o casal que a gente quer ser quando crescer!'], ['ana', 'Aceitamos! Neco, a gente vai ser padrinho!'], ['pietro', 'Rafa, eu vou chorar de novo. Já aviso.'], ['rafa', 'Contamos com isso.'], ['narr', 'Na saída da igreja, a Ana Julia segura a mão do Pietro um pouquinho mais forte que o normal.']] },
  // Dona Cotinha: cartas de amor
  { id: 'h_ct1', ch: 15, who: 'any', t: 'Sessenta e dois anos de cartas', d: 'Converse com a Dona Cotinha, no banco da praça.', on: 'talk', it: 'cotinha', n: 1, lvl: 2, xp: 50, $: 20,
    end: [['cotinha', 'O meu Joaquim era tímido que só. Não falava "eu te amo" nem amarrado.'], ['cotinha', 'Mas toda sexta-feira tinha uma carta debaixo do meu travesseiro. Sessenta e dois anos. Eu guardei todas.'], ['cotinha', 'Prometem uma coisa pra essa velha? Escrevam um pro outro. Palavra escrita não vai embora.']] },
  { id: 'h_ct2', ch: 15, who: 'any', t: 'Uma carta de amor', d: 'Mande um bilhete pro seu amor pela caixa de correio do sítio.', on: 'gift', it: 'bilhete', n: 1, lvl: 2, xp: 80, $: 30, pre: 'h_ct1',
    end: [['narr', 'O bilhete vai pra caixa de correio. Do outro lado, alguém vai sorrir sozinho lendo.'], ['cotinha', '(lá na praça, a Dona Cotinha sorri como se soubesse)']] },
  // Seu Jorge e o fusca
  { id: 'h_jg1', ch: 15, who: 'pietro', t: 'O fusca do Seu Jorge', d: 'O Seu Jorge, mecânico, está perto da Lanchonete do Zé com um fusca velhinho. Vá conversar.', on: 'talk', it: 'jorge', n: 1, lvl: 3, xp: 50, $: 20,
    end: [['jorge', 'Esse fusca levou eu e a minha Dalva no nosso primeiro encontro. Depois ela se foi, e ele parou também.'], ['pietro', 'Seu Jorge, a gente conserta ele. Eu e o senhor.'], ['jorge', 'Precisa de madeira pros bancos e umas fibras pro estofado. Traz 8 madeiras e 6 fibras.']] },
  { id: 'h_jg2', ch: 15, who: 'pietro', t: 'Mãos à obra', d: 'Tenha 8 madeiras e 6 fibras na mochila (corte árvores e mato no sítio). O Seu Jorge pega quando você tiver.', chk: () => invN('madeira') >= 8 && invN('fibra') >= 6, fx: () => { invAdd('madeira', -8); invAdd('fibra', -6); }, lvl: 3, xp: 90, $: 60, pre: 'h_jg1',
    end: [['jorge', 'Óia! Banco novinho! Agora é só o motor... que você já arrumou ontem sem eu ver, né, engenheiro?'], ['pietro', 'Talvez eu tenha passado aqui de madrugada.'], ['jorge', 'Então leva a sua esposa pra dar uma volta. É assim que se estreia um fusca.']] },
  { id: 'h_jg3', ch: 15, who: 'coop', near: 1, t: 'Primeira volta de fusca', d: 'Vão juntos falar com o Seu Jorge e deem uma volta no fusca restaurado.', on: 'talk', it: 'jorge', n: 1, lvl: 3, xp: 160, $: 80, pre: 'h_jg2', cut: 'm_fusca',
    end: [['jorge', 'Vai, meninos. Ele tá esperando vocês.']] }
);
// objeto do fusca na vila
function drawFusca(g, x, y, t, fixed) {
  softShadow(g, x, y, 34, 6, .25);
  const c = fixed ? '#4fc3f7' : '#8d9aa0';
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 14, 32, 13, 0, Math.PI, 0); g.fill(); R_(g, x - 34, y - 14, 68, 8, c);
  g.fillStyle = fixed ? '#b3e5fc' : '#5f6b70'; g.beginPath(); g.ellipse(x - 2, y - 20, 18, 8, 0, Math.PI, 0); g.fill(); R_(g, x - 2, y - 28, 2, 8, c);
  for (const wx of [-20, 20]) { R_(g, x + wx - 7, y - 8, 14, 8, '#222'); R_(g, x + wx - 3, y - 6, 6, 4, '#9e9e9e'); }
  R_(g, x + 28, y - 14, 4, 4, '#fff59d'); R_(g, x - 34, y - 8, 68, 2, '#e0e0e0');
  if (!fixed) for (let i = 0; i < 6; i++) R_(g, x - 24 + hash(i, 2) * 48, y - 24 + hash(i, 3) * 12, 4, 3, '#8d6e4a');
}

// ---------- NÓS DOIS: pontos de amor e momentos ----------
const MOMENTS = [
  { id: 'estrelas', n: 'Contando estrelas', need: 1, map: 'farm', at: [28, 22], d: 'No píer do lago, à noite.' },
  { id: 'cafe', n: 'Café na cama', need: 4, map: 'house', at: [5, 6], d: 'No quarto de vocês.' },
  { id: 'chuva', n: 'Dança na chuva', need: 8, map: 'farm', at: [24, 12], d: 'No quintal, na frente de casa.' },
  { id: 'cinema', n: 'Sessão no sofá', need: 13, map: 'house', at: [8, 13], d: 'No sofá da sala.' },
  { id: 'oracao', n: 'Oração a dois', need: 19, map: 'town', at: [8, 11], d: 'Na porta da igreja da vila.' },
  { id: 'natal', n: 'Nosso Natal', need: 26, map: 'house', at: [3, 14], d: 'Na sala, perto da árvore.' },
  { id: 'carta', n: 'A carta guardada', need: 34, map: 'farm', at: [20, 11], d: 'Na caixa de correio do sítio.' },
  { id: 'renovar', n: 'Escolho você de novo', need: 44, map: 'farm', at: [33, 20], d: 'Na beira do lago, ao pôr do sol.' }
];
function loveScore() { return (W.love || 0); }
function addLove(n, why) { if (!W) return; const b = loveScore(); patch({ love: b + n }); const nx = MOMENTS.find(M => M.need > b && M.need <= b + n); floatText('+' + n + ' 💞', '#ff9ecf'); if (nx) setTimeout(() => toast('💞 Novo momento do casal: "' + nx.n + '"! ' + nx.d + ' Procure o coração.', 5000), 800); }
function momentReady(M) { return loveScore() >= M.need && !(W.moments && W.moments[M.id]); }
function playMoment(M) { patch({ moments: { [M.id]: now() } }); playCutscene('m_' + M.id); }
function drawLoveHeart(g, x, y, t) {
  const by = y - 14 + Math.sin(t * 2.4) * 3;
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,170,.25)'; circ(g, x, by, 14 + Math.sin(t * 4) * 2); g.fill(); g.globalCompositeOperation = 'source-over';
  heart(g, x, by - 6, 9, '#ff5c8a'); heart(g, x - 2, by - 8, 3, '#ffd1e0');
}
function addPeopleObjects() {
  for (const M of MOMENTS) { const m = MAPS[M.map]; if (!m) continue; const [x, y] = M.at, anc = { cafe: 'c_bed', cinema: 'c_sofa', natal: 'c_xmas' }[M.id]; const P = () => { const [dx, dy] = anc ? furnShift(anc) : [0, 0]; return { x: tc(x) + dx, y: tc(y) + 8 + dy }; }; addObj(m, { x: tc(x), y: tc(y) + 8, noCs: 1, label: '💞 ' + M.n, act: () => playMoment(M), r: 30, cond: () => momentReady(M), dyn: P, draw: (g, t) => { const p = P(); drawLoveHeart(g, p.x, p.y, t); } }); }
  const T_ = MAPS.town; addObj(T_, { x: tc(47), y: tc(32) + 6, box: [70, 14], label: 'Fusca do Seu Jorge', act: () => talkNPC('jorge', npcs.find(n => n.id === 'jorge')), r: 40, draw: (g, t) => drawFusca(g, tc(47), tc(32) + 6, t, !!W.done.h_jg2) });
}
function openUs() {
  const L = loveScore(), next = MOMENTS.find(M => M.need > L);
  let h = `<p style="margin-top:0">Cada carinho entre vocês conta: presentes e bilhetes de um pro outro, missões a dois, fotos de viagem e o abraço do dia. <b>${L} 💞</b>${next ? ' · próximo momento com ' + next.need + ' 💞' : ' · todos os momentos liberados!'}</p>`;
  if (next) h += `<div style="height:10px;background:rgba(255,255,255,.12);border-radius:6px;overflow:hidden;margin-bottom:12px"><div style="height:100%;width:${Math.min(100, L / next.need * 100)}%;background:#ff5c8a"></div></div>`;
  h += '<div class="grid">';
  MOMENTS.forEach((M, i) => { const seen = W.moments && W.moments[M.id], ok = L >= M.need; h += `<div class="it"><b>${ok ? '💞 ' + esc(M.n) : '🔒 ???'}</b><small>${ok ? (seen ? 'Visto. Dá pra rever quando quiser.' : 'Liberado! ' + esc(M.d) + ' Procure o coração brilhando.') : 'Libera com ' + M.need + ' 💞'}</small>${seen ? `<button data-rv="${i}">Rever</button>` : ''}</div>`; });
  h += '</div><div class="row" style="margin-top:10px"><button class="pri" id="usHug">🤗 Abraço do dia (+1 💞)</button></div>';
  const b = openModal('💞 Nós dois', h);
  b.querySelectorAll('[data-rv]').forEach(x => x.onclick = () => { closeModal(); playCutscene('m_' + MOMENTS[+x.dataset.rv].id, true); });
  $('usHug').onclick = () => { const k = 'hug_' + ME + '_' + gameClock().dayN; if (W.flags[k]) { toast('O abraço de hoje já foi dado. Mas pode dar outro de graça!'); return; } patch({ flags: { [k]: 1 } }); closeModal(); burst(player.x, player.y - 40, 'heart', 16); sfx('gift'); addLove(1); toast(ME === 'ana' ? 'Ana Julia mandou um abraço apertado pro Pietro.' : 'Pietro mandou um abraço apertado pra Ana Julia.'); };
}
// ganhos de amor: presente/bilhete pro parceiro, missão a dois, foto do casal
function loveHook(on, data, m) {
  if (on === 'gift' && data && data.to && (data.to === 'pietro' || data.to === 'ana')) addLove(2);
}

// ---------- cutscenes dos momentos ----------
function coupleActors(x, y, o = {}) {
  const P = actor(o.pL || LOOKS.pietro, x + 12, y, { dir: o.dir ?? 0, s: HEIGHT.pietro }), A = actor(o.aL || LOOKS.ana, x - 12, y, { dir: o.dir ?? 0, s: HEIGHT.ana });
  return { P, A };
}
function lerpWalk(a, tx, ty, sp) { return (st, dt) => walkActor(a, tx, ty, sp, dt); }
function nightScene(m, actors, k, extraLights = [], o = {}) { return mapScene(m, actors, Object.assign({ bg: '#0b1433', fxTop: true, screen(g, Wd, Ht) { nightOverlay(g, Wd, Ht, k, [...extraLights, ...(m.lights || []).map(([x, y]) => [x, y, 70, .9, 1])]); } }, o)); }
Object.assign(CUTS, {
  m_estrelas() {
    const F = MAPS.farm, x = tc(28), y = tc(23); const { P, A } = coupleActors(x, y, { dir: 3 }); P.sit = A.sit = true;
    const sc = nightScene(F, [P, A], .7, [[x, y - 20, 70, .6, 1]]);
    const stars = () => { for (let i = 0; i < 3; i++) CS.fx.push({ k: 'spark', x: x + rnd(-260, 260), y: y - rnd(120, 300), vx: 0, vy: 0, life: rnd(1, 3), fadeT: 1, c: '#fff7c2', s: 2 }); };
    return [
      { enter: () => { useScene(sc); camSet(x, y - 120, 1.6); CS.fade = 1; CS.fadeTo = 0; }, big: 'Contando estrelas', auto: 3.5, upd: (st) => { stars(); camTo(x, y - 40, 2.2, .015); } },
      { sp: 'narr', txt: 'Uma noite sem lua. Os dois sentados na ponta do píer, com os pés quase na água.', upd: () => { stars(); camTo(x, y - 30, 2.6, .02); } },
      { sp: 'ana', txt: 'Neco, quantas estrelas você acha que tem aí em cima?', upd: () => { stars(); } },
      { sp: 'pietro', txt: 'Uns duzentos bilhões só na nossa galáxia. Mas eu tô olhando pra uma só.', enter: () => { P.dir = 1; }, upd: () => stars() },
      { sp: 'ana', txt: 'Que brega! ...Qual?', enter: () => { A.dir = 2; A.face = 'blush'; }, upd: () => stars() },
      { sp: 'pietro', txt: 'Aquela ali, pertinho da cruz. A partir de hoje ela chama Piquituxa. Já registrei mentalmente.', enter: () => { P.face = 'happy'; CS.fx.push({ k: 'rocket', x: x - 90, y: y - 260, vx: 140, vy: 40, life: .9, c: '#fff', s: 2 }); }, upd: () => stars() },
      { sp: 'narr', txt: 'Uma estrela cadente risca o céu. Os dois fecham os olhos ao mesmo tempo.', enter: () => { P.face = A.face = 'closed'; heartsAt(x, y - 50, 6); }, upd: () => { stars(); camTo(x, y - 40, 3, .02); } },
      { sp: 'ana', txt: 'O que você pediu?', enter: () => { A.face = 'happy'; P.face = ''; } },
      { sp: 'pietro', txt: 'Nada. Eu só agradeci. Tudo que eu ia pedir já tá sentado do meu lado.', enter: () => { P.face = 'happy'; heartsAt(x, y - 50, 14); }, upd: () => { stars(); camTo(x, y - 30, 3.4, .02); } }
    ];
  },
  m_cafe() {
    const H = MAPS.house, bx = tc(5), by = TS + 6;
    const P = actor(LOOKS.pietro, tc(6), tc(17), { dir: 3, s: HEIGHT.pietro });
    const sc = mapScene(H, [P], { bg: '#1b1020', tint: 'rgba(255,190,120,.10)', fp: 'closed', draw(g, t) { drawMapScene(g, H, [P], t, { skip: o => o.label === 'Cama' }); spr(g, 'bed', bx, by, .5, 0, 1.2); drawLying(g, LOOKS.ana, bx, by + 16, HEIGHT.ana * .9, this.fa || 'closed', this.rise || 0); spr(g, 'blanket', bx, by + 44 * 1.2, .5, 0, 1.16); if (this.tray) { pxRect(g, bx - 18, by + 84, 36, 20, '#8d6e4a'); drawIcon(g, 'omelete', bx - 8, by + 94, 14); circ(g, bx + 9, by + 92, 5); g.fillStyle = '#5d4037'; g.fill(); spr(g, 'flower2', bx + 12, by + 98, .5, 1, .6); } } });
    return [
      { enter: () => { useScene(sc); camSet(bx, by + 90, 2); CS.fade = 1; CS.fadeTo = 0; }, big: 'Café na cama', auto: 3, upd: () => camTo(bx, by + 50, 2.6, .02) },
      { sp: 'narr', txt: 'Seis da manhã. O Pietro acordou antes do despertador, coisa que nunca acontece.', upd: (st, dt) => { walkActor(P, tc(14), tc(12), 60, dt); camTo(P.x, P.y - 30, 2.4, .04); } },
      { sp: 'narr', txt: 'Ovo mexido do jeito que ela gosta, café com leite e uma flor roubada do canteiro.', upd: (st, dt) => { walkActor(P, bx + 50, by + 80, 60, dt); camTo(P.x, P.y - 30, 2.6, .04); } },
      { sp: 'pietro', txt: '(sussurrando) Bom dia, minha advogada preferida.', enter: () => { sc.tray = 1; P.x = bx + 50; P.y = by + 80; P.dir = 1; P.moving = false; }, upd: () => camTo(bx + 14, by + 22, 3.2, .04) },
      { sp: 'ana', txt: 'Hmm... Neco? Que horas são? ...Isso é café na cama?!', enter: () => { sc.fa = 'happy'; sc.rise = .6; } },
      { sp: 'pietro', txt: 'Não é dia especial nenhum. Eu só queria que você acordasse sabendo que é amada.', enter: () => { P.face = 'happy'; heartsAt(bx, by + 20, 8); } },
      { sp: 'ana', txt: 'Você sabe que eu vou chorar e o ovo vai esfriar, né?', enter: () => { sc.fa = 'blush'; } },
      { sp: 'pietro', txt: 'Eu faço outro. Faço quantos precisar. A vida inteira.', enter: () => heartsAt(bx, by + 20, 14), upd: () => camTo(bx + 14, by + 22, 3.6, .02) }
    ];
  },
  m_chuva() {
    const F = MAPS.farm, x = tc(24), y = tc(12); const { P, A } = coupleActors(x, y, { dir: 0 });
    const sc = mapScene(F, [P, A], { bg: '#24323f', tint: 'rgba(40,60,90,.32)' });
    const rain = (dt) => { for (let i = 0; i < 14; i++) CS.fx.push({ k: 'drop', x: x + rnd(-300, 300), y: y - rnd(150, 260), vx: -40, vy: 380, life: .8, c: 'rgba(190,210,255,.7)', s: 1 }); };
    let ph = 0;
    const dance = (st, dt) => { ph += dt * 1.6; P.x = x + Math.cos(ph) * 15; P.y = y + Math.sin(ph) * 4; A.x = x - Math.cos(ph) * 15; A.y = y - Math.sin(ph) * 4; P.dir = A.x < P.x ? 1 : 2; A.dir = P.x < A.x ? 1 : 2; P.moving = A.moving = true; rain(dt); camTo(x, y - 30, 3, .03); };
    return [
      { enter: () => { useScene(sc); camSet(x, y - 60, 1.8); CS.fade = 1; CS.fadeTo = 0; }, big: 'Dança na chuva', auto: 3, upd: (st, dt) => { rain(dt); camTo(x, y - 40, 2.2, .02); } },
      { sp: 'narr', txt: 'A chuva chegou do nada no fim da tarde. A roupa no varal, as galinhas correndo, e os dois rindo na porta de casa.', upd: (st, dt) => rain(dt) },
      { sp: 'ana', txt: 'Neco, lembra daquela música que tocou no nosso casamento? Tá tocando no rádio agora.', enter: () => { A.dir = 2; }, upd: (st, dt) => rain(dt) },
      { sp: 'pietro', txt: 'Então me concede essa dança, senhora Ana Julia?', enter: () => { P.dir = 1; P.face = 'happy'; }, upd: (st, dt) => rain(dt) },
      { sp: 'ana', txt: 'Aqui fora? Na chuva? Você é louco!', enter: () => { A.face = 'happy'; }, upd: (st, dt) => rain(dt) },
      { sp: 'narr', txt: 'Ela diz que não, mas já está segurando a mão dele. E os dois dançam um sertanejo lento no meio do quintal, encharcados.', upd: dance, minT: 2 },
      { sp: 'pietro', txt: 'Sabe qual é a melhor parte de casar com você? Até um dia de chuva vira lembrança boa.', upd: dance },
      { sp: 'ana', txt: 'E a pior parte é que agora vou ter que lavar o cabelo de novo. Mas valeu cada cacho.', enter: () => heartsAt(x, y - 50, 12), upd: dance }
    ];
  },
  m_cinema() {
    const H = MAPS.house, x = tc(8), y = tc(12) + 10; const { P, A } = coupleActors(x, y, { dir: 3 }); P.sit = A.sit = true; P.x = x + 10; A.x = x - 10;
    const sc = mapScene(H, [P, A], { bg: '#100a18', screen(g, Wd, Ht, t) { nightOverlay(g, Wd, Ht, .66, [[tc(8), tc(9), 90, .9, 1], [tc(4) + 6, tc(12) - 20, 40, .7, 1]], '10,10,40'); } });
    return [
      { enter: () => { useScene(sc); camSet(x, y - 50, 2.2); CS.fade = 1; CS.fadeTo = 0; }, big: 'Sessão no sofá', auto: 3, upd: () => camTo(x, y - 40, 2.8, .02) },
      { sp: 'narr', txt: 'Sexta à noite. Pipoca, cobertor e uma discussão séria: filme de romance ou de corrida?', upd: () => camTo(x, y - 40, 3, .02) },
      { sp: 'pietro', txt: 'Proposta de engenheiro: a gente vê o seu filme hoje e o meu semana que vem.', enter: () => { P.dir = 1; } },
      { sp: 'ana', txt: 'Fechado. E semana que vem a gente vê o meu de novo.', enter: () => { A.dir = 2; A.face = 'happy'; } },
      { sp: 'narr', txt: 'Vinte minutos de filme depois, a Ana Julia dorme encostada no ombro dele.', enter: () => { A.face = 'closed'; A.x = x - 4; P.dir = 3; A.dir = 3; }, upd: () => camTo(x, y - 30, 3.6, .02) },
      { sp: 'narr', txt: 'O braço do Pietro formiga. O filme acaba. Os créditos passam. Ele não se mexe nem um centímetro.', upd: () => camTo(x, y - 30, 4, .01) },
      { sp: 'pietro', txt: '(baixinho) Pode dormir, Piquituxa. Eu cuido de você.', enter: () => { P.face = 'happy'; heartsAt(x, y - 46, 10); } }
    ];
  },
  m_oracao() {
    const T_ = MAPS.town, x = tc(8), y = tc(11); const { P, A } = coupleActors(x, y, { dir: 3 });
    const sc = nightScene(T_, [P, A], .55, [[x, y - 50, 90, .9, 1]]);
    return [
      { enter: () => { useScene(sc); camSet(x, y - 80, 1.6); CS.fade = 1; CS.fadeTo = 0; }, big: 'Oração a dois', auto: 3, upd: () => camTo(x, y - 40, 2.2, .02) },
      { sp: 'narr', txt: 'Depois da missa da noite, a igreja esvaziou. Os dois ficaram mais um pouquinho, de mãos dadas na porta.', upd: () => camTo(x, y - 40, 2.6, .02) },
      { sp: 'ana', txt: 'Neco, reza comigo? Pela nossa casa.', enter: () => { A.dir = 2; } },
      { sp: 'pietro', txt: 'Senhor, obrigado pela Ana Julia. Pela risada dela, pela fé dela, pela paciência que ela tem comigo.', enter: () => { P.face = A.face = 'closed'; P.dir = A.dir = 3; }, upd: () => camTo(x, y - 40, 3.4, .02) },
      { sp: 'ana', txt: 'E obrigado pelo Pietro. Cuida dele, cuida da gente. Que a nossa casa seja sempre lugar de paz.', upd: () => { if (Math.random() < .2) CS.fx.push({ k: 'glow', x: x + rnd(-30, 30), y: y - rnd(40, 90), vx: 0, vy: -10, life: 2, fadeT: 1, c: '#fff1a8', s: 2 }); } },
      { sp: 'narr', txt: 'O sino toca uma vez, sozinho, como se alguém tivesse dito amém.', enter: () => { CS.flash = .25; P.face = A.face = 'happy'; } },
      { sp: 'pietro', txt: 'Ouviu isso?', enter: () => { P.dir = 1; } },
      { sp: 'ana', txt: 'Ouvi. Vamos pra casa, meu amor.', enter: () => { A.dir = 2; heartsAt(x, y - 50, 10); } }
    ];
  },
  m_natal() {
    const H = MAPS.house, x = tc(4), y = tc(14) + 12; const { P, A } = coupleActors(x + 30, y, { dir: 1 }); A.dir = 2;
    const sc = mapScene(H, [P, A], { bg: '#100a18', screen(g, Wd, Ht) { nightOverlay(g, Wd, Ht, .6, [[tc(2), tc(13), 90, .95, 1]], '20,10,40'); } });
    sc.after = (g, t) => drawXmasTree(g, tc(2), tc(14) + 8, t, 1);
    const snow = () => { if (Math.random() < .08) CS.fx.push({ k: 'glow', x: tc(2) + rnd(-20, 20), y: tc(14) - rnd(10, 60), vx: 0, vy: -6, life: 1.5, fadeT: 1, c: pick(['#ffd54f', '#ff8a80', '#80d8ff']), s: 2 }); };
    return [
      { enter: () => { useScene(sc); camSet(x, y - 60, 2); CS.fade = 1; CS.fadeTo = 0; }, big: 'Nosso Natal', auto: 3, upd: () => { snow(); camTo(x + 20, y - 40, 2.6, .02); } },
      { sp: 'narr', txt: 'Véspera de Natal. A árvore piscando, cheiro de rabanada e a Ana Julia mais feliz que criança.', upd: () => snow() },
      { sp: 'ana', txt: 'Neco, sabia que o Natal é o meu dia preferido do ano? Depois do meu aniversário, claro.', enter: () => { A.face = 'happy'; } },
      { sp: 'pietro', txt: 'Claro. E depois do nosso casamento, espero.', enter: () => { P.face = 'happy'; } },
      { sp: 'ana', txt: 'Empatado em primeiro. Agora abre o seu presente!', enter: () => { heartsAt(x + 10, y - 40, 6); } },
      { sp: 'narr', txt: 'Dentro da caixa: um caderninho onde ela escreveu, durante o ano inteiro, uma coisa que amava nele por dia.', enter: () => { CS.flash = .3; } },
      { sp: 'pietro', txt: '"Dia 14: ele canta errado no carro e não liga." "Dia 87: ele chorou no casamento." ...Piquituxa, são trezentos e sessenta e cinco.', enter: () => { P.tears = 1; } },
      { sp: 'ana', txt: 'E ano que vem tem mais. Feliz Natal, meu amor.', enter: () => { heartsAt(x + 10, y - 50, 16); P.face = A.face = 'happy'; }, upd: () => { snow(); camTo(x + 10, y - 40, 3.4, .02); } }
    ];
  },
  m_carta() {
    const F = MAPS.farm, x = tc(20) + 4, y = tc(11); const A = actor(LOOKS.ana, x, y, { dir: 3, s: HEIGHT.ana });
    const sc = mapScene(F, [A], { tint: 'rgba(255,170,110,.14)' });
    return [
      { enter: () => { useScene(sc); camSet(x, y - 60, 2); CS.fade = 1; CS.fadeTo = 0; }, big: 'A carta guardada', auto: 3, upd: () => camTo(x, y - 40, 2.8, .02) },
      { sp: 'narr', txt: 'Arrumando a caixa de correio, a Ana Julia acha um envelope amarelado, escondido lá no fundo. No envelope: "Pra Piquituxa. Abrir num dia comum."', upd: () => camTo(x, y - 40, 3.2, .02) },
      { sp: 'narr', txt: 'É a letra do Pietro. Torta como sempre.', enter: () => { A.dir = 0; } },
      { sp: 'pietro', txt: '"Se você achou isso, é porque é um dia comum. Daqueles sem festa, sem presente, sem nada demais."' },
      { sp: 'pietro', txt: '"Eu escrevi pra te dizer que são esses os dias que eu mais amo. A gente tomando café. Você reclamando do frio. O Paçoca roubando a meia."' },
      { sp: 'pietro', txt: '"Casamento não é o dia do altar. É isso aqui. E eu escolheria esse dia comum com você mil vezes antes de qualquer dia perfeito sem você."' },
      { sp: 'pietro', txt: '"Te amo. Do seu Neco, que provavelmente está fazendo alguma coisa errada na horta agora."', enter: () => { A.tears = 1; A.face = 'happy'; heartsAt(x, y - 50, 12); } },
      { sp: 'ana', txt: '(rindo e chorando ao mesmo tempo) NECO! VEM AQUI AGORA!', upd: () => camTo(x, y - 40, 3.6, .02) }
    ];
  },
  m_renovar() {
    const F = MAPS.farm, x = tc(33), y = tc(20) + 10; const { P, A } = coupleActors(x, y, { dir: 0 });
    const dog = actor(null, x + 40, y + 14, { dog: myDogBreed(), dir: 1, sit: true, bow: true });
    const sc = mapScene(F, [P, A, dog], { bg: '#2a1b3a', tint: 'rgba(255,120,60,.22)' });
    return [
      { enter: () => { useScene(sc); camSet(x, y - 100, 1.4); CS.fade = 1; CS.fadeTo = 0; petals(x - 200, x + 200, y - 200, 50, ['#ffffff', '#ffd1e8', '#ffcc33']); }, big: 'Escolho você de novo', auto: 3.5, upd: () => camTo(x, y - 40, 2, .015) },
      { sp: 'narr', txt: 'O sol se pondo atrás do lago. Ninguém convidado, nenhum padre, nenhuma festa. Só os dois, e o Paçoca de gravatinha.', upd: () => camTo(x, y - 40, 2.6, .02) },
      { sp: 'pietro', txt: 'Piquituxa, eu sei que a gente já casou. Mas eu queria prometer de novo. Do meu jeito, sem tremer dessa vez.', enter: () => { P.dir = 1; A.dir = 2; } },
      { sp: 'pietro', txt: 'Eu prometo continuar te escolhendo. Quando der tudo certo, e principalmente quando não der. Prometo segurar sua mão em todo lugar do mundo que a gente for.', upd: () => camTo(x + 6, y - 40, 3.4, .02) },
      { sp: 'ana', txt: 'E eu prometo continuar sendo sua casa. Rir das suas piadas ruins. Rezar por você todo dia. E te amar mais amanhã do que hoje.', enter: () => { A.face = 'happy'; A.tears = 1; }, upd: () => camTo(x - 6, y - 40, 3.4, .02) },
      { sp: 'pietro', txt: 'Você tá chorando.', enter: () => { P.face = 'happy'; } },
      { sp: 'ana', txt: 'Você também, seu bobo.', enter: () => { P.tears = 1; } },
      { big: 'Pra sempre', auto: 5, enter: () => { P.face = A.face = 'closed'; P.x = x + 7; A.x = x - 7; heartsAt(x, y - 50, 26); CS.flash = .4; }, upd: (st, dt) => { csFireworks(dt, x, y - 160); camTo(x, y - 40, 3, .02); } },
      { sp: 'narr', txt: 'O sonho pode ser infinito. Mas o que faz ele valer a pena é quem está do seu lado.', enter: () => { P.face = A.face = 'happy'; } }
    ];
  },
  m_fusca() {
    const T_ = MAPS.town, x = tc(40), y = tc(25) + 8; const { P, A } = coupleActors(x, y, { dir: 2 });
    let cx = x - 120;
    const sc = mapScene(T_, [], { tint: 'rgba(255,170,90,.12)', after(g, t) { drawChar(g, cx - 6, y + 4, LOOKS.ana, 2, t, false, HEIGHT.ana * .8); drawChar(g, cx + 12, y + 4, LOOKS.pietro, 2, t, false, HEIGHT.pietro * .8); drawFusca(g, cx, y + 6, t, true); } });
    return [
      { enter: () => { useScene(sc); camSet(cx, y - 40, 2.4); CS.fade = 1; CS.fadeTo = 0; }, big: 'Primeira volta de fusca', auto: 3, upd: (st, dt) => { cx += dt * 40; camTo(cx, y - 40, 2.6, .05); } },
      { sp: 'narr', txt: 'O fusquinha azul atravessa a Vila Aurora devagarinho, buzinando pra todo mundo.', upd: (st, dt) => { cx += dt * 50; camTo(cx, y - 40, 2.6, .05); } },
      { sp: 'ana', txt: 'Neco, você consertou um carro de 1970 sozinho!', upd: (st, dt) => { cx += dt * 50; camTo(cx, y - 40, 2.8, .05); } },
      { sp: 'pietro', txt: 'Com o Seu Jorge. Mas eu queria que o primeiro passeio dele fosse com você.', upd: (st, dt) => { cx += dt * 50; camTo(cx, y - 40, 2.8, .05); } },
      { sp: 'jorge', txt: '(gritando da calçada) CUIDA BEM DELA, MOLEQUE! DO FUSCA E DA ESPOSA!', upd: (st, dt) => { cx += dt * 30; } },
      { sp: 'pietro', txt: 'Dos dois, Seu Jorge! Mas dela primeiro!', enter: () => heartsAt(cx, y - 40, 12), upd: (st, dt) => { cx += dt * 50; camTo(cx, y - 40, 2.8, .05); } }
    ];
  }
});
ACH.push({ id: 'l1', t: 'Momentos a dois', d: 'Viva 4 momentos do casal.', ok: () => Object.keys(W.moments || {}).length >= 4, $: 300 }, { id: 'l2', t: 'Escolho você de novo', d: 'Viva todos os momentos do casal.', ok: () => Object.keys(W.moments || {}).length >= MOMENTS.length, $: 1500 });
// roupa que tem pose sentada (senão aparece "sem camisa" no banco da igreja)
function sitSafe(L) {
  const f = L.body === 'f', ok = k => CHAR_IDX.idx[k] && CHAR_IDX.idx[k].sit;
  const L2 = Object.assign({}, L);
  if (!topLayers(L2.top, f).every(ok)) L2.top = ['jaqueta', 'moletom', 'f1'][Math.floor(hash(L2.topC.length, L2.skin.length) * 3)];
  if ((L2.top === 'vestido' || L2.top === 'noiva') && f) L2.top = 'moletom';
  const b = botLayer(L2.bot, f); if (!ok(b)) L2.bot = f ? 'saia' : 'calca';
  return L2;
}
