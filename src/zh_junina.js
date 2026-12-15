// ===================== v14.5: Arraial da Vila Aurora (festa junina toda noite na praça) =====================
Object.assign(IT, {
  canjica: { n: 'Canjica', ic: 'plate', c: '#fff3c4', p: 70, food: 1, gift: 1 },
  pedemoleque: { n: 'Pé de moleque', ic: 'cake', c: '#a1887f', p: 30, food: 1, gift: 1 },
  milhocozido: { n: 'Milho cozido', ic: 'corn', c: '#f5c542', p: 28, food: 1, gift: 1 },
  bolomilho: { n: 'Bolo de milho', ic: 'cake', c: '#ffd54f', p: 120, food: 1, gift: 1 }
});
Object.assign(RECIPES, {
  canjica: { need: { milho: 2, leite: 1 }, t: 90, xp: 9 },
  bolomilho: { need: { milho: 2, ovo: 2, leite: 1 }, t: 150, xp: 14 }
});
try { GIFT_PREF.neide.love.push('bolomilho'); GIFT_PREF.tico.love.push('pedemoleque'); GIFT_PREF.arlindo && GIFT_PREF.arlindo.love.push('canjica'); } catch (e) { }

function arraialOn() { return gameClock().hour >= 17; }
function festaGrande() { const m = gameClock().m; return m === 5 || m === 6; }
function arraialClosed() { toast('O arraial abre toda noite, depois das 17h. Em junho e julho é festa grande, com prêmio dobrado!'); }

// ---------- pescaria ----------
function pescariaAct() {
  if (!arraialOn()) return arraialClosed();
  const pr = ['pipoca', 'pamonha', 'pedemoleque', 'milhocozido', 'canjica', 'girassol', 'concha'].filter(k => IT[k]);
  const b = openModal('🎣 Pescaria do arraial', `<p style="margin-top:0">R$ 5 a vara. Escolha um patinho: embaixo de cada um tem um número, e cada número tem um prêmio.${festaGrande() ? ' <b>Festa grande: prêmio dobrado!</b>' : ''}</p><div class="row" style="flex-wrap:wrap;gap:8px">${[0, 1, 2, 3, 4, 5].map(i => `<button class="pri" data-pato="${i}" style="font-size:26px;min-width:64px">🦆</button>`).join('')}</div><div class="row"><button id="pesX">Fechar</button></div>`);
  $('pesX').onclick = closeModal;
  b.querySelectorAll('[data-pato]').forEach(x => x.onclick = () => {
    if (!spend(5)) return; const it = pick(pr), n = festaGrande() ? 2 : 1, num = 1 + Math.floor(Math.random() * 30);
    invAdd(it, n); sfx('coin'); ev('pescaria', {}); closeModal();
    say([['arlindo', 'Número ' + num + '! ' + pick(['Olha que sorte!', 'Esse é dos bons!', 'Tá com a mão quente, hein!'])], ['narr', 'Ganhou ' + n + 'x ' + IT[it].n + '!']]);
  });
}

// ---------- correio elegante ----------
const CORREIO_MSG = [
  'Pro meu par de quadrilha preferido: dança comigo hoje?',
  'Alguém aqui tá muito bonito de chapéu de palha. (Assinado: adivinha.)',
  'Se eu fosse um balão, subia só pra te ver lá de cima.',
  'Você é a canjica do meu arraial.',
  'Tem fogueira na praça, mas quem aquece meu coração é você.',
  'Me encontra na fogueira? Prometo não pisar no seu pé.',
  'Esse correio é pra dizer: casaria com você de novo, até no casamento caipira.'
];
function correioAct() {
  if (!arraialOn()) return arraialClosed();
  const other = CH[ME].other;
  const b = openModal('💌 Correio elegante', `<p style="margin-top:0">R$ 3 o bilhete. A Dona Neide entrega pra ${esc(CH[other].name)}, mesmo se tiver longe daqui.</p>${CORREIO_MSG.map((t, i) => `<button data-cm="${i}" style="display:block;width:100%;text-align:left;margin:4px 0">${esc(t)}</button>`).join('')}<div class="row"><button id="corX">Fechar</button></div>`);
  $('corX').onclick = closeModal;
  b.querySelectorAll('[data-cm]').forEach(x => x.onclick = () => {
    if (!spend(3)) return; patch({ correio: { [other]: { msg: CORREIO_MSG[+x.dataset.cm], from: ME, t: now() } } }); ev('correio', {}); sfx('coin'); closeModal();
    say([['neide', pick(['Deixa comigo, meu bem. Entrego com o maior capricho.', 'Ai, que romântico! Vou correndo.'])]]);
  });
}
function correioTick() {
  if (!W || !W.correio || !W.correio[ME] || csOn || miniOn || paused) return; const c = W.correio[ME], k = 'ssn_cor_' + ME + '_' + c.t;
  if (localStorage.getItem(k)) return; localStorage.setItem(k, '1');
  sfx('win'); say([['neide', 'Correio elegante pra você, ' + CH[ME].name + '! Quem mandou eu não posso dizer...'], ['narr', '💌 “' + c.msg + '”'], ['neide', '...mas tem cheiro de ' + CH[c.from].name + '.']]);
}
setInterval(() => { try { correioTick(); } catch (e) { } }, 1500);

// ---------- barraca de comidas ----------
function comidasAct() {
  if (!arraialOn()) return arraialClosed();
  const it = [['milhocozido', 8], ['pedemoleque', 6], ['canjica', 15], ['pipoca', 5]].filter(([k]) => IT[k]);
  say([['cida', pick(['Chegou quem tava faltando! Vai querer o quê, meu bem?', 'Canjica quentinha, feita com milho da roça!']), it.map(([k, p]) => [IT[k].n + ' (R$ ' + p + ')', () => { if (!spend(p)) return; invAdd(k, 1); sfx('coin'); ev('junfood', { it: k }); toast('Hmm! ' + IT[k].n + ' na mochila.'); }]).concat([['Nada não, obrigado', () => { }]])]]);
}

// ---------- fogueira e quadrilha ----------
function quadrilhaAct() {
  if (!arraialOn()) return arraialClosed();
  ev('quadrilha', {});
  if (!partnerNear(6)) { hobby('quadrilha1', 'O Seu Arlindo grita "Balancê!", mas quadrilha sem par não tem graça. Chama ' + CH[CH[ME].other].name + '!', 5); return; }
  const k = 'quad_' + gameClock().dayN; if (!W.flags[k]) { patch({ flags: { [k]: 1 } }); addLove(1); }
  burst(player.x, player.y - 40, 'heart', 10);
  hobby('quadrilha2', pick(['"Olha a chuva!" "É mentira!" Vocês erraram o passo e riram até perder o fôlego.', 'Caminho da roça, túnel, balancê... Vocês dançaram até a fogueira virar brasa.', 'O Tico tentou entrar no meio do casal no túnel. Foi expulso com carinho.']), 15);
}
function drawFogueira(g, x, y, t) {
  softShadow(g, x, y, 30, 7, .25);
  for (let i = 0; i < 6; i++) { g.save(); g.translate(x, y - 14); g.rotate(-.55 + i * .22); R_(g, -3, -22, 6, 40, i % 2 ? '#6d4c41' : '#795548'); g.restore(); }
  if (!arraialOn()) return;
  for (let i = 0; i < 8; i++) { const k = (t * 1.5 + i * .13) % 1, fx = x + Math.sin(t * 5 + i * 2) * 8, fy = y - 18 - k * 44; g.globalAlpha = 1 - k; g.fillStyle = i % 3 ? '#ffb300' : '#ff5722'; g.beginPath(); g.arc(fx, fy, 11 * (1 - k) + 2, 0, 7); g.fill(); } g.globalAlpha = 1;
}
function drawBandeirinhas(g, t) {
  const cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa'];
  const lines = [[tc(18), tc(15) - 30, tc(33), tc(15) - 30], [tc(18), tc(19) - 40, tc(33), tc(19) - 40], [tc(18), tc(23) - 30, tc(33), tc(23) - 30]];
  g.lineWidth = 1; g.strokeStyle = '#5d4037';
  lines.forEach(([x0, y0, x1, y1], li) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 16);
    g.beginPath(); for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 22; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let i = 1; i < n; i++) { const f = i / n, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 22, w = Math.sin(t * 3 + i + li) * 2; g.fillStyle = cols[(i + li) % cols.length]; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.lineTo(x + w, y + 11); g.closePath(); g.fill(); }
  });
}
function drawBarraca(g, x, y, c, txt) { try { drawKiosk(g, x, y, c, txt); } catch (e) { R_(g, x - 30, y - 30, 60, 30, c); } }

{ const _bt2 = buildTown; buildTown = function () { const m = _bt2();
  addObj(m, { x: tc(25), y: tc(24), r: 0, always: 1, draw: (g, t) => drawBandeirinhas(g, t) });
  addObj(m, { x: tc(22), y: tc(22) + 4, box: [34, 12], label: 'Fogueira do arraial (quadrilha)', act: () => quadrilhaAct(), r: 40, draw: (g, t) => drawFogueira(g, tc(22), tc(22) + 4, t) });
  (m.lights || (m.lights = [])).push([tc(22), tc(21)]);
  addObj(m, { x: tc(19) + 16, y: tc(17), box: [64, 14], label: 'Barraca da pescaria', act: () => pescariaAct(), r: 34, draw: g => drawBarraca(g, tc(19) + 16, tc(17), '#e53935', 'PESCARIA') });
  addObj(m, { x: tc(31), y: tc(17), box: [64, 14], label: 'Correio elegante da Dona Neide', act: () => correioAct(), r: 34, draw: g => drawBarraca(g, tc(31), tc(17), '#8e24aa', 'CORREIO') });
  addObj(m, { x: tc(29), y: tc(22) + 4, box: [64, 14], label: 'Barraca de comidas da Dona Cida', act: () => comidasAct(), r: 34, draw: g => drawBarraca(g, tc(29), tc(22) + 4, '#fb8c00', 'COMIDAS') });
  return m; }; }

// ---------- missões: Arraial da Vila Aurora ----------
Object.assign(CHAPTERS, { 34: 'Arraial da Vila Aurora' });
MISSIONS.push(
  { id: 'ju_1', ch: 34, who: 'any', t: 'Arraiá!', d: 'À noite (depois das 17h), vá até a fogueira da praça da vila.', on: 'quadrilha', hours: [17, 24], n: 1, lvl: 2, xp: 60, $: 40, cut: 'arraialChega' },
  { id: 'ju_2', ch: 34, who: 'any', t: 'Mão quente', d: 'Jogue 3 vezes na barraca da pescaria.', on: 'pescaria', n: 3, lvl: 2, xp: 60, $: 30, pre: 'ju_1' },
  { id: 'ju_3', ch: 34, who: 'any', t: 'Bilhetinho', d: 'Mande um correio elegante pelo arraial.', on: 'correio', n: 1, lvl: 2, xp: 50, $: 20, pre: 'ju_1' },
  { id: 'ju_4', ch: 34, who: 'any', t: 'Canjica da roça', d: 'Cozinhe uma canjica (2 milhos + 1 leite) no fogão de casa.', on: 'cook', it: 'canjica', n: 1, lvl: 2, xp: 70, $: 40, pre: 'ju_1' },
  { id: 'ju_5', ch: 34, who: 'coop', near: 1, t: 'A quadrilha do casal', d: 'Os dois juntos na fogueira do arraial, à noite.', on: 'quadrilha', hours: [17, 24], n: 1, lvl: 2, xp: 220, $: 120, pres: ['ju_2', 'ju_3'], cut: 'quadrilha' }
);

Object.assign(CUTS, {
  arraialChega: () => longScene([
    { map: 'town', at: [tc(25), tc(21)], night: 1, big: '🎉 Arraial da Vila Aurora', z: 1.8, lines: [
      ['narr', 'A praça amanheceu normal e anoiteceu outra: bandeirinhas, fogueira, cheiro de milho e pipoca.'], ['arlindo', 'Bem-vindos ao arraiá! Toda noite tem, viu? É tradição da vila.'],
      ['cida', 'Na minha barraca tem canjica, milho e pé de moleque.'], ['neide', 'E na minha tem correio elegante. Mandem bilhetinho um pro outro!'],
      ['tico', 'E na pescaria eu já ganhei três pipocas!'], ['narr', 'Dica: pescaria, correio elegante, comidas e, com os dois juntos na fogueira, a quadrilha.']] }]),
  quadrilha: () => longScene([
    { map: 'town', at: [tc(22), tc(21)], night: 1, npcs: ['arlindo', 'cida', 'tico', 'neide'], big: '💃 A quadrilha do casal', z: 2, lines: [
      ['arlindo', 'Atenção, atenção! Formem os pares! O primeiro par é o casal do sítio!'], ['ana', 'Neco, você sabe dançar quadrilha?'], ['pietro', 'Eu sou engenheiro. Eu calculo os passos.'],
      ['ana', 'Isso não me deixou mais tranquila.'], ['arlindo', 'Anarriê! Balancê! Caminho da roça!'], ['narr', 'O Pietro foi pro lado errado. A Ana Julia puxou ele pelo braço rindo.']] },
    { map: 'town', at: [tc(22), tc(21)], night: 1, npcs: ['arlindo', 'tico'], z: 2.6, lines: [
      ['arlindo', 'Olha a cobra!'], ['tico', 'É mentiraaa!'], ['arlindo', 'Olha a chuva!'], ['pietro', 'É mentira!'], ['ana', 'Você gritou antes de todo mundo.'], ['pietro', 'Eu tava empolgado.'],
      ['arlindo', 'E agora, o casamento caipira! Cadê os noivos?'], ['cida', 'Seu Arlindo, eles já são casados.'], ['arlindo', 'Melhor ainda! Casam de novo, que é de graça.']] },
    { map: 'town', at: [tc(25), tc(20)], night: 1, npcs: ['padre', 'cida'], z: 2.8, lines: [
      ['padre', 'Prometem continuar dançando juntos, mesmo pisando no pé um do outro?'], ['ana', 'Prometo.'], ['pietro', 'Prometo. E prometo pisar menos.'],
      ['padre', 'Então pode beijar a noiva. De novo.'], ['narr', 'A praça inteira aplaudiu. O Tico jogou pipoca pro alto, que é o arroz do arraial.'],
      ['ana', 'Segundo casamento do ano e eu nem precisei escolher vestido.'], ['pietro', 'O chapéu de palha ficou perfeito em você.'], ['narr', 'Dica: a quadrilha acontece toda noite. Dançando juntos, rende um coração pro casal por dia.']] }])
});
