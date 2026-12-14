// ===================== MINIGAMES =====================
let miniOn = false, MG = null; const mg = $('mcv').getContext('2d');
function startMini(obj) { MG = obj; miniOn = true; paused = true; $('mini').style.display = 'flex'; $('miniAct').textContent = obj.btn || 'Ação (espaço)'; let last = performance.now(); const loop = (t) => { if (!miniOn || MG !== obj) return; const dt = Math.min(.05, (t - last) / 1000); last = t; obj.upd(dt); obj.draw(mg); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
function miniPress() { if (MG && MG.press) MG.press(); }
function miniQuit() { miniOn = false; MG = null; $('mini').style.display = 'none'; paused = dlgOpen() || $('modal').style.display === 'flex'; }
$('miniAct').onclick = () => miniPress(); $('miniQuit').onclick = () => miniQuit();
$('mcv').addEventListener('pointerdown', () => miniPress());
function miniText(g, s, x, y, sz = 28, c = '#fff') { g.font = `700 ${sz}px Fredoka`; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.5)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }

// ---------- pesca ----------
function startFishing() {
  const night = isNight();
  const S = { t: 0, pos: 0, dir: 1, speed: 1.1, zone: rnd(.25, .7), zw: .16, hits: 0, miss: 0, msg: 'Aperte quando a agulha estiver no verde!', done: false, bob: 0 };
  startMini({
    btn: 'Fisgar!',
    upd(dt) { S.t += dt; if (S.done) return; S.pos += S.dir * S.speed * dt; if (S.pos > 1) { S.pos = 1; S.dir = -1; } if (S.pos < 0) { S.pos = 0; S.dir = 1; } },
    press() {
      if (S.done) { miniQuit(); return; }
      if (S.pos > S.zone && S.pos < S.zone + S.zw) { S.hits++; sfx('tap'); S.msg = 'Boa! ' + S.hits + '/3'; S.zone = rnd(.1, .75); S.speed += .35; S.zw *= .9; }
      else { S.miss++; sfx('bad'); S.msg = 'Escapou um pouco... ' + (3 - S.miss) + ' chances'; }
      if (S.hits >= 3) {
        let fish = 'peixe'; const r = Math.random();
        if (night && W.done.e_gato && (!W.done.e_peixe || r < .08)) fish = 'peixelua'; else if (r < .22) fish = 'dourado';
        invAdd(fish, 1); addXp(fish === 'peixe' ? 6 : 20); sfx('fish'); S.msg = 'Pegou: ' + IT[fish].n + '!'; S.fish = fish; S.done = true; ev('fish', { it: fish });
      } else if (S.miss >= 3) { S.msg = 'O peixe fugiu! Tente de novo.'; S.done = true; }
    },
    draw(g) {
      const gr = g.createLinearGradient(0, 0, 0, 480); if (night) { gr.addColorStop(0, '#0b1433'); gr.addColorStop(1, '#2a3a7a'); } else { gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(.5, '#8ec5ff'); gr.addColorStop(1, '#3a9ad9'); }
      g.fillStyle = gr; g.fillRect(0, 0, 640, 480);
      if (night) { for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (.4 + hash(i, 1) * .6) + ')'; g.fillRect(hash(i, 2) * 640, hash(i, 3) * 200, 2, 2); } g.fillStyle = '#fff8d0'; circ(g, 520, 80, 30); g.fill(); }
      g.fillStyle = '#2f7d4a'; g.beginPath(); g.moveTo(0, 230); for (let x = 0; x <= 640; x += 40) g.lineTo(x, 210 + Math.sin(x * .02) * 18); g.lineTo(640, 250); g.lineTo(0, 250); g.fill();
      g.fillStyle = night ? '#1d3f7a' : '#3a9ad9'; g.fillRect(0, 240, 640, 240);
      for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect((i * 70 + S.t * 30) % 680 - 20, 280 + (i % 4) * 40, 40, 3); }
      const bx = 380, by = 300 + Math.sin(S.t * 4) * 4; g.strokeStyle = '#ddd'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(120, 120); g.quadraticCurveTo(250, 140, bx, by); g.stroke();
      g.fillStyle = '#e53935'; circ(g, bx, by, 8); g.fill(); g.fillStyle = '#fff'; g.fillRect(bx - 8, by - 2, 16, 4);
      g.save(); g.translate(110, 360); g.scale(3, 3); drawChar(g, 0, 0, LOOKS[ME], 2, S.t, false, HEIGHT[ME]); g.restore();
      g.strokeStyle = '#7a5134'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 260); g.lineTo(120, 120); g.stroke();
      // barra
      g.fillStyle = 'rgba(0,0,0,.5)'; rr(g, 70, 400, 500, 36, 18); g.fill(); g.fillStyle = '#7bd65a'; g.fillRect(80 + S.zone * 480, 406, S.zw * 480, 24);
      g.fillStyle = '#ffcc33'; g.fillRect(80 + S.pos * 480 - 3, 398, 6, 40);
      miniText(g, S.msg, 320, 60, 26);
      if (S.fish) { drawIcon(g, S.fish, 320, 160, 90); miniText(g, 'Toque pra sair', 320, 380, 20, '#ffcc33'); }
    }
  });
}

// ---------- vôlei ----------
function startVolley() {
  const hardM = MISSIONS.find(m => m.id === 's_pi3'), hard = ME === 'ana' && missionVisible(hardM);
  const rival = hard ? 'Valentina' : 'Marcos';
  const S = { t: 0, me: 0, op: 0, ph: 0, side: 1, msg: hard ? 'Duelo contra a Valentina! Primeiro a 5.' : 'Vôlei contra o Marcos! Primeiro a 5.', done: false, hitWin: false, bx: 0, by: 0, cool: 1 };
  const serve = () => { S.ph = 0; S.side = 1; S.hitWin = false; S.speed = hard ? .85 : .7; };
  serve();
  startMini({
    btn: 'Cortar!',
    upd(dt) {
      S.t += dt; if (S.done) return; if (S.cool > 0) { S.cool -= dt; return; }
      S.ph += dt * S.speed;
      // side 1: bola vindo do rival pro jogador; side -1: indo pro rival
      if (S.side === 1) { S.bx = lerp(520, 140, S.ph); S.by = 330 - Math.sin(S.ph * Math.PI) * 240; if (S.ph > 1.08) { S.op++; S.msg = 'Ponto de ' + rival + '!'; sfx('bad'); next(); } }
      else { S.bx = lerp(140, 520, S.ph); S.by = 300 - Math.sin(S.ph * Math.PI) * 240; if (S.ph >= 1) { if (Math.random() < (hard ? .32 : .42)) { S.me++; S.msg = 'Ponto seu!'; sfx('coin'); next(); } else { S.side = 1; S.ph = 0; S.speed += .05; } } }
    },
    press() {
      if (S.done) { miniQuit(); return; }
      if (S.side === 1 && S.ph > .78 && S.ph < 1.05) { S.side = -1; S.ph = 0; sfx('tap'); S.msg = pick(['Que corte!', 'Defendeu!', 'Na linha!']); }
      else if (S.side === 1) { S.msg = 'Cedo demais!'; }
    },
    draw(g) {
      const gr = g.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, '#8ec5ff'); gr.addColorStop(1, '#ffe0b0'); g.fillStyle = gr; g.fillRect(0, 0, 640, 480);
      g.fillStyle = '#f1d9a0'; g.fillRect(0, 360, 640, 120); g.fillStyle = '#e2c487'; for (let i = 0; i < 30; i++) g.fillRect(hash(i, 4) * 640, 370 + hash(i, 5) * 100, 3, 2);
      g.fillStyle = '#ddd'; g.fillRect(318, 230, 4, 140); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(300, 230, 40, 3); for (let i = 0; i < 6; i++) g.fillRect(300, 236 + i * 10, 40, 1.5);
      g.save(); g.translate(120, 380); g.scale(3, 3); drawChar(g, 0, 0, LOOKS[ME], 2, S.t, false, HEIGHT[ME]); g.restore();
      const rl = hard ? NPCS.vale.look : NPCS.marcos.look; g.save(); g.translate(540, 380); g.scale(3, 3); drawChar(g, 0, 0, Object.assign({}, DEFLOOK.pietro, rl), 1, S.t + 2, false, 1); g.restore();
      if (S.cool <= 0 || S.done) { g.fillStyle = '#ffd54a'; circ(g, S.bx, S.by, 12); g.fill(); g.strokeStyle = '#3b82f6'; g.lineWidth = 2; g.beginPath(); g.arc(S.bx - 10, S.by, 12, -.8, .8); g.stroke(); }
      if (S.side === 1 && S.ph > .78 && S.ph < 1.05) { g.strokeStyle = '#7bd65a'; g.lineWidth = 4; circ(g, S.bx, S.by, 20); g.stroke(); }
      miniText(g, CH[ME].nick + ' ' + S.me + ' x ' + S.op + ' ' + rival, 320, 50, 30); miniText(g, S.msg, 320, 90, 22, '#ffcc33');
    }
  });
  function next() {
    if (S.me >= 5 || S.op >= 5) { S.done = true; const win = S.me >= 5; S.msg = win ? 'VITÓRIA! Toque pra sair' : 'Derrota... Toque pra sair'; if (win) { sfx('win'); addXp(hard ? 20 : 10); ev('volley', { hard }); } return; }
    S.cool = 1; serve();
  }
}

// ---------- pênaltis ----------
function startSoccer() {
  const S = { t: 0, aim: .5, dir: 1, shot: 0, goals: 0, msg: 'Aperte pra chutar! 5 cobranças, faça 3 gols.', anim: 0, res: '', kx: .5, done: false, ballT: 0, target: .5 };
  startMini({
    btn: 'Chutar!',
    upd(dt) { S.t += dt; if (S.anim > 0) { S.anim -= dt; S.ballT = Math.min(1, S.ballT + dt * 2.5); if (S.anim <= 0) { if (S.shot >= 5) { S.done = true; const win = S.goals >= 3; S.msg = (win ? 'Ganhou! ' : 'Perdeu... ') + S.goals + ' gols. Toque pra sair'; if (win) { sfx('win'); addXp(10); ev('soccer', {}); } } else { S.msg = 'Próxima cobrança'; S.ballT = 0; S.kx = .5; } } return; } if (S.done) return; S.aim += S.dir * dt * (1 + S.shot * .25); if (S.aim > 1) { S.aim = 1; S.dir = -1; } if (S.aim < 0) { S.aim = 0; S.dir = 1; } },
    press() { if (S.done) { miniQuit(); return; } if (S.anim > 0) return; S.shot++; S.target = S.aim; S.kx = pick([.15, .5, .85]); const gol = Math.abs(S.kx - S.aim) > .22; if (gol) { S.goals++; sfx('coin'); S.msg = 'GOOOL!'; } else { sfx('bad'); S.msg = 'Defendeu!'; } S.anim = 1.1; },
    draw(g) {
      g.fillStyle = '#3e9a3a'; g.fillRect(0, 0, 640, 480); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#43a047' : '#3e9a3a'; g.fillRect(0, i * 60, 640, 60); }
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(160, 80, 320, 140); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(160 + i * 20, 80); g.lineTo(160 + i * 20, 220); g.stroke(); } for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(160, 80 + j * 20); g.lineTo(480, 80 + j * 20); g.stroke(); }
      const kx = 160 + (S.anim > 0 ? S.kx : .5 + Math.sin(S.t * 2) * .05) * 320; g.save(); g.translate(kx, 220); g.scale(2.6, 2.6); drawChar(g, 0, 0, Object.assign({}, DEFLOOK.pietro, NPCS.marcos.look, { top: 'moletom', topC: '#f97316' }), 0, S.t, false, 1); g.restore();
      const tx = 160 + S.target * 320, ty = 140; const bx = S.anim > 0 ? lerp(320, tx, S.ballT) : 320, by = S.anim > 0 ? lerp(420, ty, S.ballT) : 420;
      g.fillStyle = '#fff'; circ(g, bx, by, 12 - S.ballT * 4); g.fill(); g.fillStyle = '#222'; circ(g, bx, by, 4); g.fill();
      if (!S.anim && !S.done) { g.fillStyle = 'rgba(255,204,51,.9)'; g.beginPath(); g.moveTo(160 + S.aim * 320, 236); g.lineTo(150 + S.aim * 320, 256); g.lineTo(170 + S.aim * 320, 256); g.fill(); }
      miniText(g, 'Gols: ' + S.goals + ' · Cobrança ' + Math.min(5, S.shot + (S.anim > 0 ? 0 : 1)) + '/5', 320, 300, 26); miniText(g, S.msg, 320, 340, 24, '#ffcc33');
    }
  });
}

// ---------- trabalho: programar (Neco) ----------
function startCodeGame() {
  const A = ['↑', '↓', '←', '→'], K = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
  const seq = Array.from({ length: 6 + Math.min(4, Math.floor(level() / 3)) }, () => pick(A)); let i = 0, t0 = now(), over = false;
  const b = openModal('Programando no home office', `<p style="margin-top:0">Pietro precisa terminar o código antes do deploy! Repita a sequência (setas do teclado ou botões) em 10 segundos.</p><div id="cseq" style="font-size:40px;letter-spacing:8px;text-align:center"></div><div id="ctime" style="text-align:center"></div><div class="row" style="justify-content:center;margin-top:10px">${A.map(a => `<button data-a="${a}" style="font-size:26px;min-width:64px">${a}</button>`).join('')}</div>`);
  const show = () => { $('cseq').innerHTML = seq.map((s, k) => `<span style="color:${k < i ? '#7bd65a' : k === i ? '#ffcc33' : '#fff'}">${s}</span>`).join(''); };
  const press = a => { if (over) return; if (a === seq[i]) { i++; sfx('tap'); show(); if (i >= seq.length) { over = true; closeModal(); toast('Deploy feito! Bug nenhum.'); jobPay(true); } } else { over = true; closeModal(); sfx('bad'); toast('Erro de compilação!'); jobPay(false); } };
  b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => press(x.dataset.a));
  const kh = e => { if (K[e.key]) { e.preventDefault(); e.stopPropagation(); press(K[e.key]); } }; addEventListener('keydown', kh, true);
  const tick = () => { if (over || $('modal').style.display !== 'flex') { removeEventListener('keydown', kh, true); return; } const l = 10 - (now() - t0) / 1000; $('ctime').textContent = 'Tempo: ' + l.toFixed(1) + 's'; if (l <= 0) { over = true; closeModal(); toast('O tempo acabou!'); jobPay(false); removeEventListener('keydown', kh, true); return; } requestAnimationFrame(tick); };
  show(); tick();
}
// ---------- trabalho: advocacia (Piquituxa) ----------
const CASES = [
  ['A vizinha diz que a galinha do Seu Jorge invade o quintal e come as couves dela.', ['Pedir que ele ajuste a cerca e pague as couves.', 'Mandar prender a galinha.', 'Mudar de cidade.'], 0],
  ['Um cliente comprou uma geladeira que veio quebrada, e a loja não quer trocar.', ['O cliente tem direito à troca ou conserto pelo Código de Defesa do Consumidor.', 'Azar do cliente.', 'Ele deve comprar outra.'], 0],
  ['Dois irmãos brigam pela guarda do cachorro da família.', ['Propor um acordo de convivência com o cachorro pros dois.', 'Sortear no par ou ímpar.', 'Dar o cachorro pro juiz.'], 0],
  ['O Tico chutou a bola e quebrou a janela da floricultura.', ['Os pais do Tico respondem pelo prejuízo e combinam o conserto.', 'Ninguém paga nada.', 'A Dona Neide paga a janela.'], 0],
  ['Um inquilino não recebeu de volta o depósito do aluguel sem motivo.', ['Notificar o dono e pedir a devolução, com provas do estado do imóvel.', 'Esquecer o dinheiro.', 'Pichar a parede.'], 0],
  ['A Lanchonete do Zé usou a foto de uma cliente no cardápio sem pedir.', ['Pedir autorização ou retirar a foto, por direito de imagem.', 'Tudo bem, a foto ficou bonita.', 'Cobrar o lanche dela.'], 0]
];
function startLawGame() {
  const c = pick(CASES); const order = [0, 1, 2].sort(() => Math.random() - .5);
  const b = openModal('Escritório da Dra. Ana Julia', `<p style="margin-top:0"><b>O caso:</b> ${esc(c[0])}</p><p>Qual a melhor orientação?</p>${order.map(k => `<button data-k="${k}" style="display:block;width:100%;text-align:left;margin-bottom:8px">${esc(c[1][k])}</button>`).join('')}`);
  b.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const ok = +x.dataset.k === c[2]; closeModal(); if (ok) { toast('Causa ganha, doutora!'); } else { sfx('bad'); toast('Hmm, essa não convenceu o juiz.'); } jobPay(ok); });
}
