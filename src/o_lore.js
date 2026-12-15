// ===================== LORE: Diário do Sonho, amizades, pedidos da vila e conquistas =====================

// ---------- Diário do Sonho: 24 páginas espalhadas ----------
// m: mapa, x/y: tile, cond: quando aparece, night: só à noite, gift: entregue por alguém (não aparece no mapa)
const PAGES = [
  { id: 1, m: 'farm', x: 25, y: 12, t: 'O caderno', txt: 'Este caderno aparece pra quem chega ao sítio pela primeira vez. Se você está lendo, é porque alguém sonhou com você hoje. Assinado: os Sonhadores.' },
  { id: 2, m: 'farm', x: 15, y: 21, lvl: 2, t: 'Terra que responde', txt: 'No sonho, a terra responde ao carinho. Uma planta regada por duas pessoas cresce com mais vontade, porque sabe que alguém vai comemorar a colheita.' },
  { id: 3, m: 'farm', x: 25, y: 20, lvl: 3, t: 'A origem do lago', txt: 'O lago nasceu da primeira saudade de um casal que dormia longe um do outro. Por isso a água é tão calma: saudade boa não faz onda.' },
  { id: 4, m: 'farm', x: 42, y: 27, night: 1, lvl: 3, t: 'Estrelas que escrevem', txt: 'À noite o lago reflete um céu que não é deste mundo. Repare bem: em algumas noites as estrelas formam letras. Quase sempre são iniciais.' },
  { id: 5, m: 'farm', x: 44, y: 11, lvl: 4, t: 'Os trilhos', txt: 'Os trilhos da estação levam a qualquer lugar que vocês já quiseram conhecer juntos. É por isso que Tóquio fica tão perto de Barretos.' },
  { id: 6, m: 'farm', x: 4, y: 30, lvl: 5, t: 'O primeiro jardineiro', txt: 'Bento escreveu: "Plantei uma rosa pra Neide em cada noite em que sonhamos juntos. Quando acordei, o jardim tinha virado uma vila."' },
  { id: 7, m: 'farm', x: 29, y: 11, pre: 't_3', t: 'O caminho de volta', txt: 'Cachorros não sonham sozinhos: eles entram no sonho de quem amam. Mesmo perdido na tempestade, o Paçoca sempre soube o caminho de volta pra casa.' },
  { id: 8, m: 'farm', x: 20, y: 28, pre: 'e_gato', t: 'Bigodes', txt: 'O guardião do sonho escolhe a forma em que os sonhadores mais confiam. Pra um casal que ama bicho, ele escolheu bigodes e um rabo bem arrumado.' },
  { id: 9, m: 'house', x: 8, y: 6, lvl: 2, t: 'O travesseiro', txt: 'Duas pessoas, duas cidades, uma ligação aberta. O travesseiro é a porta mais antiga que existe, e a mais fácil de abrir.' },
  { id: 10, m: 'house', x: 24, y: 6, lvl: 4, t: 'Janelas pintadas', txt: 'Tudo que é pintado aqui vira lembrança lá fora. Quadro é janela que funciona pros dois lados.' },
  { id: 11, m: 'house', x: 12, y: 16, lvl: 3, t: 'A TV da sala', txt: 'A TV da sala passa as corridas que o Pietro viu acordado e os filmes que a Ana Julia ainda quer ver. Nenhum dos dois manda no controle. Os dois mandam.' },
  { id: 12, m: 'house', x: 21, y: 15, night: 1, lvl: 3, t: 'O ingrediente secreto', txt: 'Receita de sonho tem um ingrediente que não aparece na lista: alguém com fome esperando na mesa, contando as horas.' },
  { id: 13, m: 'town', x: 10, y: 12, lvl: 2, t: 'A primeira construção', txt: 'A igreja foi a primeira construção da Vila Aurora. Dizem que foi sonhada por duas pessoas rezando a mesma oração, em casas diferentes, na mesma hora.' },
  { id: 14, m: 'town', x: 22, y: 7, lvl: 2, t: 'Por que Aurora', txt: 'A vila tem esse nome porque só existe no instante em que a noite vira dia, o mesmo instante em que os sonhadores quase acordam e decidem ficar mais um pouquinho.' },
  { id: 15, m: 'town', x: 33, y: 21, lvl: 3, t: 'Moedas de desejo', txt: 'A fonte da praça guarda todas as moedas de desejo. Nenhum desejo feito a dois foi recusado até hoje. Alguns só estão demorando.' },
  { id: 16, m: 'town', x: 15, y: 23, lvl: 3, t: 'A medida da rede', txt: 'A quadra foi sonhada por uma menina que jogava vôlei e um menino que jogava bola. Eles discutiram a altura da rede por semanas. Ninguém ganhou. Os dois ganharam.' },
  { id: 17, m: 'town', x: 46, y: 31, lvl: 4, t: 'Lojas de gosto', txt: 'Cada loja da vila é feita de um gosto dos sonhadores: sushi, salão, flores, cinema, lanche. Repare quais coisas vocês dois amam e vão achar a vila inteira.' },
  { id: 18, m: 'town', x: 2, y: 25, lvl: 5, t: 'Quem mora aqui', txt: 'Os moradores da vila são lembranças boas de gente de verdade: uma avó que cozinhava pra todo mundo, um padre de voz mansa, um amigo da pelada, uma cabeleireira que dava conselho de graça.' },
  { id: 19, m: 'town', x: 40, y: 14, lvl: 6, t: 'Neve em dezembro', txt: 'Quando faz frio no sonho, alguém está com saudade. Quando neva em pleno dezembro brasileiro, alguém está feliz demais pra caber no verão.' },
  { id: 20, m: 'town', x: 23, y: 33, night: 1, lvl: 6, t: 'A estrada do sul', txt: 'Se você sair pela estrada do sul numa noite sem lua, ela termina num quarto com a luz do celular acesa. Não tenha medo: é só o outro lado da ligação.' },
  { id: 21, gift: 'neide', t: 'Carta do Bento', txt: '"Neide, se um dia eu acordar antes de você, cuida do jardim. Eu volto toda primavera, na cor das rosas. E se a vila crescer, deixa os meninos novos plantarem também."' },
  { id: 22, gift: 'padre', t: 'Do livro do padre', txt: '"O amor não é um sonho. O sonho é que é feito de amor. Quem se escolhe todo dia nunca acorda sozinho."' },
  { id: 23, gift: 'cida', t: 'Caderno de receitas da Cida', txt: '"Fui a primeira moradora. Cheguei quando um casal sonhou com uma avó que cozinhava pra todo mundo. Desde então, nunca faltou bolo nessa vila."' },
  { id: 24, gift: 'gato', t: 'A última página', txt: '"O sonho não acaba quando vocês acordam. Ele espera. Cada vez que vocês escolhem um ao outro, a Vila Aurora acende mais uma luz no céu." Assinado: Sr. Bigode, guardião.' }
];
function pagesN() { return W && W.pages ? Object.keys(W.pages).length : 0; }
function pageVisible_v11(P) {
  if (P.gift || W.pages[P.id]) return false;
  if (P.lvl && level() < P.lvl) return false;
  if (P.pre && !W.done[P.pre]) return false;
  if (P.night && !isNight()) return false;
  return true;
}
function givePage_v11(id, silent) {
  if (W.pages[id]) return; const P = PAGES.find(p => p.id === id);
  patch({ pages: { [id]: ME } }); addXp(15); sfx('gift'); ev('page', { it: id });
  if (!silent) say([['narr', 'Página do Diário do Sonho: "' + P.t + '"'], ['narr', P.txt]]);
  toast('Diário do Sonho: ' + (pagesN()) + '/24 páginas');
}
function drawPage(g, x, y, t) {
  const by = Math.round(y - 10 + Math.sin(t * 2.5 + x) * 2);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,140,.22)'; circ(g, x, by - 4, 11 + Math.sin(t * 4) * 1.5); g.fill(); g.globalCompositeOperation = 'source-over';
  pxRect(g, x - 6, by - 11, 12, 14, '#7a5a34'); pxRect(g, x - 5, by - 10, 10, 12, '#fff6dc'); pxRect(g, x + 2, by - 10, 3, 3, '#e8d9b0');
  for (let i = 0; i < 4; i++) pxRect(g, x - 3, by - 7 + i * 2, i % 2 ? 5 : 6, 1, '#b59a6a');
  if (Math.sin(t * 3 + x) > .7) pxRect(g, x + 5, by - 13, 1, 1, '#fff');
}
function addPageObjects() {
  for (const P of PAGES) { if (P.gift || !MAPS[P.m]) continue; const m = MAPS[P.m];
    addObj(m, { x: tc(P.x), y: tc(P.y), r: 28, noBox: 1, label: 'Página perdida', cond: () => pageVisible(P), act: () => givePage(P.id), draw: (g, t) => drawPage(g, tc(P.x), tc(P.y), t) });
  }
}
function openJournal() {
  let h = `<p style="margin-top:0">Páginas encontradas: <b>${pagesN()}/24</b>. Elas aparecem pelo sítio, pela vila e pela casa conforme o casal sobe de nível. Algumas só brilham à noite, outras alguém da vila vai te entregar quando confiar em vocês.</p><div class="chatHist" style="max-height:60vh">`;
  for (const P of PAGES) {
    if (W.pages[P.id]) h += `<div class="ot" style="background:#fff6dc;align-self:stretch"><b>${P.id}. ${esc(P.t)}</b><br>${esc(P.txt)}<br><small style="opacity:.6">encontrada por ${esc(CH[W.pages[P.id]] ? CH[W.pages[P.id]].name : '?')}</small></div>`;
    else h += `<div style="opacity:.55;align-self:stretch"><b>${P.id}. ???</b> <small>${P.gift ? (P.gift === 'gato' ? 'Alguém de bigodes guarda essa.' : 'Um morador da vila guarda essa página.') : P.night ? 'Só aparece à noite.' : P.lvl && level() < P.lvl ? 'Aparece no nível ' + P.lvl + '.' : P.pre ? 'Aparece mais adiante na história.' : 'Está por aí, brilhando.'}</small></div>`;
  }
  openModal('Diário do Sonho', h + '</div>');
}

// ---------- amizades ----------
const FRIENDS = ['cida', 'padre', 'vale', 'marcos', 'ze', 'hana', 'lucia', 'tico', 'neide'];
const GIFT_PREF = {
  cida: { love: ['torta', 'tortaab', 'queijo', 'abobora'], like: ['ovo', 'leite', 'tomate', 'pamonha'] },
  padre: { love: ['bolo', 'panetone', 'livro', 'fuba'], like: ['girassol', 'pipoca', 'pao', 'pamonha'] },
  vale: { love: ['morango', 'torta', 'perfume', 'brigadeiro'], like: ['maquiagem', 'bolavolei', 'fuba', 'chocolate'] },
  marcos: { love: ['bola', 'churrasco', 'camisaf1'], like: ['paocq', 'milho', 'peixeassado', 'pipoca'] },
  ze: { love: ['queijo', 'carne', 'churrasco'], like: ['pao', 'leite', 'paocq', 'melt'] },
  hana: { love: ['sushi', 'dourado', 'onigiri', 'carpa'], like: ['arroz', 'rosa', 'alga', 'peixe'] },
  lucia: { love: ['maquiagem', 'perfume', 'rosa', 'brigadeiro'], like: ['buque', 'chocolate', 'girassol', 'uva'] },
  tico: { love: ['chocolate', 'pipoca', 'bola', 'brigadeiro'], like: ['controle', 'morango', 'melancia', 'fuba'] },
  neide: { love: ['rosa', 'buque', 'girassol'], like: ['uva', 'torta', 'tortaab', 'morango'] }
};
function frPts(id) { return (W.fr && W.fr[id]) || 0; }
function hearts(id) { return Math.min(10, Math.floor(frPts(id) / 100)); }
function addFr(id, n) {
  const before = hearts(id); patch({ fr: { [id]: Math.min(1000, frPts(id) + n) } });
  const after = hearts(id);
  if (after > before) { toast('Amizade com ' + NPCS[id].n + ': ' + '♥'.repeat(after) + ' (' + after + '/10)', 3200); sfx('level'); ev('heart', { it: id }); }
}
function heartStr(id) { const h = hearts(id); return '♥'.repeat(h) + '♡'.repeat(10 - h); }
// cenas de coração: 2, 4, 6 e 8
const HEART_EV = {
  cida: {
    2: { l: [['cida', 'Sabe que eu conheço essa vila desde antes dela existir?'], [null, 'Como assim, Dona Cida?'], ['cida', 'Coisa de velha. Quando eu cheguei aqui era só um campo e uma cozinha. Leva uns ovos, vai.']], r: { it: { ovo: 4 } } },
    4: { l: [['cida', 'Vou te ensinar minha torta de abóbora. Abóbora, um ovo e leite. O segredo é mexer pensando em quem vai comer.'], ['narr', 'Receita nova no fogão: Torta de abóbora.']], r: { rec: 'tortaab' } },
    6: { l: [['cida', 'Eu fui a primeira moradora daqui, sabia? Um casal sonhou com uma avó que cozinhava pra todo mundo... e eu acordei aqui, de avental.'], ['cida', 'Toma. Isso estava no meu caderno de receitas. Acho que é seu.']], r: { page: 23 } },
    8: { l: [['cida', 'Quando vocês acordarem de vez, lembrem de mim no cheiro de bolo saindo do forno.'], [null, 'A gente nunca vai esquecer, Dona Cida.'], ['cida', 'Eu sei. Por isso eu continuo aqui.']], r: { it: { bolo: 1 }, $: 150 } }
  },
  padre: {
    2: { l: [['padre', 'A igreja foi a primeira coisa sonhada na vila. Duas pessoas rezando a mesma oração, cada uma na sua casa.'], ['padre', 'Desde então eu toco o sino toda vez que alguém se reconcilia por aqui. Tenho tocado bastante.']], r: { $: 60 } },
    4: { l: [['padre', 'Tragam os cachorros, quero abençoar a matilha.'], ['narr', 'O padre abençoou os cachorros. O Paçoca abanou o rabo tão forte que derrubou a própria tigela.']], r: { xp: 60 } },
    6: { l: [['padre', 'Guardo uma frase no meu livro desde que cheguei. Acho que ela foi escrita pra vocês.']], r: { page: 22 } },
    8: { l: [['padre', 'Sabe qual é o segredo de um casamento longo?'], [null, 'Qual, padre?'], ['padre', 'Dizer sim todo dia, inclusive nos dias em que dá vontade de dizer "depois a gente conversa".']], r: { $: 200 } }
  },
  vale: {
    2: { l: [['vale', 'Fiz o bolo de fubá que prometi! Desculpa de novo pelo "Pi", tá? Eu sou meio boba quando chego num lugar novo.'], ['narr', 'Receita nova no fogão: Bolo de fubá.']], r: { it: { fuba: 1 }, rec: 'fuba' } },
    4: { l: [['vale', 'Posso confessar uma coisa? Eu chamo todo mundo de apelido porque morro de medo de ninguém lembrar meu nome.'], [null, 'Valentina. Ninguém aqui esquece.'], ['vale', '...Obrigada. Sério.']], r: { $: 80 } },
    6: { l: [['vale', 'O Marcos me chamou pra ver o pôr do sol no píer de vocês! Isso é um encontro? É um encontro, né?!'], [null, 'Parece muito um encontro.'], ['vale', 'AAAAH. O que eu visto?']], r: { xp: 80 } },
    8: { l: [['vale', 'A gente tá namorando! E... a gente queria que vocês dois fossem nossos padrinhos, quando for a hora.'], [null, 'Claro que sim!'], ['vale', 'Viu? Eu sabia que essa vila era o lugar certo.']], r: { $: 250, it: { brigadeiro: 2 } } }
  },
  marcos: {
    2: { l: [['marcos', 'Dica de pênalti: olha pro canto contrário antes de chutar. O goleiro sempre cai.'], ['marcos', 'Menos o Tico. O Tico nunca cai. Ele fica lá parado comendo pipoca.']], r: { xp: 40 } },
    4: { l: [['marcos', 'Posso perguntar uma coisa séria? Como vocês souberam que era a pessoa certa?'], [null, 'A gente só soube. Parecia sonho.'], ['marcos', 'É... eu acho que eu tô sentindo isso pela Valentina.']], r: { $: 80 } },
    6: { l: [['marcos', 'Vou chamar a Valentina pra ver o pôr do sol no píer. Vocês deixam? É o lugar mais bonito da vila.'], [null, 'Pode ir. Só não pesca nossos dourados.'], ['marcos', 'Prometo!']], r: { xp: 80 } },
    8: { l: [['marcos', 'Ela disse sim! Fui no píer, fiquei nervoso, falei tudo errado... e ela disse sim!'], ['marcos', 'Toma minha bola da sorte. Eu não preciso mais dela.']], r: { it: { bola: 1 }, $: 200 } }
  },
  ze: {
    2: { l: [['ze', 'O segredo do Pão, carne e queijo? Pão bem quente, queijo derretendo e alguém esperando com fome. Igualzinho a receita de sonho.']], r: { it: { paocq: 1 } } },
    4: { l: [['ze', 'Vou te passar o Lanche Melt. Pão e queijo na chapa até o queijo pedir socorro.'], ['narr', 'Receita nova no fogão: Lanche Melt.']], r: { rec: 'melt' } },
    6: { l: [['ze', 'Sabe meu sonho? Abrir um food truck na porta do Grande Prêmio de Mônaco. Vender lanche pros pilotos.'], ['ze', 'Se um dia vocês forem lá, procurem um caminhão escrito "Zé". Vai ser eu, no sonho de alguém.']], r: { $: 120 } },
    8: { l: [['ze', 'Daqui pra frente, lanche pra vocês dois é por conta da casa. Não discute.']], r: { it: { paocq: 3, melt: 2 } } }
  },
  hana: {
    2: { l: [['hana', 'Arroz de sushi não se amassa, se abraça. Assim, ó, com a palma da mão.']], r: { xp: 40 } },
    4: { l: [['hana', 'Vou te ensinar onigiri. Arroz e alga, mais nada. É o que minha avó fazia pra viagem.'], ['narr', 'Receita nova no fogão: Onigiri.']], r: { rec: 'onigiri' } },
    6: { l: [['hana', 'Na noite em que a carpa dourada aparece no lago, minha avó dizia que alguém muito longe está pensando em você.'], ['hana', 'Já pescou uma? Dizem que ela só aparece à noite, perto do farol.']], r: { $: 120 } },
    8: { l: [['hana', 'Quando vocês forem a Tóquio de verdade, comam no balcão. É onde o sushi chega mais rápido no coração.']], r: { it: { sushi: 2 }, $: 180 } }
  },
  lucia: {
    2: { l: [['lucia', 'Cacho bonito é cacho livre. Nada de pente seco, viu? Dedo e creme.'], ['lucia', 'E pro moço alto: menos gel, por favor.']], r: { xp: 40 } },
    4: { l: [['lucia', 'Ganhei um kit de maquiagem a mais. Fica pra Ana Julia, ela vai saber usar melhor que eu.']], r: { it: { maquiagem: 1 } } },
    6: { l: [['lucia', 'Eu sou lembrança de uma cabeleireira de verdade, sabia? Ela dava conselho de graça e cobrava só o corte.'], ['lucia', 'Às vezes eu acho que ela também sonha com esse salão.']], r: { $: 120 } },
    8: { l: [['lucia', 'Vocês são o casal mais bonito que já sentou nessa cadeira. E olha que eu já penteei muita noiva.']], r: { it: { perfume: 1 }, $: 150 } }
  },
  tico: {
    2: { l: [['tico', 'ACHEI MEU PIÃO! Tava dentro da fonte. Acho que alguém fez um pedido com ele.']], r: { xp: 30 } },
    4: { l: [['tico', 'Quando eu crescer eu vou ser piloto de F1. Ou veterinário. Ou os dois. Dá pra ser os dois?'], [null, 'No sonho dá pra ser tudo, Tico.']], r: { $: 60 } },
    6: { l: [['tico', 'Minha mãe diz que eu tenho os cachos de alguém e a altura de outro alguém.'], ['tico', 'Engraçado, né? Eu nem sei quem é minha mãe direito. Só sei que ela ama Natal.']], r: { xp: 100 } },
    8: { l: [['tico', 'Promete uma coisa? Promete que vocês vão continuar sonhando juntos?'], [null, 'Prometemos. Por quê?'], ['tico', 'Por nada! É que senão... a vila apaga. É isso. A vila. Tchau!'], ['narr', 'O Tico saiu correndo, rindo, com os cachos balançando.']], r: { $: 200, xp: 120 } }
  },
  neide: {
    2: { l: [['neide', 'Essas rosas foram plantadas pelo meu Bento. Uma por noite em que a gente sonhava junto.']], r: { xp: 40 } },
    4: { l: [['neide', 'Leva umas sementes de rosa. Planta perto de onde vocês dormem, dá sorte.']], r: { seeds: { rosa: 5 } } },
    6: { l: [['neide', 'O Bento acordou antes de mim, faz tempo. Mas ele deixou uma carta. Acho que ele ia querer que vocês lessem.']], r: { page: 21 } },
    8: { l: [['neide', 'Ontem as rosas abriram todas de uma vez. É o Bento mandando recado: cuidem do jardim um do outro.']], r: { it: { buque: 2 }, $: 150 } }
  }
};
function heartEvent(id) {
  const E = HEART_EV[id]; if (!E) return null;
  for (const lv of [2, 4, 6, 8]) { if (hearts(id) >= lv && !W.flags['hev_' + id + '_' + lv]) return { lv, e: E[lv] }; }
  return null;
}
function runHeartEvent(id, he, cb) {
  patch({ flags: { ['hev_' + id + '_' + he.lv]: ME } });
  const lines = he.e.l.map(([sp, txt]) => [sp || ME, txt]);
  say(lines, () => {
    const r = he.e.r || {};
    if (r.it) for (const [k, n] of Object.entries(r.it)) { invAdd(k, n); toast('Ganhou ' + n + 'x ' + IT[k].n); }
    if (r.seeds) for (const [k, n] of Object.entries(r.seeds)) { seedAdd(k, n); toast('Ganhou ' + n + ' sementes de ' + IT[k].n); }
    if (r.rec) patch({ flags: { ['rec_' + r.rec]: 1 } });
    if (r.$) earn(r.$); if (r.xp) addXp(r.xp);
    if (r.page) givePage(r.page);
    ev('hevent', { it: id }); if (cb) cb();
  });
}
function npcMenu(id, n, line) {
  const he = heartEvent(id);
  const opts = [
    ['Conversar', () => { if (he) runHeartEvent(id, he, done); else done(); }],
    ['Dar um presente', () => { done(); giftNpc(id); }],
    ['Tchau', () => done()]
  ];
  function done() { if (n) n.talking = false; }
  const k = 'talkfr_' + id + '_' + ME + '_' + gameClock().dayN;
  if (!W.flags[k]) { patch({ flags: { [k]: 1 } }); addFr(id, 15); }
  say([[id, line + (he ? '  (Parece que ' + NPCS[id].n + ' quer te contar algo.)' : ''), opts]]);
}
function giftNpc(id) {
  const k = 'giftfr_' + id + '_' + ME + '_' + gameClock().dayN;
  if (W.flags[k]) { toast(NPCS[id].n + ' já ganhou presente seu hoje. Volta amanhã!'); return; }
  const inv = Object.entries(W.inv[ME] || {}).filter(([it, q]) => q > 0 && IT[it]);
  if (!inv.length) { toast('Sua mochila está vazia.'); return; }
  const P = GIFT_PREF[id] || { love: [], like: [] };
  let h = `<p style="margin-top:0">${esc(NPCS[id].n)} ${heartStr(id)}</p><div class="grid">`;
  for (const [it, q] of inv) h += `<div class="it"><div class="top"><canvas data-ic="${it}"></canvas><div><b>${esc(IT[it].n)}</b><br><small>x${q}</small></div></div><button class="pri" data-gv="${it}">Dar</button></div>`;
  const b = openModal('Presente pra ' + NPCS[id].n, h + '</div>'); paintIcons(b);
  b.querySelectorAll('[data-gv]').forEach(x => x.onclick = () => {
    const it = x.dataset.gv; if (invN(it) < 1) return; invAdd(it, -1); patch({ flags: { [k]: 1 } }); closeModal();
    const love = P.love.includes(it), like = P.like.includes(it);
    addFr(id, love ? 60 : like ? 30 : 10); stat('npcgift');
    const msg = love ? pick(['EU AMO ISSO! Como você sabia?!', 'Isso é o meu preferido! Obrigada, obrigado, obrigade!', 'Ai, que presente perfeito!']) : like ? pick(['Que gentileza! Gostei muito.', 'Obrigado! Vou usar bem.']) : pick(['Ah... obrigado pela lembrança.', 'Hm, que diferente! Valeu.']);
    burst(player.x, player.y - 40, 'heart', love ? 12 : 4); say([[id, msg]]);
  });
}
function openFriends() {
  let h = '<p style="margin-top:0">Converse todo dia e dê presentes (um por dia, por pessoa) pra ganhar corações. Com 2, 4, 6 e 8 corações cada morador conta uma parte da história da Vila Aurora. A amizade é do casal: conta o que os dois fizerem.</p>';
  for (const id of FRIENDS) {
    const P = GIFT_PREF[id], seen = [2, 4, 6, 8].filter(l => W.flags['hev_' + id + '_' + l]).length;
    const known = (P.love.filter(it => W.flags['knowgift_' + id + '_' + it]));
    h += `<div class="ms"><h4>${esc(NPCS[id].n)} <span style="color:#e11d48;letter-spacing:1px">${heartStr(id)}</span></h4><small>Histórias vistas: ${seen}/4 · Adora: ${hearts(id) >= 3 ? P.love.map(k => esc(IT[k] ? IT[k].n : k)).join(', ') : 'descubra com 3 corações'}</small></div>`;
  }
  openModal('Amizades da vila', h);
}

// ---------- quadro de pedidos (renova todo dia) ----------
const REQ_POOL = [['alface', 1], ['tomate', 1], ['ovo', 1], ['leite', 2], ['girassol', 2], ['milho', 2], ['peixe', 2], ['lambari', 1], ['omelete', 1], ['salada', 2], ['pipoca', 2], ['queijo', 3], ['arroz', 3], ['trigo', 4], ['morango', 4], ['pacu', 3], ['rosa', 5], ['abobora', 6], ['paocq', 3], ['sushi', 4], ['uva', 8], ['torta', 5], ['pamonha', 4], ['moqueca', 6], ['melancia', 10]];
const REQ_TXT = { cida: 'pra uma fornada na vendinha', padre: 'pra quermesse de domingo', vale: 'pra uma receita nova', marcos: 'pro lanche depois da pelada', ze: 'pro cardápio do dia', hana: 'pro balcão do sushi', lucia: 'pras clientes do salão', tico: 'pra uma surpresa pra mãe', neide: 'pra enfeitar a floricultura' };
function requestsToday() {
  const d = gameClock().dayN, out = [];
  const pool = REQ_POOL.filter(([, l]) => l <= level() + 1);
  for (let i = 0; i < 3; i++) {
    const [it] = pool[Math.floor(hash(d, i, 31) * pool.length)];
    const who = FRIENDS[Math.floor(hash(d, i, 32) * FRIENDS.length)];
    const q = 1 + Math.floor(hash(d, i, 33) * (IT[it].p < 30 ? 5 : IT[it].p < 100 ? 3 : 2));
    out.push({ k: d + '_' + i, it, q, who, $: Math.round(IT[it].p * q * 1.7 + 25 + level() * 3), xp: 15 + level() * 2 });
  }
  return out;
}
function openBoard() {
  const R = requestsToday();
  let h = '<p style="margin-top:0">Pedidos dos moradores. Renovam todo dia (a cada 24 minutos reais). Entregar rende dinheiro, XP e amizade.</p><div class="grid">';
  for (const r of R) {
    const done = W.req[r.k];
    h += `<div class="it"><div class="top"><canvas data-ic="${r.it}"></canvas><div><b>${esc(NPCS[r.who].n)}</b><br><small>${r.q}x ${esc(IT[r.it].n)} ${esc(REQ_TXT[r.who])}</small></div></div><small>Recompensa: R$ ${r.$} · ${r.xp} XP · ♥ · Você tem ${invN(r.it)}</small>${done ? '<b style="color:#16a34a">Entregue por ' + esc(CH[done] ? CH[done].name : '') + '</b>' : `<button class="pri" data-rq="${r.k}" ${invN(r.it) >= r.q ? '' : 'disabled'}>Entregar</button>`}</div>`;
  }
  h += `</div><p style="opacity:.75">Pedidos entregues pelo casal: ${(W.st && W.st.req) || 0}</p>`;
  const b = openModal('Quadro de pedidos da Vila Aurora', h); paintIcons(b);
  b.querySelectorAll('[data-rq]').forEach(x => x.onclick = () => {
    const r = requestsToday().find(q => q.k === x.dataset.rq); if (!r || W.req[r.k] || invN(r.it) < r.q) return;
    invAdd(r.it, -r.q); patch({ req: { [r.k]: ME } }); earn(r.$); soldAdd(r.$); addXp(r.xp); addFr(r.who, 25); stat('req'); sfx('coin'); ev('request', { it: r.it });
    toast(NPCS[r.who].n + ' agradece! +R$ ' + r.$); openBoard();
  });
}
function drawBoard(g, x, y, t) {
  x = Math.round(x); y = Math.round(y); softShadow(g, x, y, 22, 4, .22);
  pxRect(g, x - 18, y - 40, 4, 40, '#3b2414'); pxRect(g, x + 14, y - 40, 4, 40, '#3b2414');
  pxRect(g, x - 22, y - 46, 44, 28, '#3b2414'); pxRect(g, x - 21, y - 45, 42, 26, '#a0703f'); pxRect(g, x - 21, y - 45, 42, 2, '#c08a52');
  pxRect(g, x - 24, y - 50, 48, 5, '#5a2416'); pxRect(g, x - 23, y - 50, 46, 2, '#b5453a');
  const done = W && requestsToday().filter(r => W.req[r.k]).length || 0;
  for (let i = 0; i < 3; i++) { const nx = x - 17 + i * 12; pxRect(g, nx, y - 41 + (i % 2) * 2, 10, 12, W && W.req[requestsToday()[i].k] ? '#bbf7d0' : '#fff6dc'); pxRect(g, nx + 4, y - 42 + (i % 2) * 2, 2, 2, '#e11d48'); for (let k = 0; k < 3; k++) pxRect(g, nx + 2, y - 37 + (i % 2) * 2 + k * 2, 6, 1, '#b59a6a'); }
  if (done < 3 && Math.sin(t * 3) > 0) pxRect(g, x - 1, y - 60, 2, 6, '#ffcc33');
}

// ---------- estatísticas e conquistas ----------
function stat(k, sub) { if (!W) return; const st = W.st || {}; if (sub) patch({ st: { [k]: { [sub]: ((st[k] || {})[sub] || 0) + 1 } } }); else patch({ st: { [k]: (st[k] || 0) + 1 } }); }
function statHook(on, d) {
  if (on === 'harvest') stat('harvest'); else if (on === 'fish' && d.it) stat('fish', d.it); else if (on === 'cook' && d.it) stat('cook', d.it);
  else if (on === 'sell') stat('sell'); else if (on === 'gift' && d.to) stat('gift'); else if (on === 'paint') stat('paint');
}
const FISH_ALL = ['peixe', 'lambari', 'pacu', 'dourado', 'traira', 'bagre', 'carpa', 'peixelua'];
const sumO = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const ACH = [
  { id: 'h1', t: 'Mão na terra', d: 'Colha 1 vez.', ok: () => (W.st.harvest || 0) >= 1, $: 20 },
  { id: 'h2', t: 'Horta farta', d: 'Colha 100 vezes.', ok: () => (W.st.harvest || 0) >= 100, $: 300 },
  { id: 'h3', t: 'Celeiro cheio', d: 'Colha 500 vezes.', ok: () => (W.st.harvest || 0) >= 500, $: 1200 },
  { id: 'f1', t: 'Primeiro peixe', d: 'Pesque 1 peixe.', ok: () => sumO(W.st.fish) >= 1, $: 20 },
  { id: 'f2', t: 'Pescador de domingo', d: 'Pesque 25 peixes.', ok: () => sumO(W.st.fish) >= 25, $: 250 },
  { id: 'f3', t: 'Mestre do lago', d: 'Pesque as 8 espécies do lago.', ok: () => FISH_ALL.every(f => (W.st.fish || {})[f]), $: 1000 },
  { id: 'c1', t: 'Cozinheiros', d: 'Cozinhe 10 pratos.', ok: () => sumO(W.st.cook) >= 10, $: 150 },
  { id: 'c2', t: 'Livro de receitas', d: 'Cozinhe todas as receitas pelo menos uma vez.', ok: () => Object.keys(RECIPES).every(r => (W.st.cook || {})[r]), $: 1500 },
  { id: 's1', t: 'Feirantes', d: 'Venda 200 itens.', ok: () => (W.st.sell || 0) >= 200, $: 400 },
  { id: 'r1', t: 'Ajudantes da vila', d: 'Entregue 10 pedidos.', ok: () => (W.st.req || 0) >= 10, $: 300 },
  { id: 'r2', t: 'Heróis da Vila Aurora', d: 'Entregue 50 pedidos.', ok: () => (W.st.req || 0) >= 50, $: 1500 },
  { id: 'a1', t: 'Rostos conhecidos', d: 'Tenha 2 corações com todos os 9 moradores.', ok: () => FRIENDS.every(f => hearts(f) >= 2), $: 300 },
  { id: 'a2', t: 'Coração da vila', d: 'Tenha 8 corações com 5 moradores.', ok: () => FRIENDS.filter(f => hearts(f) >= 8).length >= 5, $: 1200 },
  { id: 'a3', t: 'Melhores amigos', d: 'Chegue a 10 corações com alguém.', ok: () => FRIENDS.some(f => hearts(f) >= 10), $: 600 },
  { id: 'a4', t: 'Todas as histórias', d: 'Veja as 36 histórias de coração.', ok: () => FRIENDS.every(f => [2, 4, 6, 8].every(l => W.flags['hev_' + f + '_' + l])), $: 2500 },
  { id: 'p1', t: 'Leitores do sonho', d: 'Encontre 12 páginas do Diário.', ok: () => pagesN() >= 12, $: 300 },
  { id: 'p2', t: 'O Diário completo', d: 'Encontre as 24 páginas.', ok: () => pagesN() >= 24, $: 1500 },
  { id: 'g1', t: 'Correio do amor', d: 'Troquem 20 presentes entre vocês.', ok: () => (W.st.gift || 0) >= 20, $: 300 },
  { id: 't1', t: 'Mochileiros', d: 'Visitem 4 cidades.', ok: () => Object.keys(W.trips || {}).length >= 4, $: 300 },
  { id: 't2', t: 'Volta ao mundo', d: 'Visitem as 8 cidades.', ok: () => Object.keys(W.trips || {}).length >= 8, $: 1200 },
  { id: 'd1', t: 'Matilha', d: 'Tenham 4 cachorros.', ok: () => Object.keys(W.dogs || {}).length >= 4, $: 300 },
  { id: 'd2', t: 'Abrigo do amor', d: 'Tenham os 7 tipos de cachorro.', ok: () => new Set(Object.values(W.dogs || {}).map(d => d.breed)).size >= 7, $: 1500 },
  { id: 'q1', t: 'Galeria do casal', d: 'Pintem 5 quadros.', ok: () => PAINTINGS.length >= 5, $: 250 },
  { id: 'l1', t: 'Nível 10', d: 'Chegue ao nível 10 do casal.', ok: () => level() >= 10, $: 500 },
  { id: 'l2', t: 'Nível 20', d: 'Chegue ao nível 20 do casal.', ok: () => level() >= 20, $: 2000 },
  { id: 'm1', t: 'Patrimônio', d: 'Tenham R$ 5.000 guardados.', ok: () => money() >= 5000, $: 500 },
  { id: 'x1', t: 'Natal perfeito', d: 'Ceia de Natal e Missa do Galo no mesmo ano.', ok: () => W.done.n_ceia && W.done.n_missa, $: 400 },
  { id: 'x2', t: 'Deco completa', d: 'Comprem toda a decoração da Casa & Decor.', ok: () => DECOR.every(d => W.deco[d.id]), $: 2000 },
  { id: 'x3', t: 'O despertar', d: 'Terminem a história principal.', ok: () => !!W.after, $: 500 },
  { id: 'n1', t: 'Lenhadores', d: 'Cortem 30 árvores.', ok: () => (W.st.chop || 0) >= 30, $: 300 },
  { id: 'n2', t: 'Pomar cheio', d: 'Plantem as 6 covas do pomar.', ok: () => Object.values((W.nat || {}).po || {}).filter(p => p && p.k).length >= 6, $: 600 },
  { id: 'n3', t: 'Marceneiros', d: 'Construam tudo na bancada.', ok: () => CRAFT.every(c => crafted(c.id)), $: 1200 },
  { id: 'n4', t: 'Sítio sem mato', d: 'Cortem 100 matinhos.', ok: () => (W.st.weed || 0) >= 100, $: 400 },
  { id: 'x4', t: 'Sonhadores da Aurora', d: 'Vejam a aurora sobre o lago.', ok: () => !!W.flags.aurora, $: 3000 }
];
function openAchievements() {
  const got = ACH.filter(a => W.flags['ach_' + a.id]).length;
  let h = `<p style="margin-top:0">Conquistas do casal: <b>${got}/${ACH.length}</b>. Quando uma ficar pronta, resgate o prêmio aqui.</p><div class="grid">`;
  for (const a of ACH) {
    const claimed = W.flags['ach_' + a.id], ok = !claimed && a.ok();
    h += `<div class="it" style="${claimed ? 'background:#ecfdf5' : ''}"><b>${claimed ? '🏆 ' : ''}${esc(a.t)}</b><small>${esc(a.d)}</small><small>Prêmio: R$ ${a.$}</small>${claimed ? '<small style="color:#16a34a">Conquistada</small>' : `<button class="pri" data-ac="${a.id}" ${ok ? '' : 'disabled'}>${ok ? 'Resgatar' : 'Em andamento'}</button>`}</div>`;
  }
  const b = openModal('Conquistas', h + '</div>');
  b.querySelectorAll('[data-ac]').forEach(x => x.onclick = () => { const a = ACH.find(q => q.id === x.dataset.ac); if (!a || W.flags['ach_' + a.id] || !a.ok()) return; patch({ flags: { ['ach_' + a.id]: ME } }); earn(a.$); addXp(40); sfx('level'); celebrate(); toast('Conquista: ' + a.t + '! +R$ ' + a.$, 3500); openAchievements(); });
}
let achSeen = {};
function checkAchievements() { if (!W || !ME) return; for (const a of ACH) { if (W.flags['ach_' + a.id] || achSeen[a.id]) continue; try { if (a.ok()) { achSeen[a.id] = 1; toast('Conquista pronta pra resgatar: ' + a.t + ' (Menu → Conquistas)', 4200); } } catch (e) { } } }
// missões com checagem de estado (chk)
function checkChkMissions() {
  if (!W || !ME || csOn) return; if (partnerOnline() && ME === 'ana') return;
  for (const m of MISSIONS) { if (!m.chk || !missionVisible(m) || !missionMine(m)) continue; try { if (m.chk()) completeMission(m); } catch (e) { } }
}

// ---------- farol do lago ----------
function farolOn() { return W && (W.done.v_5 || W.after); }
function drawLighthouse(g, x, y, t) {
  x = Math.round(x); y = Math.round(y);
  // ilhota
  g.fillStyle = '#2f6f8f'; ell(g, x, y + 2, 34, 10); g.fill();
  g.fillStyle = '#d9c38f'; ell(g, x, y, 30, 8); g.fill(); g.fillStyle = '#5a9a3a'; ell(g, x - 4, y - 2, 22, 5); g.fill();
  spr(g, 'rockS', x - 22, y + 4, .5, 1, 1); spr(g, 'rockMed', x + 22, y + 5, .5, 1, .9);
  // torre listrada
  for (let i = 0; i < 6; i++) { const w = 14 - i, yy = y - 6 - i * 9; pxRect(g, x - w / 2 - 1, yy - 9, w + 2, 10, '#3b2414'); pxRect(g, x - w / 2, yy - 9, w, 9, i % 2 ? '#d94a3a' : '#f4efe6'); pxRect(g, x - w / 2, yy - 9, 2, 9, i % 2 ? '#ef6b5a' : '#ffffff'); }
  pxRect(g, x - 2, y - 14, 4, 8, '#3b2414');
  const top = y - 6 - 54; pxRect(g, x - 7, top - 4, 14, 4, '#3b2414'); pxRect(g, x - 5, top - 12, 10, 8, '#3b2414');
  const on = farolOn(), lit = on && (isNight() || (csOn && CS && CS.id === 'aurora'));
  pxRect(g, x - 4, top - 11, 8, 6, lit ? '#fff3b0' : '#9fc7d8'); pxRect(g, x - 6, top - 16, 12, 4, '#b5453a'); pxRect(g, x - 2, top - 19, 4, 3, '#b5453a');
  if (lit) {
    const a = t * 1.2, len = 220; g.globalCompositeOperation = 'lighter';
    for (const s of [1, -1]) { const gr = g.createLinearGradient(x, top - 8, x + Math.cos(a) * len * s, top - 8 + Math.sin(a) * 30 * s); gr.addColorStop(0, 'rgba(255,240,170,.45)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, top - 8); g.lineTo(x + Math.cos(a - .12) * len * s, top - 8 + Math.sin(a - .12) * 40 * s); g.lineTo(x + Math.cos(a + .12) * len * s, top - 8 + Math.sin(a + .12) * 40 * s); g.fill(); }
    g.fillStyle = 'rgba(255,240,170,.35)'; circ(g, x, top - 8, 9); g.fill(); g.globalCompositeOperation = 'source-over';
  }
}
function addLoreObjects() {
  const F = MAPS.farm, T_ = MAPS.town;
  addObj(F, { x: tc(37), y: tc(23) + 6, noBox: 1, draw: (g, t) => drawLighthouse(g, tc(37), tc(23) + 6, t) });
  F.lights.push([tc(37), tc(23) - 56]);
  addObj(T_, { x: tc(27), y: tc(15) + 4, box: [44, 8], label: 'Quadro de pedidos', act: () => openBoard(), r: 36, draw: (g, t) => drawBoard(g, tc(27), tc(15) + 4, t) });
  addPageObjects();
}
// aurora no céu do sítio (depois do capítulo final)
function drawAuroraSky(g, Wd, Ht, t, a) {
  g.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 3; b++) {
    const col = ['80,255,170', '120,180,255', '200,120,255'][b];
    for (let x = 0; x < Wd; x += 6) {
      const y0 = Ht * (.08 + b * .06) + Math.sin(x * .006 + t * .5 + b) * Ht * .05 + Math.sin(x * .017 - t * .8) * Ht * .02;
      const h = Ht * (.12 + .06 * Math.sin(x * .01 + t + b));
      const gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(.4, `rgba(${col},${.14 * a})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x, y0, 6, h);
    }
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- pesca: espécies por horário ----------
function rollFish(night, perfect) {
  const r = Math.random(), b = perfect ? .08 : 0;
  if (night && W.done.e_gato && (!W.done.e_peixe || r < .06)) return 'peixelua';
  const q = Math.random();
  if (night) {
    if (farolOn() && q < .1 + b) return 'carpa';
    return q < .4 ? 'traira' : q < .62 ? 'bagre' : q < .78 ? 'lambari' : 'peixe';
  }
  if (q < .1 + b) return 'dourado';
  return q < .34 ? 'pacu' : q < .42 ? 'bagre' : q < .7 ? 'lambari' : 'peixe';
}

// ---------- presente diário (sequência de dias reais) ----------
function todayStr(off = 0) { const d = new Date(Date.now() - off * 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
const STREAK_R = [
  { $: 40, it: { ovo: 2 } }, { $: 60, seeds: { tomate: 4 } }, { $: 80, it: { chocolate: 1 } }, { $: 100, seeds: { morango: 4 } },
  { $: 130, it: { petisco: 3 } }, { $: 160, seeds: { rosa: 3 } }, { $: 300, seeds: { melancia: 2 }, gift: 1 }
];
function streakNext() { const s = (W.streak || {})[ME]; if (!s) return 1; if (s.d === todayStr()) return 0; return s.d === todayStr(1) ? s.n + 1 : 1; }
function streakReward(n) { const r = Object.assign({}, STREAK_R[(n - 1) % 7]); r.$ = Math.round(r.$ * (1 + Math.floor((n - 1) / 7) * .25)); if (r.gift) r.it = { [ME === 'pietro' ? 'perfume' : 'camisaf1']: 1 }; return r; }
function rewardTxt(r) { const p = []; if (r.$) p.push('R$ ' + r.$); for (const [k, q] of Object.entries(r.it || {})) p.push(q + 'x ' + IT[k].n); for (const [k, q] of Object.entries(r.seeds || {})) p.push(q + ' sementes de ' + IT[k].n); return p.join(' + '); }
let streakAsked = false;
function checkStreak() {
  if (streakAsked || !W || !ME || !player || csOn || paused || miniOn) return;
  streakAsked = true; if (streakNext() > 0) setTimeout(() => { if (!csOn && !paused) openStreak(); else streakAsked = false; }, 1500);
}
function openStreak() {
  const n = streakNext(), cur = ((W.streak || {})[ME] || {}).n || 0, show = n || cur;
  let h = `<p style="margin-top:0">Entre todo dia pra manter a sequência. Cada dia vale um presente melhor, e o 7º dia traz um presente pra dar pra ${esc(CH[CH[ME].other].name)}. Depois do 7º, recomeça valendo mais.</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">`;
  const base = Math.floor((Math.max(1, show) - 1) / 7) * 7;
  for (let i = 1; i <= 7; i++) {
    const d = base + i, r = streakReward(d), got = n ? d < n : d <= cur, today = n && d === n;
    h += `<div class="it" style="${today ? 'outline:3px solid #f59e0b;' : ''}${got ? 'background:#ecfdf5;' : ''}"><b>Dia ${d}${got ? ' ✓' : ''}</b><small>${esc(rewardTxt(r))}</small></div>`;
  }
  h += '</div>';
  h += n ? `<p><b>Sequência: ${n} ${n === 1 ? 'dia' : 'dias seguidos'}!</b></p><div class="row"><button class="pri" id="stClaim">Pegar presente do dia ${n}</button></div>` : `<p><b>Presente de hoje já pego. Sequência: ${cur} ${cur === 1 ? 'dia' : 'dias'}.</b> Volta amanhã!</p>`;
  const b = openModal('🎁 Presente diário', h);
  if (n) $('stClaim').onclick = () => {
    if (streakNext() !== n) return closeModal();
    const r = streakReward(n), best = Math.max(n, ((W.streak || {})[ME] || {}).best || 0);
    patch({ streak: { [ME]: { d: todayStr(), n, best } } });
    if (r.$) earn(r.$); for (const [k, q] of Object.entries(r.it || {})) invAdd(k, q); for (const [k, q] of Object.entries(r.seeds || {})) seedAdd(k, q);
    addXp(10 + Math.min(n, 30)); sfx('level'); celebrate(); toast('Presente do dia ' + n + ': ' + rewardTxt(r), 4500); closeModal();
  };
}

// ---------- meta na tela ----------
let goalHtml = '';
function refreshGoal() {
  let el = $('goal');
  if (!el) { el = document.createElement('span'); el.id = 'goal'; el.style.cssText = 'font-size:13px;cursor:pointer;background:rgba(255,248,225,.92);color:#5a3a1a;border-radius:10px;padding:3px 8px;margin-top:3px;align-self:flex-start;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:auto'; el.onclick = e => { e.stopPropagation(); openMissions(); }; $('hudL').appendChild(el); }
  const act = activeMissions().filter(missionMine);
  const story = act.filter(m => m.ch > 0).sort((a, b) => (a.who === 'coop') - (b.who === 'coop') || a.ch - b.ch)[0] || act[0];
  const bits = [];
  if (story) { const p = W.prog[story.id] || 0; bits.push('🎯 ' + esc(story.t) + ((story.n || 1) > 1 ? ' (' + p + '/' + story.n + ')' : '')); }
  else { const nl = MISSIONS.filter(m => !W.done[m.id] && m.lvl > level() && (!m.after || W.after)).sort((a, b) => a.lvl - b.lvl)[0]; if (nl) bits.push('🎯 Próxima história no nível ' + nl.lvl); }
  let ready = 0; for (const a of ACH) { if (!W.flags['ach_' + a.id]) { try { if (a.ok()) ready++; } catch (e) { } } }
  if (ready) bits.push('🏆 ' + ready);
  if (streakNext() > 0) bits.push('🎁');
  const R = requestsToday().filter(r => !W.req[r.k]).length; if (R && level() >= 2) bits.push('📋 ' + R);
  const h = bits.join(' · '); if (h !== goalHtml) { goalHtml = h; el.innerHTML = h; el.style.display = h ? '' : 'none'; }
}

// ---------- subir de nível: prêmio e o que liberou ----------
function levelUpInfo(L) {
  const crops = Object.keys(CROPS).filter(k => CROPS[k].lvl === L), chs = [...new Set(MISSIONS.filter(m => m.lvl === L && !m.after && !W.done[m.id] && m.ch).map(m => CHAPTERS[m.ch]))];
  const pg = PAGES.filter(p => p.lvl === L).length, $ = 25 * L;
  earn($); for (const c of crops) seedAdd(c, 3);
  const parts = ['+R$ ' + $]; if (crops.length) parts.push('sementes novas: ' + crops.map(c => IT[c].n).join(', ') + ' (ganhou 3)'); if (chs.length) parts.push('história: ' + chs.join(', ')); if (pg) parts.push(pg + ' página(s) do Diário apareceram');
  setTimeout(() => toast('Nível ' + L + '! ' + parts.join(' · '), 6500), 1200);
}

// ---------- cutscene: a aurora ----------
CUTS.aurora = function () {
  const F = MAPS.farm, dx = tc(29), dy = tc(23) + 6, cx = tc(31), cy = tc(21);
  const P = actor(LOOKS.pietro, dx + 10, dy, { dir: 3, s: HEIGHT.pietro }), A = actor(LOOKS.ana, dx - 10, dy, { dir: 3, s: HEIGHT.ana });
  const V = [['padre', 24, 21], ['cida', 23, 22], ['neide', 22, 21], ['vale', 23, 20], ['marcos', 24, 19], ['tico', 25, 22], ['ze', 21, 22], ['hana', 22, 23], ['lucia', 21, 20]]
    .map(([id, x, y], i) => actor(npcLook(id), tc(x) + (i % 2) * 6, tc(y) + 8, { dir: 2, s: id === 'tico' ? .72 : .95, ph: i }));
  const dogs = Object.values(W.dogs || {}).slice(0, 3).map((d, i) => actor(null, tc(26) + i * 18, tc(24) + 14, { dog: d.breed, dir: 2, sit: true }));
  const sc = mapScene(F, [P, A, ...V, ...dogs], { bg: '#0b1433', fxTop: true, auroraA: 0,
    opt: { extra: [{ y: tc(23) + 2, f: () => { } }] },
    screen(g, Wd, Ht, t) {
      nightOverlay(g, Wd, Ht, .62, [[dx, dy - 20, 80, .7, 1], [tc(37), tc(23) - 56, 120, .9, 1], ...F.lights.map(([x, y]) => [x, y, 70, .9, 1])]);
      if (this.auroraA > .01) drawAuroraSky(g, Wd, Ht, t, this.auroraA);
    } });
  sc.opt.extra[0].f = () => { const g = $('cs3').getContext('2d'); drawCat(g, tc(30) + 8, tc(23) + 2, CS ? CS.t : 0); };
  const AU = (k) => (st, dt) => { sc.auroraA = lerp(sc.auroraA, k, .02); };
  return [
    { enter: () => { useScene(sc); camSet(tc(25), tc(20), 1.3); CS.fade = 1; CS.fadeTo = 0; }, big: 'Naquela noite, a vila inteira foi até o lago.', auto: 4, upd: () => camTo(cx, cy, 1.5, .01) },
    { sp: 'narr', txt: 'Ninguém combinou nada. Todo mundo só sabia que tinha que estar ali.', upd: () => camTo(cx - 40, cy + 10, 1.7, .02) },
    { sp: 'gato', txt: 'Esta é a noite que eu espero desde que o primeiro casal sonhou esta vila.', upd: () => camTo(tc(29), tc(22), 2.1, .03) },
    { sp: 'gato', txt: 'Os Sonhadores não são um povo antigo. São vocês. Toda vez que alguém se escolhe de novo, a Vila Aurora ganha mais uma luz.', upd: () => camTo(tc(29), tc(22), 2.1, .03) },
    { sp: 'narr', txt: 'E o céu acendeu.', enter: () => { CS.flash = .5; }, minT: 1.5, upd: (st, dt) => { AU(1)(st, dt); camTo(cx, cy - 30, 1.3, .02); } },
    { sp: 'ana', txt: 'Neco... tá vendo as cores? Parece que o céu tá dançando.', upd: (st, dt) => { AU(1)(st, dt); camTo(dx, dy - 40, 1.9, .03); } },
    { sp: 'pietro', txt: 'Tô vendo, Piquituxa. Igualzinho a gente imaginava nas ligações de madrugada.', upd: (st, dt) => { AU(1)(st, dt); } },
    { sp: 'tico', txt: 'EU DISSE! Se vocês continuassem sonhando juntos, a vila nunca ia apagar!', upd: (st, dt) => { AU(1)(st, dt); camTo(tc(24), tc(21), 1.8, .03); } },
    { sp: 'padre', txt: 'Quem se escolhe todo dia nunca acorda sozinho.', upd: (st, dt) => { AU(1)(st, dt); } },
    { sp: 'gato', txt: 'A última página do Diário é de vocês. Guardem bem. E voltem sempre: a gente vai estar aqui.', enter: () => heartsAt(dx, dy - 50, 16), upd: (st, dt) => { AU(1)(st, dt); camTo(dx, dy - 30, 1.8, .03); } },
    { big: 'Os Sonhadores da Aurora', auto: 5, minT: 2, enter: () => { heartsAt(dx, dy - 50, 24); }, upd: (st, dt) => { AU(1)(st, dt); csFireworks(dt, cx, cy); camTo(cx, cy - 20, 1.2, .01); } }
  ];
};
function __w() { return W; }
function __set(path, v) { patch(path); return W; }
