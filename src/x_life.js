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
  { id: 'bilhete', e: '💌', n: 'Bilhete do Neco', d: '"Piquituxa, se você achou isso, me deve um beijo. Assinado: Neco."' },
  { id: 'brig', e: '🍫', n: 'Brigadeiro escondido', d: 'Alguém guardou pra mais tarde. O mais tarde chegou. (Foi pra mochila!)', fx: () => { if (IT.brigadeiro) invAdd('brigadeiro', 1); } },
  { id: 'foto', e: '📸', n: 'Foto 3x4 dos dois', d: 'Os dois fazendo careta na cabine de fotos. A melhor foto da história.' },
  { id: 'balao', e: '🎈', n: 'Balão de festa', d: 'Sobrou de um aniversário. Ainda dá pra ler, de caneta: "te amo mais".' },
  { id: 'halter', e: '🏋️', n: 'Halter de 1 kg', d: 'Alguém desistiu do treino bem aqui. (Não foi a Ana Julia. Ou foi?)' },
  { id: 'chave', e: '🗝️', n: 'Chavinha com coração', d: 'Uma chave pequenininha com um coração gravado. Abre alguma coisa... mas o quê?' },
  { id: 'caixa', e: '📦', n: 'Caixinha trancada', d: 'Tem um cadeado em forma de coração. Sem a chave, não abre.' }
];
const SECRET_AT = { farm0: 'meia', farm1: 'f1', farm2: 'chave', farm3: 'oculos', farm4: 'bilhete', town0: 'foto', town1: 'brig', town3: 'balao', town5: 'halter', town7: 'caixa' };
const BUSH_NOPE = ['Só folhas... e uma joaninha. 🐞', 'Nada aqui. Mas a moita agradece o carinho.', 'Um grilo pulou na sua cara. Nada além disso.', 'Tinha uma borboleta dormindo. Ela foi embora ofendida.'];
function secretsN() { return SECRETS.filter(s => W.sec && W.sec[s.id]).length; }
function bushAct(key) {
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
const GUIDE_LABEL = { church: /^Igreja/, fish: /^Pescar/, dock: /^Píer|^Gazebo/, volley: /^Quadra/, soccer: /^Quadra/, cook: /^Fogão/, gift: /^Caixa de correio/, tv: /^TV/, cinema: /^Cinema/, sleep: /^Cama$/, paint: /^Cavalete/, craft: /^Bancada/, sell: /^Caixa de vendas/, trip: /^Estação de viagens/, milk: /^Vaca/, eggs: /^Galinheiro/, expo: /^Galeria/, read: /^Ler um livro|^Estante de livros/, request: /^Quadro de pedidos/, decor: /^Casa & Decor/, adopt: /^Pet Shop/, clock: /^Relógio/, door: /^Porta misteriosa/, plant: /^Canteiro/, harvest: /^Canteiro/, weed: /^Cortar o mato/, pet: /^Casinha dos cachorros/, party: /^Sofá/, gym: /^Academia/, clue: /^Pegadas/ };
function guideTarget(m) {
  if (!m) return null;
  if (m.on === 'talk' && m.it && NPCS[m.it]) { const N = NPCS[m.it]; return { map: N.map, x: tc(N.x), y: tc(N.y) }; }
  let re = GUIDE_LABEL[m.on];
  if (m.on === 'job') re = ME === 'ana' ? /^Mesa de advocacia/ : /^Computador/;
  if (!re) return null;
  for (const id of ['farm', 'town', 'house']) { const M = MAPS[id]; if (!M) continue; for (const o of M.objs) if (typeof o.label === 'string' && re.test(o.label)) { const d = o.dyn ? o.dyn() : o; return { map: id, x: d.x, y: d.y }; } }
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
    const next = MISSIONS.filter(m => m.ch > 0 && !W.done[m.id] && (!m.after || W.after) && !(m.pre && !W.done[m.pre]) && !(m.pres && !m.pres.every(p => W.done[p]))).sort((a, b) => (a.lvl || 1) - (b.lvl || 1) || a.ch - b.ch)[0];
    if (!next) h += 'Vocês viram toda a história até aqui! Continuem cuidando do sítio, viajando e achando os segredos nas moitas.';
    else if (next.lvl && level() < next.lvl) h += `O próximo capítulo (<b>${esc(CHAPTERS[next.ch] || '')}</b>) começa no <b>nível ${next.lvl}</b>. Pra subir: plantem e colham, vendam na caixa de vendas, façam as encomendas do 📋 Quadro de pedidos na vila, as missões do dia e treinem na academia.`;
    else if (next.month !== undefined && gameClock().m !== next.month) { const c = gameClock(); const mm = (next.month - c.m + 12) % 12; h += `A próxima parte (<b>${esc(next.t)}</b>) acontece em <b>${MONTHS[next.month]}</b> no calendário do jogo, daqui a uns ${mm} ${mm === 1 ? 'mês' : 'meses'} (cada mês do jogo dura 7 dias). Enquanto isso, aproveitem as outras missões.`; }
    else h += `Próximo: <b>${esc(next.t)}</b>. ${esc(next.d)}`;
  }
  return h + '</div>';
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-guide]'); if (b) guideStart(b.dataset.guide); });
