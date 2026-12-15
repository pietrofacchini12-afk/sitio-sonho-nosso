// ===================== VIDA REAL: academia, segredos nas moitas, guia da história =====================

// ---------- Academia Força a Dois (na vila, do lado da praça) ----------
SHOPS.push({ id: 'academia', n: 'Academia Força a Dois', x: 34, y: 15, wall: '#e0f2fe', roof: '#0f172a', aw: '#16a34a' });
SHOP_SPR.academia = 'shop_b0';
Object.assign(CHAPTERS, { 16: 'Vida real' });
const GYM_TALK = ['Bora! Hoje é dia de perna. Todo dia é dia de perna.', 'Água, alongamento e foco. E sorriso, que treino triste não rende.', 'Casal que treina junto fica forte junto. Isso eu inventei agora, mas é verdade.', 'Postura! Coluna reta, ombro pra trás. Isso, campeão.'];
let GYM = null;
function gymCount(c) { return (W.st && W.st['gym_' + c]) || 0; }
function gymAct() {
  const d = gameClock().dayN, done = W.hob[ME] && W.hob[ME]['gym_' + d], o = CH[ME].other;
  const both = partnerOnline() && PARTNER.m === 'town';
  const b = openModal('Academia Força a Dois', `<p style="margin-top:0"><b>Marcos:</b> ${esc(pick(GYM_TALK))}</p>
  <p style="font-size:14px;opacity:.9">Treinos: ${CH.pietro.name} ${gymCount('pietro')} · ${CH.ana.name} ${gymCount('ana')}${both ? '<br>💞 ' + esc(CH[o].name) + ' está na vila: treino a dois vale coração!' : ''}</p>
  <div id="gymBox" style="display:flex;flex-direction:column;align-items:center;gap:10px">
   <div style="font-size:46px;line-height:1" id="gymEmo">🏋️</div>
   <div style="position:relative;width:min(320px,100%);height:26px;border-radius:13px;background:#0a1d2c;overflow:hidden"><i id="gymZone" style="position:absolute;top:0;bottom:0;background:#22c55e"></i><i id="gymMk" style="position:absolute;top:-2px;bottom:-2px;width:8px;border-radius:4px;background:#ffcc33;box-shadow:0 0 6px #ffcc33"></i></div>
   <b id="gymTxt">Toque em Levantar quando a barrinha amarela estiver no verde. 5 repetições.</b>
   <button id="gymGo" class="pri" style="min-width:200px;min-height:52px;font-size:18px">💪 ${done ? 'Treinar de novo' : 'Começar o treino'}</button>
  </div>${done ? '<p style="font-size:13px;opacity:.75">O prêmio do treino é um por dia (no relógio do jogo). Treinar de novo é só pela diversão.</p>' : ''}`);
  GYM = { rep: 0, good: 0, on: false, x: 0, v: 1, z: [.4, .6], prize: !done };
  $('gymGo').onclick = () => gymPress();
}
function gymZone() { const w = .26 - GYM.rep * .03, c = .2 + Math.random() * (.8 - w - .2) + w / 2; GYM.z = [c - w / 2, c + w / 2]; const z = $('gymZone'); if (z) { z.style.left = GYM.z[0] * 100 + '%'; z.style.width = (GYM.z[1] - GYM.z[0]) * 100 + '%'; } }
function gymLoop() {
  if (!GYM || !GYM.on || !$('gymMk')) return;
  GYM.x += GYM.v * (0.018 + GYM.rep * .004); if (GYM.x > 1) { GYM.x = 1; GYM.v = -1; } if (GYM.x < 0) { GYM.x = 0; GYM.v = 1; }
  $('gymMk').style.left = 'calc(' + GYM.x * 100 + '% - 4px)'; requestAnimationFrame(gymLoop);
}
function gymPress() {
  if (!GYM) return;
  if (!GYM.on) { GYM.on = true; GYM.rep = 0; GYM.good = 0; gymZone(); $('gymGo').textContent = '⬆ Levantar!'; $('gymTxt').textContent = 'Repetição 1 de 5'; requestAnimationFrame(gymLoop); return; }
  const ok = GYM.x >= GYM.z[0] && GYM.x <= GYM.z[1]; GYM.rep++; if (ok) GYM.good++;
  sfx(ok ? 'coin' : 'tap'); $('gymEmo').textContent = ok ? '💪' : '😮‍💨'; setTimeout(() => { if ($('gymEmo')) $('gymEmo').textContent = '🏋️'; }, 350);
  if (GYM.rep < 5) { $('gymTxt').textContent = (ok ? 'Boa! ' : 'Quase! ') + 'Repetição ' + (GYM.rep + 1) + ' de 5'; gymZone(); return; }
  GYM.on = false; gymFinish();
}
function gymFinish() {
  const g = GYM.good, d = gameClock().dayN, both = partnerOnline() && PARTNER.m === 'town';
  const msg = g === 5 ? 'Treino perfeito! O Marcos até aplaudiu.' : g >= 3 ? 'Mandou bem! ' + g + ' de 5 perfeitas.' : 'Treino feito! ' + g + ' de 5 perfeitas. Amanhã sai melhor.';
  $('gymTxt').textContent = msg; $('gymGo').textContent = '💪 Treinar de novo';
  if (GYM.prize) {
    GYM.prize = false; patch({ hob: { [ME]: { ['gym_' + d]: 1 } }, st: { ['gym_' + ME]: gymCount(ME) + 1 } });
    addXp(10 + g * 4); if (g === 5) earn(30);
    if (both && !W.flags['gym2_' + d]) { patch({ love: (W.love || 0) + 1, flags: { ['gym2_' + d]: 1 } }); toast('💞 Treino a dois: +1 coração pro casal!'); }
    ev('gym', { good: g });
  }
}
MISSIONS.push(
  { id: 'g_1', ch: 16, who: 'any', t: 'Primeiro treino', d: 'Abriu a Academia Força a Dois na vila, do lado da praça. Faça um treino com o Marcos.', on: 'gym', n: 1, lvl: 2, xp: 40, $: 30,
    end: [['marcos', 'Aê! Primeiro treino de muitos. Volta amanhã que eu tô aqui, todo dia, menos domingo. Domingo é pelada.']] },
  { id: 'g_2', ch: 16, who: 'pietro', t: 'Ciúme de academia', d: 'A Ana Julia contou que o Marcos vive elogiando o treino dela... Vá até a academia conversar com ele (com educação).', on: 'talk', it: 'marcos', n: 1, lvl: 3, xp: 70, $: 40, pre: 'g_1',
    end: [['pietro', 'Marcos, aquele "mandou bem, Ana Julia!" ontem foi bem animado, hein.'], ['marcos', 'KKKKK Pietro! Eu namoro a Valentina, cara. E a sua esposa só fala de você no treino.'], ['marcos', 'Ela fez vinte agachamentos contando "Pi-e-tro, Pi-e-tro". Eu não aguento mais, leva ela pra treinar com você.'], ['pietro', '...Sério?'], ['narr', 'O Pietro saiu da academia rindo sozinho. E fingindo que não estava com ciúme nenhum.']] },
  { id: 'g_3', ch: 16, who: 'coop', near: 1, t: 'Treino a dois', d: 'Treinem juntos na academia (os dois na vila). 3 treinos.', on: 'gym', n: 3, lvl: 3, xp: 200, $: 120, pre: 'g_2',
    end: [['ana', 'Viu? Agora você treina comigo e não precisa ter ciúme de ninguém.'], ['pietro', 'Eu só treino pra aguentar te carregar no colo até em casa.'], ['ana', 'Então hoje você já pode começar.'], ['narr', 'E ele carregou. Até a porta. Ofegante, mas carregou.']] }
);
SHOPTALK.academia = ['marcos', 'Bora treinar!'];

// ---------- segredos nas moitas (coisas de vocês dois) ----------
const SECRETS = [
  { id: 'oculos', e: '👓', n: 'Óculos reserva da Ana Julia', d: 'Escondidos aqui "pra quando os outros entortarem". Tem um bilhete colado: "NÃO estão tortos!"' },
  { id: 'f1', e: '🏎️', n: 'Carrinho de F1 do Pietro', d: 'Ele jura que não foi ele que escondeu aqui. A Ana Julia jura que foi.' },
  { id: 'meia', e: '🧦', n: 'A meia sumida', d: 'O Paçoca procurava isso fazia três dias. Agora é o tesouro oficial dele.' },
  { id: 'bilhete', e: '💌', n: 'Página 17 da carta', d: 'A carta que o Neco deu tinha 16 páginas. Essa aqui é a 17ª, que ele escreveu depois: "Faltou dizer que eu te amo. De novo."' },
  { id: 'brig', e: '🍫', n: 'Brigadeiro escondido', d: 'Alguém guardou pra mais tarde. O mais tarde chegou. (Foi pra mochila!)', fx: () => { if (IT.brigadeiro) invAdd('brigadeiro', 1); } },
  { id: 'foto', e: '🤡', n: 'Nariz de palhaço', d: 'Com um bilhete da Piquituxa: "Achei a sua cara." Embaixo, na letra do Neco: "Palhaço sim, mas o SEU palhaço."' },
  { id: 'balao', e: '🎈', n: 'Balão de festa', d: 'Sobrou de um aniversário. Ainda dá pra ler, de caneta: "te amo mais".' },
  { id: 'halter', e: '🏋️', n: 'Halter de 1 kg', d: 'Alguém desistiu do treino bem aqui. (Não foi a Ana Julia. Ou foi?)' },
  { id: 'chave', e: '🗝️', n: 'Chavinha com coração', d: 'Uma chave pequenininha com um coração gravado. Abre alguma coisa... mas o quê?' },
  { id: 'caixa', e: '📦', n: 'Caixinha trancada', d: 'Tem um cadeado em forma de coração. Sem a chave, não abre.' }
];
const SECRET_AT = { farm0: 'meia', farm1: 'f1', farm2: 'chave', farm3: 'oculos', farm4: 'bilhete', town0: 'foto', town1: 'brig', town3: 'balao', town5: 'halter', town7: 'caixa' };
const BUSH_NOPE = ['Só folhas... e uma joaninha. 🐞', 'Nada aqui. Mas a moita agradece o carinho.', 'Um grilo pulou na sua cara. Nada além disso.', 'Tinha uma borboleta dormindo. Ela foi embora ofendida.'];
function secretsN_v11() { return SECRETS.filter(s => W.sec && W.sec[s.id]).length; }
function bushAct_v11(key) {
  const sid = SECRET_AT[key], S = SECRETS.find(s => s.id === sid);
  sfx('tap'); burst(player.x, player.y - 30, 'spark', 6);
  if (!S) { toast(pick(BUSH_NOPE)); return; }
  if (W.sec && W.sec[S.id]) { toast(S.e + ' Aqui foi onde acharam: ' + S.n); return; }
  patch({ sec: { [S.id]: ME } }); addXp(15); earn(20); if (S.fx) S.fx();
  const n = secretsN();
  let extra = '';
  if ((S.id === 'chave' && W.sec.caixa) || (S.id === 'caixa' && W.sec.chave)) extra = '<p>🗝️📦 <b>A chavinha abre a caixinha!</b> Dentro tem duas alianças de papel e um bilhete: <i>"Pra sempre começa todo dia."</i></p>';
  if (n === SECRETS.length && !W.flags.secAll) { patch({ love: (W.love || 0) + 3, flags: { secAll: 1 } }); earn(300); extra += '<p>💞 <b>Vocês acharam todos os segredos!</b> +R$ 300 e +3 corações.</p>'; celebrate(); }
  openModal('🔎 Segredo achado! (' + n + ' de ' + SECRETS.length + ')', `<div style="text-align:center;font-size:56px;line-height:1.1">${S.e}</div><h3 style="text-align:center;margin:6px 0">${esc(S.n)}</h3><p style="text-align:center">${esc(S.d)}</p>${extra}<p style="opacity:.75;font-size:13px;text-align:center">Tem mais segredos escondidos nas moitas do sítio e da vila.</p>`);
}
// liga as moitas do sítio e da vila (chamado depois de montar os mapas)
function addLifeObjects() {
  addStandObject();
  for (const id of ['farm', 'town']) {
    let i = 0;
    for (const o of MAPS[id].objs) {
      if (o.label || !o.draw || !/drawBush\(g, tc\(x\)/.test(o.draw.toString())) continue;
      const key = id + (i++); o.label = 'Mexer na moita'; o.r = 30; o.act = () => bushAct(key);
    }
  }
}

// ---------- guia da história: o que fazer depois do tutorial ----------
let GUIDE = null;
const GUIDE_LABEL = { church: /^Igreja/, fish: /^Pescar/, dock: /^Píer|^Gazebo/, volley: /^Quadra/, soccer: /^Quadra/, cook: /^Fogão/, gift: /^Caixa de correio/, tv: /^TV/, cinema: /^Cinema/, sleep: /^Cama$/, paint: /^Cavalete/, craft: /^Bancada/, sell: /^Caixa de vendas/, trip: /^Estação de viagens/, milk: /^Vaca/, eggs: /^Galinheiro/, expo: /^Galeria/, read: /^Ler um livro|^Estante de livros/, request: /^Quadro de pedidos/, decor: /^Casa & Decor/, adopt: /^Pet Shop/, clock: /^Relógio/, door: /^Porta misteriosa/, plant: /^Canteiro/, harvest: /^Canteiro/, weed: /^Cortar o mato/, pet: /^Casinha dos cachorros/, party: /^Sofá/, gym: /^Academia/, stand: /^Barraquinha/, clue: /^Pegadas/ };
function guideTarget(m) {
  if (!m) return null;
  if (m.on === 'talk' && m.it && NPCS[m.it]) { const N = NPCS[m.it]; return { map: N.map, x: tc(N.x), y: tc(N.y) }; }
  let re = GUIDE_LABEL[m.on];
  if (m.on === 'job') re = ME === 'ana' ? /^Mesa de advocacia/ : /^Computador/;
  if (!re) return null;
  for (const id of ['farm', 'town', 'house']) { const M = MAPS[id]; if (!M) continue; for (const o of M.objs) { let lb = o.label; try { if (typeof lb === 'function') lb = lb(W); } catch (e) { lb = ''; } if (typeof lb === 'string' && re.test(lb)) { const d = o.dyn ? o.dyn() : o; return { map: id, x: d.x, y: d.y }; } } }
  return null;
}
function guideHop(to) {
  if (!curMap || !to) return null; const from = curMap.id;
  if (from === to.map) return { x: to.x, y: to.y, here: 1 };
  const ex = (mapId, dest) => { const e = MAPS[mapId].exits.find(e => e.to === dest); return e ? { x: tc(e.x + ((e.w || 1) - 1) / 2), y: tc(e.y) } : null; };
  const home = ['farm', 'town', 'house'];
  if (!home.includes(from)) return null; // viajando: volta pela estação depois
  if (!home.includes(to.map)) { const st = guideTarget({ on: 'trip' }); return from === 'farm' ? st : ex(from, 'farm'); }
  if (from === 'house') return ex('house', 'farm');
  if (from === 'town') return ex('town', 'farm');
  return ex('farm', to.map);
}
function guideStart(id) {
  const m = MISSIONS.find(x => x.id === id) || activeMissions().find(x => x.id === id); const T = guideTarget(m); if (!T) return;
  GUIDE = { id, T }; closeModal(); toast('📍 Siga a seta rosa até: ' + m.t, 3500);
}
function drawGuideArrow(g) {
  if (!GUIDE || !player || csOn || decoOn) return;
  if (W.done[GUIDE.id]) { GUIDE = null; return; }
  const p = guideHop(GUIDE.T); if (!p) return;
  if (p.here && Math.hypot(p.x - player.x, p.y - player.y) < 44) { GUIDE = null; toast('Chegou! Toque em Usar.'); return; }
  const t = performance.now() / 1000, Sc = ZOOM * DPR, sx = (p.x - cam.x) * Sc + cv.width / 2, sy = (p.y - 46 - cam.y) * Sc + cv.height / 2, mg = 60 * DPR;
  g.save(); g.fillStyle = '#ff5c8a'; g.strokeStyle = '#5a0f2a'; g.lineWidth = 3;
  if (sx > mg && sx < cv.width - mg && sy > mg && sy < cv.height - mg) {
    const b = Math.abs(Math.sin(t * 4)) * 12 * DPR; g.translate(sx, sy - b); g.scale(DPR * 1.2, DPR * 1.2);
    g.beginPath(); g.moveTo(0, 14); g.lineTo(-14, -4); g.lineTo(-6, -4); g.lineTo(-6, -20); g.lineTo(6, -20); g.lineTo(6, -4); g.lineTo(14, -4); g.closePath(); g.stroke(); g.fill();
  } else {
    const cx = cv.width / 2, cy = cv.height / 2, a = Math.atan2(sy - cy, sx - cx);
    const k = Math.min((cv.width / 2 - mg) / Math.abs(Math.cos(a) || 1e-6), (cv.height / 2 - mg) / Math.abs(Math.sin(a) || 1e-6)) * .8;
    g.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); g.scale(DPR * 1.2, DPR * 1.2); g.rotate(a);
    const b = Math.sin(t * 6) * 4; g.beginPath(); g.moveTo(18 + b, 0); g.lineTo(b, -14); g.lineTo(b, -6); g.lineTo(-16 + b, -6); g.lineTo(-16 + b, 6); g.lineTo(b, 6); g.lineTo(b, 14); g.closePath(); g.stroke(); g.fill();
  }
  g.restore();
}
function guideBtn(m) { return guideTarget(m) ? `<button class="guideB" data-guide="${esc(m.id)}" style="margin-top:6px;min-height:34px;padding:4px 12px;font-size:13.5px;background:#ff5c8a;color:#fff">📍 Me mostra o caminho</button>` : ''; }
// explica, em palavras simples, o que destrava o próximo pedaço da história
function storyHelpHtml() {
  const act = activeMissions().filter(m => m.ch > 0 && missionMine(m));
  const top = act.sort((a, b) => (a.who === 'coop') - (b.who === 'coop') || a.ch - b.ch)[0];
  let h = '<div style="background:rgba(255,92,138,.14);border:2px solid rgba(255,92,138,.5);border-radius:14px;padding:10px 12px;margin-bottom:6px"><b>📖 Como seguir a história</b><br>';
  if (top) {
    h += `Agora: <b>${esc(top.t)}</b>. ${esc(top.d)}`;
    if (top.who === 'coop' && !partnerOnline()) h += '<br>💞 Essa precisa dos dois online e perto um do outro. Mande o link do sítio online pro seu amor (Menu → 🌐 Online juntos).';
    h += '<br>' + guideBtn(top);
  } else {
    const next = MISSIONS.filter(m => m.ch > 0 && !W.done[m.id] && (!m.cond || m.cond()) && (!m.after || W.after) && !(m.pre && !W.done[m.pre]) && !(m.pres && !m.pres.every(p => W.done[p]))).sort((a, b) => (a.lvl || 1) - (b.lvl || 1) || a.ch - b.ch)[0];
    if (!next) h += 'Vocês viram toda a história até aqui! Continuem cuidando do sítio, viajando e achando os segredos nas moitas.';
    else if (next.lvl && level() < next.lvl) h += `O próximo capítulo (<b>${esc(CHAPTERS[next.ch] || '')}</b>) começa no <b>nível ${next.lvl}</b>. Pra subir: plantem e colham, vendam na caixa de vendas, façam as encomendas do 📋 Quadro de pedidos na vila, as missões do dia e treinem na academia.`;
    else if (next.month !== undefined && gameClock().m !== next.month) { const c = gameClock(); const mm = (next.month - c.m + 12) % 12; h += `A próxima parte (<b>${esc(next.t)}</b>) acontece em <b>${MONTHS[next.month]}</b> no calendário do jogo, daqui a uns ${mm} ${mm === 1 ? 'mês' : 'meses'} (cada mês do jogo dura 7 dias). Enquanto isso, aproveitem as outras missões.`; }
    else h += `Próximo: <b>${esc(next.t)}</b>. ${esc(next.d)}`;
  }
  return h + '</div>';
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-guide]'); if (b) guideStart(b.dataset.guide); });

// ---------- missões secundárias ----------
Object.assign(CHAPTERS, { 17: 'Favores na vila' });
const SIDE = (id, o) => Object.assign({ id, ch: 17, who: 'any' }, o);
MISSIONS.push(
  SIDE('s_cida', { t: 'Ovos pra fornada da Cida', d: 'A Dona Cida vai fazer bolo pra vila inteira. Tenha 6 ovos na mochila.', lvl: 2, xp: 60, $: 80, chk: () => invN('ovo') >= 6, fx: () => invAdd('ovo', -6),
    end: [['cida', 'Seis ovos fresquinhos! Amanhã tem bolo, e o primeiro pedaço é de vocês dois.']] }),
  SIDE('s_ze', { t: 'Lanche especial do Seu Zé', d: 'O Seu Zé quer um lanche com produto do sítio. Tenha 5 tomates e 3 alfaces na mochila.', lvl: 2, xp: 70, $: 90, chk: () => invN('tomate') >= 5 && invN('alface') >= 3, fx: () => { invAdd('tomate', -5); invAdd('alface', -3); },
    end: [['ze', 'Vou chamar de "X-Sítio". Quem pedir, eu falo que foi o casal mais bonito da vila que plantou.']] }),
  SIDE('s_hana', { t: 'Peixe fresco pro Sushi Hana', d: 'A Hana precisa de peixe pro balcão. Tenha 3 peixes na mochila (pesque no lago).', lvl: 3, xp: 80, $: 110, chk: () => invN('peixe') >= 3, fx: () => invAdd('peixe', -3),
    end: [['hana', 'Perfeito! Vou guardar uma mesa pra dois perto da janela. Por conta da casa.']] }),
  SIDE('s_neide', { t: 'Rosas pra floricultura', d: 'A Dona Neide tem um casamento pra decorar. Tenha 4 rosas na mochila.', lvl: 3, xp: 80, $: 120, chk: () => invN('rosa') >= 4, fx: () => invAdd('rosa', -4),
    end: [['neide', 'Rosas do sítio de vocês num casamento... dá sorte, sabia? Amor puxa amor.']] }),
  SIDE('s_gym6', { t: 'Treino das 6 da manhã', d: 'Faça um treino na academia bem cedinho (entre 5h e 9h no relógio do jogo).', on: 'gym', n: 1, hours: [5, 9], lvl: 3, pre: 'g_1', xp: 70, $: 50,
    end: [['marcos', 'Às seis da manhã?! Respeito. O Tico ainda tá dormindo, eu ainda tô dormindo, e você aqui.']] }),
  SIDE('s_cotinha', { t: 'Chá da tarde com a Dona Cotinha', d: 'A Dona Cotinha adoraria um bolo pro chá. Tenha 1 bolo na mochila (cozinhe no fogão de casa).', lvl: 4, pre: 'h_ct1', xp: 90, $: 100, chk: () => invN('bolo') >= 1, fx: () => invAdd('bolo', -1),
    end: [['cotinha', 'Bolo feito em casa... igual o que o meu Joaquim fazia, todo torto e todo gostoso.'], ['cotinha', 'Cuidem um do outro nas coisas pequenas. É nelas que o amor mora.']] }),
  SIDE('s_rafa', { t: 'Lenha pro quartel', d: 'O Rafael precisa de lenha pro treinamento dos bombeiros. Tenha 10 madeiras na mochila.', lvl: 4, pre: 'h_rb1', xp: 90, $: 130, chk: () => invN('madeira') >= 10, fx: () => invAdd('madeira', -10),
    end: [['rafa', 'Valeu! Agora me fala: a Bia gosta mais de girassol ou de rosa? Pergunto por um amigo. O amigo sou eu.']] }),
  SIDE('s_stand', { t: 'Barraquinha aberta!', d: 'Coloque alguma coisa à venda na barraquinha da estrada, no sítio, e espere alguém comprar.', on: 'stand', n: 1, lvl: 2, xp: 60, $: 40,
    end: [['narr', 'Primeira venda da barraquinha! A vila inteira já sabe que no sítio de vocês tem coisa boa.']] })
);

// ---------- barraquinha da estrada (estilo Hay Day: põe à venda e os moradores compram com o tempo) ----------
const STAND_SLOTS = 4, STAND_BUYERS = ['Dona Cida', 'Seu Zé', 'Hana', 'Dona Neide', 'Marcos', 'Valentina', 'Dona Cotinha', 'Seu Jorge', 'Rafael', 'Beatriz', 'Lúcia', 'Padre Antônio'];
function standSlots() { return (W && W.stand) || {}; }
function standReady() { const S = standSlots(), t = Date.now(); return Object.values(S).filter(s => s && s.k && s.at <= t).length; }
function standSellable() { const inv = (W.inv && W.inv[ME]) || {}; return Object.keys(inv).filter(k => inv[k] > 0 && IT[k] && IT[k].p > 0); }
function openStand() {
  const S = standSlots(), t = Date.now();
  let h = '<p style="margin-top:0">Coloque produtos à venda. Os moradores passam pela estrada e compram com o tempo (no relógio de verdade). Preço justo vende rápido; preço alto demora.</p><div class="grid">';
  for (let i = 0; i < STAND_SLOTS; i++) {
    const s = S['s' + i];
    if (!s || !s.k) { h += `<div class="it" style="justify-content:center"><b>Banca ${i + 1}</b><button data-put="${i}" class="pri">➕ Colocar à venda</button></div>`; continue; }
    const it = IT[s.k] || { n: s.k };
    if (s.at <= t) h += `<div class="it"><b>${esc(it.n)} ×${s.n}</b><small>✅ ${esc(s.who || 'Alguém')} comprou!</small><button data-get="${i}" class="pri">💰 Pegar R$ ${s.p}</button></div>`;
    else { const m = Math.max(1, Math.ceil((s.at - t) / 60000)); h += `<div class="it"><b>${esc(it.n)} ×${s.n}</b><small>R$ ${s.p} · vendendo... (uns ${m} min)</small><button data-back="${i}">↩ Tirar da banca</button></div>`; }
  }
  h += '</div>';
  const b = openModal('🧺 Barraquinha da estrada', h);
  b.onclick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.put) standPick(+x.dataset.put);
    if (x.dataset.get) { const s = standSlots()['s' + x.dataset.get]; if (s && s.k && s.at <= Date.now()) { patch({ stand: { ['s' + x.dataset.get]: { k: '' } } }); earn(s.p); soldAdd(s.p); addXp(Math.max(2, Math.round(s.p / 20))); sfx('coin'); ev('stand', {}); openStand(); } }
    if (x.dataset.back) { const s = standSlots()['s' + x.dataset.back]; if (s && s.k) { patch({ stand: { ['s' + x.dataset.back]: { k: '' } } }); invAdd(s.k, s.n); toast('Voltou pra mochila.'); openStand(); } }
  };
}
function standPick(slot) {
  const ks = standSellable();
  if (!ks.length) { toast('A mochila está vazia. Colha, pesque ou cozinhe alguma coisa primeiro.'); return; }
  let k = ks[0], n = 1, mult = 1;
  const b = openModal('🧺 O que vender?', `<div class="row" id="spItems">${ks.map(x => `<button data-k="${x}">${esc(IT[x].n)} (${invN(x)})</button>`).join('')}</div>
   <h4>Quantidade: <span id="spN">1</span></h4><input id="spQ" type="range" min="1" max="10" value="1" style="width:100%">
   <h4>Preço: <span id="spP"></span></h4><div class="row"><button data-m="0.9">Barato</button><button data-m="1" class="pri">Justo</button><button data-m="1.3">Caro</button><button data-m="1.6">Muito caro</button></div>
   <div class="row" style="margin-top:12px"><button id="spGo" class="pri">Colocar na banca</button><button id="spNo">Voltar</button></div>`);
  const price = () => Math.max(1, Math.round(IT[k].p * n * mult));
  const upd = () => { const mx = Math.min(10, invN(k)); $('spQ').max = mx; if (n > mx) n = mx; $('spQ').value = n; $('spN').textContent = n; $('spP').textContent = 'R$ ' + price(); b.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('pri', x.dataset.k === k)); };
  b.onclick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.k) { k = x.dataset.k; upd(); }
    if (x.dataset.m) { mult = +x.dataset.m; b.querySelectorAll('[data-m]').forEach(y => y.classList.toggle('pri', y === x)); upd(); }
  };
  $('spQ').oninput = () => { n = +$('spQ').value; upd(); };
  $('spNo').onclick = () => openStand();
  $('spGo').onclick = () => {
    if (invN(k) < n) { toast('Não tem tudo isso na mochila.'); return; }
    const mins = mult <= 1 ? 1 + Math.random() * 2 : mult <= 1.3 ? 3 + Math.random() * 3 : 6 + Math.random() * 6;
    invAdd(k, -n); patch({ stand: { ['s' + slot]: { k, n, p: price(), at: Date.now() + Math.round(mins * 60000), who: pick(STAND_BUYERS), by: ME } } });
    toast('Na banca! Volte daqui a pouco pra ver se vendeu.'); openStand();
  };
  upd();
}
function drawStand(g, x, y, t) {
  softShadow(g, x, y + 2, 30, 6, .18);
  g.fillStyle = '#8a5a2b'; g.fillRect(x - 28, y - 26, 4, 26); g.fillRect(x + 24, y - 26, 4, 26);
  g.fillStyle = '#b07a45'; g.fillRect(x - 30, y - 12, 60, 12); g.fillStyle = '#7a5134'; g.fillRect(x - 30, y - 12, 60, 3);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff' : '#e53935'; g.beginPath(); g.moveTo(x - 32 + i * 11, y - 40); g.lineTo(x - 21 + i * 11, y - 40); g.lineTo(x - 21 + i * 11, y - 30); g.quadraticCurveTo(x - 26.5 + i * 11, y - 25, x - 32 + i * 11, y - 30); g.closePath(); g.fill(); }
  const S = standSlots(); let k = 0; for (const s of Object.values(S)) if (s && s.k) { const c = (IT[s.k] && IT[s.k].c) || '#ffcc33'; g.fillStyle = c; circ(g, x - 18 + k * 12, y - 15, 4); g.fill(); k++; }
  if (standReady()) { const b = Math.sin(t * 5) * 2; g.fillStyle = '#ffcc33'; g.strokeStyle = '#7a5300'; g.lineWidth = 1.5; circ(g, x, y - 52 + b, 7); g.fill(); g.stroke(); g.fillStyle = '#7a5300'; g.font = '700 9px Fredoka'; g.textAlign = 'center'; g.fillText('R$', x, y - 49 + b); }
}
function addStandObject() {
  const m = MAPS.farm, x = tc(8), y = tc(11) + 2;
  addObj(m, { x, y, box: [56, 10], label: () => standReady() ? 'Barraquinha: tem venda pra pegar!' : 'Barraquinha da estrada', act: () => openStand(), r: 34, draw: (g, t) => drawStand(g, x, y, t) });
}
function __lore() { return { MISSIONS, CHAPTERS }; }

// ---------- historinhas (capítulos curtos inspirados em trends da internet) ----------
Object.assign(CHAPTERS, { 18: 'A teoria da casca de laranja', 19: 'E se eu fosse uma minhoca?', 20: 'O Império Romano', 21: 'O teste do passarinho', 22: 'Flores pra mim mesma', 23: 'A dancinha viral', 24: 'O salsicha cantor', 25: 'Jantar de menina', 26: 'A carta de 16 páginas', 27: 'Um ano de distância' });
const TALE = (id, ch, o) => Object.assign({ id, ch, who: 'any' }, o);
MISSIONS.push(
  TALE('h_laranja', 18, { t: 'Tira o cabinho pra mim?', d: 'Tenha 5 morangos na mochila. A Ana Julia vai fazer um teste que viu na internet.', lvl: 3, xp: 60, $: 30, chk: () => invN('morango') >= 5, fx: () => invAdd('morango', -5),
    end: [['ana', 'Neco, tira o cabinho desses morangos pra mim?'], ['pietro', 'Todos? Tá. Pronto. Lavei também. E cortei em coraçãozinho.'], ['ana', 'Você passou no teste!'], ['pietro', 'Que teste?'], ['ana', 'Tem uma teoria na internet: se a pessoa descasca a laranja pra você sem reclamar, é amor de verdade. Como não tinha laranja, foi morango.'], ['pietro', 'Piquituxa, eu descasco uma plantação inteira se precisar.']] }),
  TALE('h_minhoca', 19, { t: 'Pergunta séria no píer', d: 'Vá ao píer do lago à noite (entre 19h e 23h).', on: 'dock', hours: [19, 23], n: 1, lvl: 3, xp: 60, $: 20,
    end: [['ana', 'Neco... se eu virasse uma minhoca, você ainda me amaria?'], ['pietro', 'Que pergunta é essa?'], ['ana', 'Responde!'], ['pietro', 'Eu ia fazer uma caixinha de terra fofinha, com um óculos minúsculo, e levar você pra passear no bolso.'], ['ana', 'Resposta certa. Tava todo mundo perguntando isso na internet.'], ['pietro', 'E se EU virasse minhoca?'], ['ana', 'Aí eu te plantava no pomar, porque você ia virar uma minhoca muito trabalhadora.']] }),
  TALE('h_roma', 20, { t: 'Quantas vezes você pensa nisso?', d: 'Assista alguma coisa na TV da sala.', on: 'tv', n: 1, lvl: 3, xp: 60, $: 20,
    end: [['ana', 'Amor, a internet disse que todo homem pensa no Império Romano toda semana. Você pensa?'], ['pietro', 'No Império Romano? Não.'], ['ana', 'Ufa.'], ['pietro', 'Eu penso na Ferrari na largada de Monza, todo dia, umas três vezes.'], ['ana', 'Pior.'], ['pietro', 'E em você o dia inteiro. Isso conta como império?'], ['ana', '...Conta. Mas a TV agora é minha: vai passar filme de Natal.']] }),
  TALE('h_passaro', 21, { t: 'Olha um passarinho!', d: 'Colha qualquer coisa na horta, 3 vezes.', on: 'harvest', n: 3, lvl: 2, xp: 50, $: 20,
    end: [['ana', 'Neco! Olha que passarinho lindo na cerca!'], ['pietro', 'Onde? O azulzinho? Nossa, que bonito! Será que ele quer milho?'], ['narr', 'A Ana Julia sorri e anota mentalmente: teste do passarinho, aprovado.'], ['ana', 'É uma trend. Quando a pessoa se interessa pelo passarinho que você mostrou, é porque se interessa por tudo que é seu.'], ['pietro', 'Então eu tô muito interessado. Inclusive em você, que é bem mais bonita que o passarinho.'], ['ana', 'Agora você só tá puxando saco.'], ['pietro', 'Tô. Funcionou?'], ['ana', 'Funcionou.']] }),
  TALE('h_flores1', 22, { t: 'Quem comprou flores?', d: 'A Lúcia do salão tem uma fofoca. Vá conversar com ela.', on: 'talk', it: 'lucia', n: 1, lvl: 4, xp: 40, $: 0,
    end: [['lucia', 'Pietro, senta aqui. Vi uma pessoa de cachos comprando um buquê enorme na floricultura hoje cedo...'], ['lucia', '...e ela pediu cartão SEM nome. Misterioso, né?'], ['pietro', 'Pra quem é esse buquê?!'], ['lucia', 'Não sei de nada. Mas eu iria perguntar pra Dona Neide.']] }),
  TALE('h_flores2', 22, { t: 'O mistério do buquê', d: 'Pergunte pra Dona Neide sobre o buquê.', on: 'talk', it: 'neide', n: 1, lvl: 4, pre: 'h_flores1', xp: 80, $: 40,
    end: [['neide', 'Ah, o buquê? A Ana Julia comprou pra ela mesma. Disse que viu uma música dizendo que dá pra se dar flores sozinha.'], ['pietro', 'Ah... ufa. Quer dizer, que bom pra ela!'], ['neide', 'Mas ela também disse que a música é linda e tudo... só que flor que o marido dá tem outro cheiro.'], ['narr', 'Naquela tarde tinha dois buquês na mesa da cozinha. Um que ela comprou. Outro que ele trouxe correndo.'], ['ana', 'Dois buquês?'], ['pietro', 'Um é o seu. O outro é o meu ciúme pedindo desculpa.']] }),
  TALE('h_danca1', 23, { t: 'Grava comigo?', d: 'A Valentina quer filmar vocês pra uma dancinha. Fale com ela na praça.', on: 'talk', it: 'vale', n: 1, lvl: 5, pre: 's_pi5', xp: 40, $: 0,
    end: [['vale', 'Gente, tem uma dancinha que tá bombando. Casal fazendo os passos juntos. Vocês PRECISAM.'], ['pietro', 'Eu não sei dançar.'], ['vale', 'Ninguém sabe. É isso que viraliza. Me encontrem no píer do lago!']] }),
  TALE('h_danca2', 23, { t: 'Viralizou na vila', d: 'Vá ao píer do lago pra gravar a dancinha com o lago de fundo.', on: 'dock', n: 1, lvl: 5, pre: 'h_danca1', xp: 100, $: 60,
    end: [['narr', 'Um, dois, três... a Ana Julia acerta todos os passos. O Pietro acerta nenhum, mas com muita confiança.'], ['vale', 'Já tem 300 curtidas! A Dona Cida comentou "que lindos". O Padre deu like.'], ['ana', 'Você pisou no meu pé quatro vezes.'], ['pietro', 'Cinco. Uma foi de propósito pra você rir.'], ['ana', 'Funcionou.']] }),
  TALE('h_salsicha', 24, { t: 'Au-uuuuu!', d: 'Faça carinho nos cachorros 3 vezes.', on: 'pet', n: 3, lvl: 2, xp: 50, $: 20,
    end: [['narr', 'O Pietro começa a cantarolar. O Paçoca levanta a cabeça... e uiva junto, desafinado e muito orgulhoso.'], ['ana', 'Neco, grava! Salsicha cantando é a coisa mais vista da internet!'], ['pietro', 'Ele canta melhor que eu.'], ['ana', 'Canta. Mas eu só caso com um de vocês dois. Já casei, aliás.'], ['narr', 'O vídeo do Paçoca virou figurinha no grupo da vila. O Seu Zé usa em toda resposta.']] }),
  TALE('h_jantar', 25, { t: 'Jantar de menina', d: 'Prepare um lanche de pão, carne e queijo.', on: 'cook', it: 'paocq', n: 1, lvl: 3, xp: 60, $: 30,
    end: [['ana', 'Hoje é "jantar de menina": um pouquinho de queijo, um pãozinho, umas uvas, tudo num prato bonito. É trend.'], ['pietro', 'Isso é um lanche.'], ['ana', 'É um JANTAR. Com estética.'], ['pietro', 'Então hoje eu faço "jantar de menino": o mesmo lanche, só que três vezes maior.'], ['narr', 'Comeram os dois pratos no sofá. Ela roubou metade do dele. Ele fingiu que não viu.']] })
,
  TALE('h_carta', 26, { t: 'A carta de 16 páginas', d: 'Leia um livro na estante da sala. Tem uma coisa guardada entre as páginas.', on: 'read', n: 1, lvl: 2, xp: 70, $: 20,
    end: [['narr', 'Entre os livros da estante cai um envelope gordo. Dezesseis páginas, frente e verso, na letra do Pietro.'], ['ana', 'Neco... você guardou a carta aqui?'], ['pietro', 'Ela veio junto na mudança. Eu não ia deixar ela pra trás.'], ['ana', 'Eu sei ela quase de cor. Mas ainda leio quando sinto saudade.'], ['pietro', 'Se quiser eu escrevo a parte dois.'], ['ana', 'Quero. Mas dessa vez com 17 páginas, porque eu te amo mais agora.']] }),
  TALE('h_distancia', 27, { t: 'Um ano em ligação', d: 'À noite (depois das 20h), vá ao píer do lago.', on: 'dock', hours: [20, 24], n: 1, lvl: 6, pre: 'e_porta', xp: 120, $: 60,
    end: [['ana', 'Neco, você lembra quanto tempo a gente ficou longe? Cada um numa cidade?'], ['pietro', 'Um ano. Um ano de ligação até dormir, de bom dia por mensagem, de contar os dias.'], ['ana', 'E de você fazendo palhaçada na câmera pra eu parar de chorar de saudade.'], ['pietro', 'Cara de palhaço eu tenho, então aproveitei.'], ['ana', 'Acho que foi por isso que a gente sonhou junto. A gente treinou um ano inteiro dormindo em ligação.'], ['pietro', 'Valeu cada quilômetro. E agora, cada dia perto vale por dois.']] })
);

// ---------- cada um pega o seu: coletáveis e cenas individuais valem por jogador ----------
// W.got[pietro|ana]['tipo:id'] = quando pegou. O que é "em conjunto" (missões coop) continua valendo pros dois.
function gotMine(k) { return !!(W && W.got && W.got[ME] && W.got[ME][k]); }
function setGot(k) { patch({ got: { [ME]: { [k]: now() } } }); }

// momentos do casal (corações): cada um vê o seu
function momentReady(M) { return loveScore() >= M.need && !gotMine('m:' + M.id); }
function playMoment(M) { setGot('m:' + M.id); patch({ moments: { [M.id]: now() } }); playCutscene('m_' + M.id); }

// segredos nas moitas: cada um acha o seu
function secretsN() { return SECRETS.filter(s => gotMine('s:' + s.id)).length; }
function bushAct(key) {
  const sid = SECRET_AT[key], S = SECRETS.find(s => s.id === sid);
  sfx('tap'); burst(player.x, player.y - 30, 'spark', 6);
  if (!S) { toast(pick(BUSH_NOPE)); return; }
  if (gotMine('s:' + S.id)) { toast(S.e + ' Aqui foi onde você achou: ' + S.n); return; }
  setGot('s:' + S.id); patch({ sec: { [S.id]: (W.sec && W.sec[S.id]) || ME } }); addXp(15); earn(20); if (S.fx) S.fx();
  const n = secretsN(); let extra = '';
  if ((S.id === 'chave' && gotMine('s:caixa')) || (S.id === 'caixa' && gotMine('s:chave'))) extra = '<p>🗝️📦 <b>A chavinha abre a caixinha!</b> Dentro tem duas alianças de papel e um bilhete: <i>"Pra sempre começa todo dia."</i></p>';
  if (n === SECRETS.length && !W.flags['secAll_' + ME]) { patch({ love: (W.love || 0) + 3, flags: { ['secAll_' + ME]: 1 } }); earn(300); extra += '<p>💞 <b>Você achou todos os segredos!</b> +R$ 300 e +3 corações.</p>'; celebrate(); }
  const o = CH[CH[ME].other], bothHave = W.got && W.got[CH[ME].other] && W.got[CH[ME].other]['s:' + S.id];
  openModal(S.e + ' Segredo encontrado!', `<p style="font-size:18px;margin-top:0"><b>${esc(S.n)}</b></p><p>${esc(S.d)}</p>${extra}<p style="opacity:.7">Segredos: ${n}/${SECRETS.length}. ${bothHave ? esc(o.name) + ' também já achou esse.' : esc(o.name) + ' ainda não achou esse. Cada um acha o seu!'}</p>`);
}

// páginas do Diário: cada um pega a sua (o diário do casal soma as dos dois)
function pageVisible(P) {
  if (P.gift || gotMine('p:' + P.id)) return false;
  if (P.lvl && level() < P.lvl) return false;
  if (P.pre && !W.done[P.pre]) return false;
  if (P.night && !isNight()) return false;
  return true;
}
function givePage(id, silent) {
  if (gotMine('p:' + id)) return; const P = PAGES.find(p => p.id === id);
  setGot('p:' + id); const first = !W.pages[id]; if (first) patch({ pages: { [id]: ME } });
  addXp(15); sfx('gift'); ev('page', { it: id });
  if (!silent) say([['narr', 'Página do Diário do Sonho: "' + P.t + '"'], ['narr', P.txt]]);
  toast('Diário do Sonho: ' + pagesN() + '/24 páginas');
}

// lembranças escondidas nas viagens: cada um acha a sua
function souvAct(D) {
  if (gotMine('v:' + D.id)) return;
  sfx('gift'); burst(player.x, player.y - 30, 'conf', 18);
  setGot('v:' + D.id); patch({ souv: { [D.souv]: 1 } }); addXp(10);
  say([['narr', 'Você achou: ' + D.souv + '! Vai direto pra estante de lembranças.']], () => ev('souv', { it: D.id }));
}

// cenas de missão que o outro completou: quem não estava junto também assiste depois
function endSeenAll() { return lsGet('endSeen_' + ME, null); }
function endSeenInit() { if (endSeenAll() === null) { const s = {}; for (const id in (W.done || {})) s[id] = 1; lsSet('endSeen_' + ME, s); } }
function endSeenMark(id) { const s = endSeenAll() || {}; s[id] = 1; lsSet('endSeen_' + ME, s); }
let endReplayT = 0;
function endReplayTick() {
  if (!W || !W.done || csOn || paused || dlgOpen() || $('modal').style.display === 'flex' || (typeof TUT !== 'undefined' && TUT)) return;
  if (performance.now() - endReplayT < 2500) return; endReplayT = performance.now();
  if (endSeenAll() === null) { endSeenInit(); return; }
  const seen = endSeenAll(), by = W.doneBy || {};
  const m = MISSIONS.find(q => W.done[q.id] && !seen[q.id] && by[q.id] && by[q.id] !== ME && (q.end || q.cut));
  if (!m) return;
  endSeenMark(m.id);
  const o = CH[by[m.id]] ? CH[by[m.id]].name : 'Seu amor';
  toast('🎬 ' + o + ' viveu "' + m.t + '". Olha como foi!', 3500);
  const after = () => { if (m.cut) playCutscene(m.cut, true); };
  setTimeout(() => { if (m.end) say(m.end.map(([s, x, oo]) => [s || by[m.id], x, oo]), after); else after(); }, 900);
}
setInterval(() => { try { endReplayTick(); houseTourTick(); } catch (e) { } }, 1000);

// ---------- tour rápido da casa e do modo Decorar (cutscene) ----------
function furnAt(id, dy = 0) { const D = FURN_CORE[id]; const [dx, ddy] = furnShift(id); return [D[1] + dx, D[2] + ddy + dy]; }
CUTS.casaTour = function () {
  const H = MAPS.house; const [bx, by] = furnAt('c_bed', 30); const { P, A } = coupleActors(bx, by, { dir: 0 });
  const sc = mapScene(H, [P, A], { bg: '#1b1020' });
  const stop = (id, sp, txt, z = 2.4, dy = -10) => ({ sp, txt, minT: .6, enter: () => { const [x, y] = furnAt(id); P.x = x + 22; A.x = x - 22; P.y = A.y = y + 30; P.dir = A.dir = 0; CS.target = [x, y + dy, z]; }, upd: () => { const t = CS.target; camTo(t[0], t[1], t[2], .06); } });
  return [
    { enter: () => { useScene(sc); camSet(H.w * TS / 2, H.h * TS / 2, 1); CS.fade = 1; CS.fadeTo = 0; }, big: 'Tour da casa', auto: 2.5, minT: 1 },
    stop('c_bed', 'ana', 'Aqui é o quarto. Na cama dá pra dormir e passar a noite (e tem cena especial à noite, os dois juntos).'),
    stop('c_closet', 'pietro', 'O closet! Aqui você troca de roupa e salva até 8 looks.'),
    stop('c_tub', 'narr', 'O banheiro. Ninguém vai olhar, prometo.'),
    stop('c_easel', 'ana', 'O ateliê: no cavalete a gente pinta quadros pra pendurar na parede.'),
    stop('c_pc', 'pietro', 'Home office: dá pra trabalhar no computador e ganhar um dinheirinho.'),
    stop('c_tv', 'pietro', 'A TV da sala: videogame, F1 e filme com pipoca.'),
    stop('c_books', 'ana', 'A estante: ler um livro conta pras missões (e tem coisa guardada entre as páginas...).'),
    stop('c_stove', 'ana', 'A cozinha! No fogão a gente cozinha: sushi, bolo, churrasco, omelete...'),
    stop('c_table', 'pietro', 'E na mesa a gente come junto. Comer juntinho dá coração pro casal.'),
    { sp: 'narr', txt: 'Quer mudar tudo de lugar? Toque em 🛋 Decorar aqui dentro de casa. Pra rever este tour: Menu → 🏠 Tour da casa.', minT: .6, upd: () => camTo(H.w * TS / 2, H.h * TS / 2, 1.1, .05) }
  ];
};
CUTS.decoTour = function () {
  const H = MAPS.house; const [sx, sy] = furnAt('c_sofa'); const { P, A } = coupleActors(sx, sy + 34, { dir: 0 });
  const sc = mapScene(H, [P, A], { bg: '#1b1020' });
  const at = (id, z, txt, sp = 'narr') => ({ sp, txt, minT: .6, enter: () => { const [x, y] = furnAt(id); CS.target = [x, y - 10, z]; }, upd: () => { const t = CS.target; camTo(t[0], t[1], t[2], .06); } });
  return [
    { enter: () => { useScene(sc); camSet(sx, sy, 1.4); CS.fade = 1; CS.fadeTo = 0; }, big: 'Como decorar a casa', auto: 2.5, minT: 1 },
    at('c_sofa', 2.6, 'Toque num móvel pra escolher. Aparece: ✋ Mover, ↔ Espelhar, 📦 Guardar, 💰 Vender e ↩ Lugar original.'),
    at('c_rug', 2.2, 'Com ✋ Mover, arraste o móvel com o dedo (ou o mouse) e toque em ✔ Colocar.'),
    at('c_xmas', 2.2, 'Embaixo fica a loja de móveis: escolha um, ponha onde quiser e toque em ✔ Comprar.'),
    at('c_bed', 1.6, 'Cada cômodo bem montado dá estrelas pra casa ⭐. Mais estrelas, mais bonito o lar de vocês.', 'ana'),
    { sp: 'pietro', txt: 'Não tem como estragar: ↩ Lugar original volta tudo como era. Quando terminar, toque em ✔ Pronto.', minT: .6, upd: () => camTo(H.w * TS / 2, H.h * TS / 2, 1.1, .05) }
  ];
};
function houseTourTick() {
  if (!W || !curMap || curMap.id !== 'house' || csOn || paused || dlgOpen() || (typeof TUT !== 'undefined' && TUT)) return;
  if (!gotMine('t:casa')) { setGot('t:casa'); playCutscene('casaTour'); }
}
{ const _openDeco = openDeco; openDeco = function () { if (!gotMine('t:deco') && !csOn) { setGot('t:deco'); playCutscene('decoTour'); if (CS) CS.restore.push(() => setTimeout(() => _openDeco(), 300)); return; } return _openDeco(); }; }

// ---------- gracinhas: falas curtas e engraçadas nos hobbies (estilo "Pietro tentou passar rímel") ----------
const QUIPS = {
  make: { pietro: ['Pietro testou o batom da Ana Julia. Ficou parecendo que comeu açaí.', 'Pietro fez o delineado. Um olho de gatinho, o outro de cachorro.', 'Pietro passou blush. Agora parece que correu uma maratona.'], ana: ['Ana Julia fez a make em 3 minutos. O Pietro ainda tá procurando a chave do carro.', 'Delineado perfeito de primeira. Talento ou bruxaria?'] },
  churras: { pietro: ['Pietro virou a carne 47 vezes. Tá "selando".', 'Pietro de avental: "deixa comigo". A picanha agradece.', 'Pietro explicou o ponto da carne pra ninguém por 10 minutos.'], ana: ['Ana Julia roubou a primeira linguiça da grelha. Tradição é tradição.', 'Ana Julia: "tá pronto?" Pietro: "mais cinco minutinhos." (Spoiler: não eram cinco.)'] },
  ler: { pietro: ['Pietro leu duas páginas e dormiu com o livro na cara.', 'Pietro leu o manual da geladeira inteiro. Por diversão.'], ana: ['Ana Julia chorou no capítulo 12. De novo. Ela já sabia o que ia acontecer.', 'Ana Julia sublinhou o livro inteiro. Tudo é importante.'] },
  tv: { pietro: ['Pietro perdeu e disse que o controle tava com defeito.', 'Pietro: "só mais uma partida." Já são onze.'], ana: ['Ana Julia ganhou apertando todos os botões ao mesmo tempo. Funciona.', 'Ana Julia comemorou a vitória dançando na frente da TV.'] },
  f1: { pietro: ['Pietro gritou com o piloto como se ele pudesse ouvir.', 'Pietro explicou a estratégia de pneus pro Paçoca. O Paçoca concordou.'], ana: ['Ana Julia torceu pro carro mais bonito. Ele ganhou. Pietro está em choque.', 'Ana Julia dormiu na volta 12 e acordou no pódio. Melhor jeito de ver F1.'] },
  filme: { pietro: ['Pietro dormiu antes da abertura terminar.', 'Pietro adivinhou o final em 5 minutos e falou em voz alta. Foi expulso do sofá.'], ana: ['Ana Julia pausou o filme 9 vezes pra comentar.', 'Ana Julia comeu a pipoca toda antes do filme começar.'] },
  sofa: { pietro: ['Pietro deitou "só cinco minutinhos". Acordou com o Paçoca em cima.', 'Pietro dormiu sentado e ainda jura que tava acordado.'], ana: ['Ana Julia se enrolou no cobertor igual um burrito.', 'Ana Julia pegou o lado bom do sofá. Pietro nem tentou.'] },
  piano: { pietro: ['Pietro tocou "Parabéns pra você". Errado, mas com emoção.', 'Pietro tocou uma música. O Paçoca uivou junto, por solidariedade.'], ana: ['Ana Julia tocou uma música bonita. O Pietro fingiu que tinha cisco no olho.'] },
  vitrola: { pietro: ['Pietro dançou sertanejo com passos de forró. Ninguém percebeu.', 'Pietro fez o passinho do TikTok. Errou todos com muita confiança.'], ana: ['Ana Julia cantou tão alto que a vizinhança inteira sabe a letra agora.'] },
  banho: { pietro: ['Pietro cantou no chuveiro. O galo respondeu.', 'Pietro usou o xampu caro da Ana Julia. Ninguém pode saber.'], ana: ['Ana Julia ficou 40 minutos no banho. A caixa d\'água pediu socorro.'] },
  aquario: { pietro: ['Pietro deu nome pros peixinhos: Hamilton, Senna e Verstappen.'], ana: ['Ana Julia jura que o peixinho laranja olha pra ela com carinho.'] },
  balanco: { pietro: ['Pietro balançou tão alto que perdeu um chinelo.'], ana: ['Ana Julia pediu pra empurrar "mais alto!". Depois: "não, para, para!".'] },
  igreja: { pietro: ['Pietro cantou o hino um tom acima. Com muita fé.'], ana: ['Ana Julia rezou pela família, pelos amigos e pra o Pietro parar de deixar a toalha na cama.'] },
  abraco: { pietro: ['Abraço de urso. A Ana Julia ficou com os óculos na testa.'], ana: ['Abraço apertado. O Pietro fingiu que quebrou uma costela.'] },
  beijo: { pietro: ['Beijinho! O Paçoca ficou com ciúme e se meteu no meio.'], ana: ['Beijinho na bochecha. O Pietro ficou vermelho igual tomate.'] }
};
{ const _hobby = hobby; hobby = function (k, txt, xp) { const q = QUIPS[k] && QUIPS[k][ME]; if (q && q.length && Math.random() < .6) txt = pick(q); return _hobby(k, txt, xp); }; }
