// ===================== v14.4: torneio de pesca, luau na praia, conquistas novas =====================
// ---------- torneio do Seu Bené: o maior peixe do dia vale prêmio ----------
{ const _sh2 = statHook; statHook = function (on, d) { _sh2(on, d); if (on === 'fish' && d && d.cm) try { torFish(d.it, d.cm); } catch (e) { } if (on === 'shell') try { stat('shell'); } catch (e) { } }; }
function torDay() { return gameClock().dayN; }
function torFish(it, cm) { const t = W.tor || {}, day = torDay(), me = (t.d === day && t[ME]) || null; if (!me || cm > me.cm) patch({ tor: { d: day, [ME]: { f: it, cm } } }); if (t.d !== day) patch({ tor: { [CH[ME].other]: null } }); }
function openTorneio() {
  const t = W.tor || {}, day = torDay(), other = CH[ME].other;
  const row = c => { const r = t.d === day && t[c]; return `<div class="ms"><h4>${esc(CH[c].name)}</h4><div>${r ? esc(IT[r.f].n) + ' · <b>' + r.cm + ' cm</b>' : 'Ainda não pescou hoje'}</div></div>`; };
  const mine = t.d === day && t[ME], claimed = W.flags['torc_' + ME + '_' + day];
  const lead = (t.d === day && t[ME] && t[other]) ? (t[ME].cm === t[other].cm ? 'Empate! O Seu Bené tá roendo as unhas.' : (t[ME].cm > t[other].cm ? CH[ME].name : CH[other].name) + ' tá na frente!') : 'Quem pescar o maior peixe hoje leva o troféu de madeira do Seu Bené.';
  const b = openModal('🏆 Torneio do Seu Bené', `<p style="margin-top:0">Todo dia tem torneio: vale o maior peixe (em cm) que cada um pescar, no lago ou no mar. Entregue o seu ao Seu Bené pra ganhar o prêmio do dia.</p>${row('pietro')}${row('ana')}<p><b>${esc(lead)}</b></p><div class="row">${mine && !claimed ? `<button class="pri" id="torGo">Entregar meu peixe (R$ ${Math.round(mine.cm * 2.5)})</button>` : `<button disabled>${claimed ? 'Prêmio de hoje já recebido' : 'Pesque algo primeiro'}</button>`}<button id="torX">Fechar</button></div>`);
  $('torX').onclick = closeModal;
  if ($('torGo')) $('torGo').onclick = () => {
    const win = !(t.d === day && t[other]) || t[ME].cm >= t[other].cm, $v = Math.round(t[ME].cm * 2.5) + (win ? 60 : 0);
    patch({ flags: { ['torc_' + ME + '_' + day]: 1 } }); earn($v); addXp(15); sfx('win'); closeModal(); stat('torneio');
    say([['bene', win ? pick(['Olha o tamanho disso! Hoje o troféu é seu!', 'Esse aí eu nunca pesquei nem em sonho. Campeão do dia!']) : pick(['Bonito! Mas hoje ' + CH[other].name + ' tá na frente, hein.', 'Tá bom, tá bom... mas amanhã tem revanche!'])], ['narr', '+R$ ' + $v + (win ? ' (com bônus de campeão do dia)' : '')]]);
  };
}

// ---------- luau na praia: à noite, os dois juntos ----------
function luauAct() {
  const h = gameClock().hour; if (h < 19) { toast('O luau começa quando escurece (depois das 19h). A fogueira tá esperando!'); return; }
  const tog = partnerNear(5); ev('luau', {});
  if (!tog) { hobby('luau', 'A fogueira tá linda, o violão tá tocando... mas luau sem ' + CH[CH[ME].other].name + ' não tem graça.', 5); return; }
  const k = 'luau_' + gameClock().dayN; if (!W.flags[k]) { patch({ flags: { [k]: 1 } }); addLove(1); }
  if (!gotMine('t:luau')) { setGot('t:luau'); playCutscene('luau'); return; }
  burst(player.x, player.y - 40, 'heart', 10); hobby('luau2', pick(['Marshmallow na fogueira. O do Pietro pegou fogo. Ele comeu assim mesmo.', 'O Guto tocou violão e a praia inteira cantou junto.', 'Vocês contaram estrelas cadentes. A Ana Julia viu três. O Pietro jura que viu cinco.']), 15);
}
function drawBonfire(g, x, y, t) {
  softShadow(g, x, y, 26, 6, .25); for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y - 2); g.rotate(-.9 + i * .45); R_(g, -18, -3, 36, 6, '#6d4c41'); g.restore(); }
  const n = isNight(); if (!n) return;
  for (let i = 0; i < 6; i++) { const k = (t * 1.6 + i * .17) % 1, fx = x + Math.sin(t * 5 + i * 2) * 6, fy = y - 6 - k * 34; g.globalAlpha = 1 - k; g.fillStyle = i % 2 ? '#ffb300' : '#ff5722'; g.beginPath(); g.arc(fx, fy, 9 * (1 - k) + 2, 0, 7); g.fill(); } g.globalAlpha = 1;
}
{ const _bb = buildBeach; buildBeach = function () { const m = _bb();
  addObj(m, { x: tc(40), y: tc(17) + 10, box: [30, 10], label: 'Fogueira do luau', act: () => luauAct(), r: 40, draw: (g, t) => drawBonfire(g, tc(40), tc(17) + 10, t) });
  m.lights.push([tc(40), tc(17)]);
  addObj(m, { x: tc(47), y: tc(22) + 6, box: [30, 10], label: 'Quadro do torneio do Seu Bené', act: () => openTorneio(), r: 32, draw: g => { R_(g, tc(47) - 2, tc(22) - 30, 4, 34, '#6d4c41'); R_(g, tc(47) - 22, tc(22) - 36, 44, 22, '#d7b46a'); g.font = '700 7px Fredoka'; g.textAlign = 'center'; g.fillStyle = '#3e2723'; g.fillText('TORNEIO', tc(47), tc(22) - 26); g.fillText('🏆', tc(47), tc(22) - 17); } });
  return m; }; }
CUTS.luau = () => longScene([
  { map: 'praia', at: [tc(40), tc(18)], night: 1, sit: 1, npcs: ['guto', 'marina'], big: '🔥 Luau na praia', lines: [
    ['narr', 'Noite na Praia da Aurora. Uma fogueira acesa na areia, um violão e a lua refletindo no mar.'], ['guto', 'Chegaram os pombinhos! Senta aí, que o luau só começa com casal.'], ['marina', 'Hoje não tem bandeira vermelha. Só estrela.'],
    ['ana', 'Neco, olha o céu. Dá pra ver a Via Láctea.'], ['pietro', 'E dá pra ver o farol do lago lá longe, piscando.'], ['ana', 'Ele tá dando boa noite.']] },
  { map: 'praia', at: [tc(40), tc(18)], night: 1, sit: 1, z: 2.9, lines: [
    ['guto', 'Pedido da casa: alguém escolhe a próxima música.'], ['ana', 'Uma bem romântica.'], ['pietro', 'Uma que eu consiga cantar sem desafinar.'], ['guto', 'Pietro, essa música não existe.'],
    ['narr', 'A praia inteira riu. O Pietro cantou mesmo assim, desafinado e feliz.'], ['ana', 'Você é muito bobo.'], ['pietro', 'O seu bobo.'],
    ['narr', 'Uma estrela cadente cortou o céu. Os dois fizeram o mesmo pedido, sem combinar.'], ['narr', 'Dica: o luau acontece toda noite. Juntos, rende um coração pro casal por dia.']] }]);
MISSIONS.push({ id: 'pr_8', ch: 33, who: 'coop', near: 1, t: 'Luau', d: 'À noite (depois das 19h), os dois juntos na fogueira da praia.', on: 'luau', hours: [19, 24], n: 1, lvl: 2, xp: 150, $: 80, pre: 'pr_1' });

// ---------- conquistas novas ----------
ACH.push(
  { id: 'p1', t: 'Pé na areia', d: 'Ache 15 conchas na praia.', ok: () => ((W.st || {}).shell || 0) >= 15, $: 250 },
  { id: 'p2', t: 'Campeões do Seu Bené', d: 'Entregue 7 peixes no torneio de pesca.', ok: () => ((W.st || {}).torneio || 0) >= 7, $: 400 },
  { id: 'f4', t: 'Lago e mar', d: 'Pesque todas as 12 espécies (lago e mar).', ok: () => fishSpecies() >= 12, $: 1500 },
  { id: 'v4', t: 'Passaporte cheio', d: 'Visitem os 10 destinos pelo mundo.', ok: () => DEST.every(D => (W.trips || {})[D.id]), $: 1500 },
  { id: 'h4', t: 'Sítio que sustenta a história', d: 'Entreguem todas as 8 safras da história.', ok: () => SAFRAS.every(s => W.done[s[1]]), $: 1200 },
  { id: 'l9', t: 'Pra sempre', d: 'Cheguem ao laço máximo do casal.', ok: () => lacoIdx() >= LACO.length - 1, $: 2000 }
);
