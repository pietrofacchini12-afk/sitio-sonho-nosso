// ===================== MISSÕES A DOIS: um convida, o outro confirma, e a história começa com cutscene =====================
// W.arc[id] = { by, ok: { pietro: t, ana: t }, on: t, no: { ana: t } }
const ARCS = [];
function arcOn(id) { return !!(W && W.arc && W.arc[id] && W.arc[id].on); }
function arcInvite(id) { return W && W.arc && W.arc[id]; }
function ARC(o) {
  ARCS.push(o); Object.assign(CHAPTERS, { [o.ch]: CHAPTERS[o.ch] || o.chN });
  o.steps.forEach((s, i) => MISSIONS.push(Object.assign({ id: o.id + '_' + (i + 1), ch: o.ch, arc: o.id, lvl: o.lvl, xp: 80, $: 60, cond: () => arcOn(o.id) }, i ? { pre: o.id + '_' + i } : {}, s)));
  const last = MISSIONS[MISSIONS.length - 1]; last.cut = 'duo_' + o.id + '_fim'; last.xp = (last.xp || 0) + 150; last.$ = (last.$ || 0) + 150;
  CUTS['duo_' + o.id] = () => duoScene(o, o.intro, '💞 ' + o.t);
  CUTS['duo_' + o.id + '_fim'] = () => duoScene(o, o.outro, o.outroBig || 'Fim de "' + o.t + '"');
}
function arcAvailable(o) { return level() >= o.lvl && (!o.pre || W.done[o.pre]) && (!o.after || W.after) && !arcOn(o.id); }
function arcDone(o) { return !!W.done[o.id + '_' + o.steps.length]; }

// cena genérica: os dois (e quem mais estiver na história) num lugar do mapa, conversando
function duoScene(o, lines, big) {
  const M = MAPS[o.map || 'farm']; let [x, y] = o.at || [tc(22), tc(12)];
  if (o.spot) { const p = (typeof townSpot === 'function' && o.map === 'town') ? townSpot(o.spot) : null; if (p) { x = p[0]; y = p[1] + 40; } }
  const { P, A } = coupleActors(x, y, { dir: 0 }); const actors = [P, A];
  (o.npcs || []).forEach((id, i) => { if (NPCS[id]) actors.push(actor(Object.assign({}, DEFLOOK.pietro, NPCS[id].look), x + (i % 2 ? -56 : 56), y - 34 - Math.floor(i / 2) * 20, { dir: 0, s: NPCS[id].s || 1 })); });
  const sc = mapScene(M, actors, { bg: M.indoor ? '#1b1020' : '#2f6a3a' });
  const shots = [{ enter: () => { useScene(sc); camSet(x, y - 30, 1.5); CS.fade = 1; CS.fadeTo = 0; }, big, auto: 2.6, minT: 1, upd: () => camTo(x, y - 30, 2.2, .02) }];
  lines.forEach(([sp, txt], i) => shots.push({ sp, txt, minT: .5, enter: () => { P.dir = sp === 'ana' ? 2 : 0; A.dir = sp === 'pietro' ? 1 : 0; P.face = A.face = ''; if (/!|kkk|haha/i.test(txt)) (sp === 'ana' ? A : P).face = 'happy'; }, upd: () => camTo(x + (sp === 'pietro' ? 14 : sp === 'ana' ? -14 : 0), y - 34, 2.6 + (i % 3) * .15, .03) }));
  return shots;
}

// ---------- convite e confirmação ----------
function arcStart(id) {
  const o = ARCS.find(a => a.id === id); if (!o || !arcAvailable(o)) return;
  const other = CH[ME].other, inv = arcInvite(id);
  if (inv && inv.ok && inv.ok[other] && !inv.on) { arcAccept(id); return; }
  patch({ arc: { [id]: { by: ME, ok: { [ME]: now() }, no: { [other]: 0 }, t: now() } } });
  closeModal(); sfx('gift');
  toast(partnerOnline() ? '💌 Convite enviado! Esperando ' + CH[other].name + ' confirmar.' : '💌 Convite enviado! Quando ' + CH[other].name + ' entrar no jogo, aparece pra ela confirmar.'.replace('pra ela', other === 'ana' ? 'pra ela' : 'pra ele'), 5000);
}
function arcAccept(id) { patch({ arc: { [id]: { ok: { [ME]: now() }, on: now() } } }); closeModal(); }
function arcDecline(id) { patch({ arc: { [id]: { no: { [ME]: now() } } } }); closeModal(); toast('Tudo bem! Dá pra aceitar depois em 📜 Missões.'); }
let arcAskT = 0;
function arcTick() {
  if (!W || !W.arc || !player || csOn || dlgOpen() || $('modal').style.display === 'flex' || (typeof TUT !== 'undefined' && TUT) || KICKED) return;
  for (const o of ARCS) {
    const v = W.arc[o.id]; if (!v) continue;
    // começou: cada um vê a cutscene de abertura uma vez
    if (v.on && !gotMine('arc:' + o.id)) { setGot('arc:' + o.id); playCutscene('duo_' + o.id); return; }
    // convite do outro esperando minha resposta
    if (!v.on && v.ok && !v.ok[ME] && !(v.no && v.no[ME] > (v.t || 0)) && performance.now() - arcAskT > 4000) {
      arcAskT = performance.now(); const by = CH[v.by] ? CH[v.by].name : 'Seu amor';
      const b = openModal('💞 Convite pra missão a dois', `<p style="font-size:18px;margin-top:0"><b>${esc(by)}</b> quer começar com você:</p><p style="font-size:20px"><b>${esc(o.t)}</b></p><p>${esc(o.d)}</p><p style="opacity:.75">Começa com uma cutscene pros dois e tem ${o.steps.length} etapas, umas suas, umas de ${esc(by)} e o final juntos.</p><div class="row"><button class="pri" id="arcYes">💞 Bora!</button><button id="arcNo">Agora não</button></div>`);
      $('arcYes').onclick = () => arcAccept(o.id); $('arcNo').onclick = () => arcDecline(o.id); return;
    }
  }
}
setInterval(() => { try { arcTick(); } catch (e) { } }, 1500);
function arcListHtml() {
  let h = '';
  for (const o of ARCS) {
    if (arcDone(o) || arcOn(o.id) || level() < o.lvl - 2) continue;
    const v = arcInvite(o.id), other = CH[ME].other, ok = arcAvailable(o);
    const waiting = v && v.ok && v.ok[ME] && !v.ok[other], invited = v && v.ok && v.ok[other] && !v.ok[ME];
    const lockTxt = level() < o.lvl ? 'Libera no nível ' + o.lvl : (o.pre && !W.done[o.pre]) ? 'Libera depois de "' + (MISSIONS.find(m => m.id === o.pre) || {}).t + '"' : o.after && !W.after ? 'Libera depois do final' : '';
    h += `<div class="ms" style="border:2px solid #ff9ecf"><h4>💞 ${esc(o.t)}</h4><div><span class="tag c">Missão a dois</span><span class="tag s">${o.steps.length} etapas</span></div><div style="margin-top:4px">${esc(o.d)}</div>`;
    if (!ok) h += `<small>🔒 ${esc(lockTxt)}</small>`;
    else if (waiting) h += `<small>💌 Convite enviado. Esperando ${esc(CH[other].name)} confirmar.</small>`;
    else h += `<button class="pri" data-arc="${o.id}" style="margin-top:6px">${invited ? '💞 Aceitar o convite de ' + esc(CH[other].name) : '💌 Convidar ' + esc(CH[other].name) + ' pra começar'}</button>`;
    h += '</div>';
  }
  return h ? '<h3 style="margin:12px 0 6px">💞 Missões a dois (um convida, o outro confirma)</h3>' + h : '';
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-arc]'); if (b) arcStart(b.dataset.arc); });

// ---------- as histórias ----------
ARC({ id: 'du_padr', ch: 3, lvl: 5, pre: 's_pi5', t: 'Padrinhos de primeira viagem', map: 'farm', npcs: ['marcos', 'vale'],
  d: 'O Marcos quer pedir a Valentina em namoro e não faz ideia de como. Adivinha quem ele chamou pra ajudar.',
  intro: [['marcos', 'Pietro, Ana Julia... posso falar uma coisa? É sério.'], ['vale', '(Marcos, você disse que ia falar sozinho!)'], ['marcos', 'Eu quero pedir a Valentina em namoro. Direito. Do jeito de vocês.'], ['ana', 'Ai, que lindo! E por que vocês dois vieram juntos?'], ['vale', 'Porque ele não sabe guardar segredo. Eu já sei. Mas quero um pedido bonito mesmo assim.'], ['pietro', 'Ou seja: a gente vai organizar um pedido surpresa... que não é surpresa.'], ['ana', 'O melhor tipo. Ninguém passa vergonha. Bora!']],
  steps: [
    { who: 'pietro', t: 'Conselho de homem pra homem', d: 'Converse com o Marcos na vila. Ele precisa de coragem (e de um roteiro).', on: 'talk', it: 'marcos', n: 1,
      end: [['marcos', 'E se ela disser não?'], ['pietro', 'Marcos. Ela VEIO JUNTO pedir ajuda pro próprio pedido.'], ['marcos', '...verdade. Tô mais calmo. Mentira, não tô.']] },
    { who: 'ana', t: 'Papo de amiga', d: 'Converse com a Valentina na praça e descubra a flor preferida dela.', on: 'talk', it: 'vale', n: 1,
      end: [['vale', 'Girassol. Sempre girassol. Ele olha pro sol, e eu acho isso lindo.'], ['ana', 'Anotado. E o Marcos?'], ['vale', 'O Marcos olha pra mim do mesmo jeito. Mas não conta pra ele que eu falei isso.']] },
    { who: 'any', t: 'Girassóis do sítio', d: 'Tenha 5 girassóis na mochila (planta na horta: semente na floricultura).', on: '', n: 1, chk: () => invN('girassol') >= 5, fx: () => invAdd('girassol', -5),
      end: [['narr', 'Cinco girassóis amarrados com fita. O Paçoca tentou comer a fita.']] },
    { who: 'any', t: 'O cenário perfeito', d: 'Cozinhe 2 brigadeiros pro piquenique do pedido.', on: 'cook', it: 'brigadeiro', n: 2,
      end: [['ana', 'Dois brigadeiros. Um pra ele, um pra ela.'], ['pietro', 'E nenhum pra mim?'], ['ana', 'Você comeu três enquanto cozinhava, Neco.']] },
    { who: 'coop', near: 1, t: 'O pedido no píer', d: 'Os dois juntos no píer do lago entre 17h e 20h, pra ajudar no pedido.', on: 'dock', hours: [17, 20], n: 1,
      end: [['marcos', 'Valentina... quer namorar comigo?'], ['vale', 'SIM! Óbvio! Eu sabia desde terça!'], ['pietro', '(sussurrando) Funcionou.'], ['ana', '(sussurrando) Claro que funcionou. Fui eu que planejei.']] }
  ],
  outro: [['vale', 'Vocês dois vão ser nossos padrinhos. Não é pedido, é aviso.'], ['marcos', 'É, é aviso. Mas com carinho.'], ['ana', 'Neco... lembra do nosso pedido?'], ['pietro', 'Lembro. Eu esqueci metade do discurso.'], ['ana', 'E eu disse sim antes de você terminar. Melhor pedido do mundo.']], outroBig: 'Padrinhos!' });

ARC({ id: 'du_casinha', ch: 7, lvl: 7, pre: 't_3', t: 'Uma casinha nova pro Paçoca', map: 'farm', at: [tc(15) + 8, tc(11) + 10],
  d: 'Depois da tempestade, o Paçoca merece uma casinha à prova de trovão. Projeto do engenheiro, decoração da advogada.',
  intro: [['ana', 'Neco, olha a casinha dele. Molhou tudo na tempestade.'], ['pietro', 'Tá decidido. Vou projetar a casinha mais segura do Brasil. Para-raios, isolamento, vista pro lago.'], ['ana', 'É uma casinha de cachorro, amor.'], ['pietro', 'É um PROJETO, amor.'], ['ana', 'Tá. Mas a decoração é minha. E vai ter almofada.'], ['narr', 'O Paçoca, deitado no meio dos dois, abanou o rabo como quem aprova o orçamento.']],
  steps: [
    { who: 'pietro', t: 'Madeira de lei', d: 'Corte árvores e junte 12 madeiras na mochila.', on: '', n: 1, chk: () => invN('madeira') >= 12, fx: () => invAdd('madeira', -12),
      end: [['pietro', 'Doze madeiras. Calculei com 20% de margem. Sobra pra uma prateleira.']] },
    { who: 'ana', t: 'Almofada e cobertor', d: 'Vá até o Pet Shop Patinhas na vila (ou na Lúcia do salão, que entende de tudo) e converse com a Lúcia sobre a decoração.', on: 'talk', it: 'lucia', n: 1,
      end: [['lucia', 'Almofada xadrez, cobertorzinho e uma plaquinha com o nome. Confia.'], ['ana', 'E um laço?'], ['lucia', 'Ana Julia, o Paçoca é um cavalheiro. Gravata borboleta.']] },
    { who: 'any', t: 'Prova de conforto', d: 'Faça carinho nos cachorros 3 vezes pra testar se eles aprovam o projeto.', on: 'pet', n: 3,
      end: [['narr', 'Aprovado por unanimidade. O segundo au-au quis se mudar também.']] },
    { who: 'coop', near: 1, t: 'Inauguração', d: 'Os dois juntos fazendo carinho no Paçoca pra inaugurar a casinha.', on: 'pet', n: 1,
      end: [['pietro', 'Declaro inaugurada a Mansão Paçoca.'], ['ana', 'Com almofada xadrez e gravata borboleta.'], ['narr', 'O Paçoca entrou, deu três voltinhas, deitou... e na primeira noite foi dormir na cama dos dois mesmo assim.']] }
  ],
  outro: [['ana', 'A gente fez uma casa inteira pra ele, e ele dorme no nosso pé.'], ['pietro', 'Engenharia é isso: o projeto perfeito que o cliente ignora.'], ['ana', 'Mas ele tá feliz. E eu também.']], outroBig: 'Mansão Paçoca' });

ARC({ id: 'du_detet', ch: 8, lvl: 9, pre: 'e_gato', t: 'Detetives do sonho', map: 'house', at: [tc(8), tc(13)],
  d: 'Um gato que fala, um relógio que anda pra trás... A advogada e o engenheiro vão investigar. Cada um do seu jeito.',
  intro: [['ana', 'Neco. Senta. Vamos analisar as provas.'], ['pietro', 'Prova 1: gato falante. Prova 2: o tempo voa. Prova 3: neve em dezembro no Brasil.'], ['ana', 'Eu vou fazer do meu jeito: pesquisa, testemunhas e interrogatório.'], ['pietro', 'E eu do meu: medir, testar e anotar tudo numa planilha.'], ['ana', 'Planilha de sonho, amor?'], ['pietro', 'Toda investigação séria tem planilha.']],
  steps: [
    { who: 'ana', t: 'Pesquisa na estante', d: 'Leia um livro na estante da sala procurando qualquer coisa sobre sonhos.', on: 'read', n: 1,
      end: [['ana', 'Aqui diz: "sonho compartilhado é quando duas pessoas que se amam muito sonham o mesmo lugar". Neco... achei.']] },
    { who: 'pietro', t: 'Testemunha: o Padre', d: 'Converse com o Padre Antônio na igreja. Ele sabe mais do que conta.', on: 'talk', it: 'padre', n: 1,
      end: [['padre', 'Meu filho, tem coisa que não se explica. Se vive.'], ['pietro', 'Isso é um sim ou um não, Padre?'], ['padre', 'É um "reza e olha o lago à noite".']] },
    { who: 'any', t: 'Observação noturna', d: 'Pesque 2 vezes à noite (depois das 20h), observando o lago como o Padre disse.', on: 'fish', hours: [20, 24], n: 2,
      end: [['narr', 'Debaixo d\'água, por um segundo, o reflexo das estrelas formou um desenho: dois celulares acesos.']] },
    { who: 'coop', near: 1, t: 'Reunião de investigação', d: 'Os dois juntos no píer à noite pra juntar as pistas.', on: 'dock', hours: [19, 24], n: 1,
      end: [['ana', 'Conclusão da advogada: tem algo maior acontecendo.'], ['pietro', 'Conclusão do engenheiro: a planilha deu erro.'], ['ana', 'E o que a gente faz?'], ['pietro', 'O que a gente sempre faz. Junto.']] }
  ],
  outro: [['narr', 'O gato observava de cima da cerca, satisfeito.'], ['gato', 'Miau. (Tradução: finalmente vocês estão prestando atenção.)']], outroBig: 'Caso aberto' });

ARC({ id: 'du_festa', ch: 11, lvl: 10, pre: 'v_5', t: 'A festa da Vila Aurora', map: 'town', spot: /^Fonte da praça/, npcs: ['cida', 'ze', 'neide'],
  d: 'A vila quer fazer uma festa em homenagem aos Sonhadores antigos. E quem foi escolhido pra organizar? Os novos.',
  intro: [['cida', 'Meus filhos, a vila decidiu: vai ter festa! A primeira desde o tempo do Bento.'], ['neide', 'E eu quero que vocês organizem. O Bento ia querer assim.'], ['ze', 'Eu cuido do lanche. Mas preciso de muita coisa do sítio.'], ['pietro', 'Organizar uma festa pra vila inteira... Piquituxa, você aceita?'], ['ana', 'Eu organizei nosso casamento em seis meses. Uma festa da vila eu faço dormindo.'], ['narr', 'O que, considerando tudo, era literalmente verdade.']],
  steps: [
    { who: 'pietro', t: 'Barraca do Zé', d: 'Converse com o Seu Zé na lanchonete pra combinar o cardápio.', on: 'talk', it: 'ze', n: 1,
      end: [['ze', 'X-Sítio, pastel e caldo de cana. E preciso de 8 milhos pra pamonha.'], ['pietro', 'Fechado. E eu posso provar tudo antes?'], ['ze', 'Pode. É o imposto do organizador.']] },
    { who: 'ana', t: 'Flores pra praça', d: 'Converse com a Dona Neide sobre a decoração da praça.', on: 'talk', it: 'neide', n: 1,
      end: [['neide', 'Rosas nas mesas, como o Bento fazia. Ele plantava uma rosa pra mim em cada noite sonhada.'], ['ana', 'Então vai ter rosa em todas.']] },
    { who: 'any', t: 'Colheita da festa', d: 'Tenha 8 milhos e 4 rosas na mochila.', on: '', n: 1, chk: () => invN('milho') >= 8 && invN('rosa') >= 4, fx: () => { invAdd('milho', -8); invAdd('rosa', -4); },
      end: [['narr', 'Uma carroça cheia saiu do sítio rumo à vila. O Paçoca foi junto, de fiscal.']] },
    { who: 'any', t: 'Comida caseira', d: 'Cozinhe 3 pamonhas pra festa.', on: 'cook', it: 'pamonha', n: 3 },
    { who: 'coop', near: 1, t: 'A festa', d: 'Os dois juntos na igreja da vila pra abrir a festa com uma oração.', on: 'church', n: 1,
      end: [['padre', 'Que essa vila, sonhada por tantos casais, continue de portas abertas.'], ['cida', 'E de barriga cheia!'], ['narr', 'Naquela noite, a praça brilhou com lanternas. E, pela primeira vez em muito tempo, o farol acendeu sozinho, sem ninguém pedir.']] }
  ],
  outro: [['neide', 'O Bento dizia que a vila só existe enquanto alguém dança na praça.'], ['ana', 'Neco. Dança comigo?'], ['pietro', 'Eu piso no seu pé.'], ['ana', 'Eu sei. Pisa devagar.']], outroBig: 'Festa na Vila Aurora' });

ARC({ id: 'du_farol', ch: 12, lvl: 11, pre: 'fa_5', t: 'Uma noite no farol', map: 'farm', at: [tc(30), tc(23)],
  d: 'O guardião contou que o farol acende quando alguém se lembra do outro. Os dois querem ver isso de perto, numa noite só deles.',
  intro: [['pietro', 'Piquituxa, e se a gente fosse até o farol hoje à noite?'], ['ana', 'De barco? Você sabe remar?'], ['pietro', 'Engenheiro. Remo é uma alavanca. Eu entendo de alavanca.'], ['ana', 'Isso não respondeu minha pergunta.'], ['pietro', '...a gente leva colete.']],
  steps: [
    { who: 'pietro', t: 'Jantar no barco', d: 'Cozinhe um peixe assado pro jantar (pacu + milho).', on: 'cook', it: 'peixeassado', n: 1 },
    { who: 'ana', t: 'Uma carta pra levar', d: 'Escreva um bilhete pro Pietro na caixa de correio. Vai junto no barco.', on: 'gift', n: 1,
      end: [['ana', '(Ele vai ler lá no farol. E se rir, eu jogo ele no lago.)']] },
    { who: 'any', t: 'A carpa aparece', d: 'Pesque 3 vezes à noite. Dizem que a carpa dourada aparece quando alguém está pensando em você.', on: 'fish', hours: [19, 24], n: 3 },
    { who: 'coop', near: 1, t: 'A luz que a gente acende', d: 'Os dois juntos no píer, à noite, olhando o farol.', on: 'farol', n: 1,
      end: [['narr', 'O farol piscou uma vez. Depois duas. Depois ficou aceso, forte, refletindo no lago inteiro.'], ['ana', 'Neco... ele acendeu porque você pensou em mim?'], ['pietro', 'Acendeu porque eu não paro de pensar em você. Desde 2025. Faz as contas.'], ['ana', 'Isso foi muito brega.'], ['pietro', 'Mas acendeu.']] }
  ],
  outro: [['ana', 'Eu li a carta que você escreveu de volta.'], ['pietro', 'Tinha 16 páginas?'], ['ana', 'Tinha três. Mas a terceira só dizia "e de novo". Achei perfeita.']], outroBig: 'Uma noite no farol' });

ARC({ id: 'du_jardim', ch: 13, lvl: 8, after: 1, t: 'O jardim do Bento', map: 'town', spot: /^Floricultura/, npcs: ['neide'],
  d: 'Cinco anos depois, a Dona Neide pede uma última ajuda: replantar o jardim que o Bento começou, rosa por rosa.',
  intro: [['neide', 'Meus queridos, eu tô ficando velhinha. E o jardim do Bento tá ficando sem rosa.'], ['ana', 'A gente replanta. Tudo.'], ['neide', 'Ele plantava uma rosa pra cada noite sonhada. Eu queria que vocês plantassem as de vocês.'], ['pietro', 'Quantas noites a gente já sonhou junto, Piquituxa?'], ['ana', 'Todas, Neco. Todas.']],
  steps: [
    { who: 'any', t: 'Rosas de vocês', d: 'Colha 10 rosas na horta.', on: 'harvest', it: 'rosa', n: 10 },
    { who: 'pietro', t: 'Regador novo', d: 'Converse com o Seu Jorge, que vai consertar o regador velho do Bento.', on: 'talk', it: 'jorge', n: 1,
      end: [['narr', 'O regador ficou novo. O Seu Jorge não quis cobrar: "isso aqui é pelo Bento."']] },
    { who: 'ana', t: 'Uma rosa pra Neide', d: 'Dê um presente pro Pietro (ele entrega pra Neide em nome dos dois).', on: 'gift', n: 1 },
    { who: 'coop', near: 1, t: 'O jardim replantado', d: 'Os dois juntos na igreja, pra agradecer por tudo.', on: 'church', n: 1,
      end: [['neide', 'Agora o jardim é de vocês. E de quem vier depois.'], ['ana', 'A gente cuida, Dona Neide. Prometo.'], ['neide', 'Eu sei. Eu vi vocês cuidando um do outro. É a mesma coisa.']] }
  ],
  outro: [['narr', 'No fim da tarde, a vila inteira passou pelo jardim. Cada rosa tinha uma plaquinha pequena, escrita à mão: "uma noite nossa".']], outroBig: 'O jardim do Bento' });

// ---------- metas de vendas: pra história andar, o sítio tem que produzir e vender ----------
function soldAdd(v) { if (!W || !v) return; patch({ sold: (W.sold || 0) + v }); }
function soldN() { return (W && W.sold) || 0; }
function soldInit() { if (!W || W.flags.soldInit) return; const e = ((W.eco.pietro || {}).earn || 0) + ((W.eco.ana || {}).earn || 0); patch({ sold: Math.round(e * .6), flags: { soldInit: 1 } }); }
const SALES_GOALS = [
  [3, 300, 's_pi1', 'Sítio de respeito', 'A vila só leva a sério quem produz! Vendam R$ 300 em produtos (caixa de vendas, barraquinha, pedidos e moradores).'],
  [4, 700, 'n_arvore', 'Caixinha do Natal', 'Natal com presente pra todo mundo custa caro. Juntem: R$ 700 em vendas no total.'],
  [5, 1100, 'b_ana1', 'Cofrinho da surpresa', 'O Pietro precisa de dinheiro pra festa surpresa. Total de vendas do sítio: R$ 1.100.'],
  [6, 1600, 'b_pi1', 'Camisa de F1 é cara', 'Presente de piloto não é barato. Total de vendas: R$ 1.600.'],
  [7, 2300, 't_1', 'Reserva pra chuva', 'Todo sítio precisa de uma reserva pra emergência. Total de vendas: R$ 2.300.'],
  [8, 3200, 'e_gato', 'Sítio próspero', 'O sítio tá crescendo. Total de vendas: R$ 3.200.'],
  [11, 4300, 'v_1', 'Fama na vila', 'A vila inteira compra de vocês. Total de vendas: R$ 4.300.'],
  [12, 5500, 'fa_1', 'O maior sítio da região', 'Total de vendas: R$ 5.500.'],
  [9, 7000, 'f_fim', 'Tudo que construímos', 'Antes do grande final: o sítio dos sonhos, de verdade. Total de vendas: R$ 7.000.']
];
for (const [ch, goal, first, t, d] of SALES_GOALS) {
  const id = 'meta_' + ch, F = MISSIONS.find(m => m.id === first);
  const M = { id, ch, who: 'any', t: '💰 ' + t, on: '', n: 1, lvl: F ? F.lvl || 1 : 1, xp: 40, $: 0, chk: () => soldN() >= goal, goal,
    end: [['narr', 'Meta batida: R$ ' + goal.toLocaleString('pt-BR') + ' vendidos! O próximo passo da história liberou.']] };
  Object.defineProperty(M, 'd', { get: () => d + ' Agora: R$ ' + Math.min(goal, soldN()).toLocaleString('pt-BR') + ' de R$ ' + goal.toLocaleString('pt-BR') + '.' });
  if (F && F.after) M.after = 1;
  MISSIONS.push(M);
  if (F) F.pres = (F.pres || []).concat(id);
}
