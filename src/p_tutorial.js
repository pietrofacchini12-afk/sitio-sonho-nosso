// ===================== TUTORIAL GUIADO (bem passo a passo) =====================
const TUT_INTRO = [
  ['🌻', 'Bem-vindo ao Sítio Sonho Nosso!', 'Esse é um jogo calmo: não tem como perder e nada é com pressa. Vá no seu tempo. Agora eu vou te mostrar tudo, bem devagarinho.'],
  ['🚶', 'Como andar', '<b>No computador:</b> use as setas do teclado ou as teclas W A S D.<br><b>No celular:</b> arraste o círculo no canto de baixo à esquerda.<br>No celular o personagem <b>só anda pelo círculo</b>, assim ele não sai andando sozinho quando você toca na tela.<br><b>No computador, jeito fácil:</b> clique no lugar pra onde quer ir, e o personagem vai sozinho!'],
  ['👆', 'Como usar as coisas', 'Chegue pertinho de alguma coisa (uma planta, uma pessoa, uma porta). Aparece um balão dizendo o que dá pra fazer.<br><b>No computador:</b> aperte <b>Espaço</b>.<br><b>No celular:</b> toque no botão redondo <b>Usar</b>.<br><b>Ou:</b> quando estiver pertinho, toque direto na coisa. No computador dá pra clicar nela de longe que o personagem vai até lá.'],
  ['🎯', 'O que eu faço?', 'No canto de cima tem uma faixinha amarela com a <b>próxima meta</b>. Toque nela pra ver todas as missões. O botão <b>Missões</b> faz a mesma coisa.'],
  ['🎒', 'Botões de baixo', '<b>Missões:</b> o que fazer agora.<br><b>Mochila:</b> suas coisas e presentes.<br><b>Menu:</b> roupas, diário, conquistas e ajuda.<br><b>🛋 Decorar:</b> aparece dentro de casa. Compre móveis e arrume tudo do seu jeito.<br><b>Conversar:</b> mandar mensagem pro outro.'],
  ['⏰', 'O tempo passa sozinho', 'As plantas crescem mesmo com o jogo fechado. Plante, vá fazer outra coisa e volte depois pra colher. Se ficar com dúvida, aperte <b>Menu → Tutorial</b> e eu explico de novo.'],
  ['💛', 'Vamos juntos?', 'Agora eu vou te guiar com uma <b>setinha amarela</b> na tela. É só seguir a seta e fazer o que o quadrinho de cima pedir.']
];
const TUT_STEPS = [
  { t: 'Ande até a horta', d: 'Siga a setinha amarela até os canteiros de terra. No celular, arraste o círculo de baixo. No computador, dá pra clicar no lugar.', m: 'farm', at: () => [tc(7), tc(15)], done: () => curMap.id === 'farm' && Math.hypot(player.x - tc(7), player.y - tc(15)) < 90 },
  { t: 'Plante uma semente', d: 'Fique em cima de um canteiro de terra e aperte o botão Usar (no computador, Espaço). Escolha a semente de alface.', m: 'farm', at: () => [tc(7), tc(15)], on: 'plant' },
  { t: 'Faça carinho no Paçoca', d: 'Plantou! A alface fica pronta em 1 minutinho. Enquanto isso, chegue perto do Paçoca, o salsichinha, e aperte Espaço (ou Usar).', m: 'farm', at: () => { const d = (typeof dogs !== 'undefined' && dogs[0]) || null; return d ? [d.x, d.y] : null; }, on: 'pet' },
  { t: 'Abra a Mochila', d: 'Toque no botão Mochila, embaixo à direita (no computador também dá com a tecla I). Lá ficam suas coisas. Depois é só fechar.', on: 'inv', btn: 'bInv' },
  { t: 'Abra as Missões', d: 'Toque no botão Missões (ou tecla M). Lá aparece tudo que dá pra fazer. Depois feche.', on: 'mis', btn: 'bMis' },
  { t: 'Colha a alface', d: 'Volte no canteiro. Quando a alface estiver pronta, aperte Espaço (ou Usar) em cima dela pra colher. Se ainda não estiver pronta, aparece quanto tempo falta.', m: 'farm', at: () => { for (let i = 0; i < 54; i++) { const p = W.plots['p' + i]; if (p && p.c) return [tc(5 + i % 9), tc(14 + Math.floor(i / 9))]; } return [tc(7), tc(15)]; }, on: 'harvest' },
  { t: 'Venda na caixa de vendas', d: 'Siga a seta até a caixa de madeira escrita VENDAS e aperte Espaço (ou Usar). Venda a alface pra ganhar dinheiro.', m: 'farm', at: () => [tc(15), tc(13)], on: 'sell' }
];
let TUT = null; // { i } passo atual do guia
function tutKey() { return 'tutg_' + ME; }
function tutDone() { return lsGet(tutKey(), 0) === 'ok'; }
function startTutorial(force) {
  if (!force && tutDone()) return;
  let i = 0;
  const show = () => {
    const [ic, t, d] = TUT_INTRO[i];
    const dots = TUT_INTRO.map((_, k) => `<span style="display:inline-block;width:10px;height:10px;border-radius:5px;margin:0 3px;background:${k === i ? '#f59e0b' : 'rgba(255,255,255,.3)'}"></span>`).join('');
    const b = openModal('Tutorial', `<div style="text-align:center;font-size:64px;line-height:1.1">${ic}</div><h2 style="text-align:center;margin:8px 0">${t}</h2><p style="font-size:19px;line-height:1.5;text-align:center">${d}</p><div style="text-align:center;margin:10px 0">${dots}</div><div class="row" style="justify-content:center"><button id="tutBack" ${i ? '' : 'style="visibility:hidden"'}>Voltar</button><button class="pri" id="tutNext" style="font-size:20px;padding:12px 28px">${i === TUT_INTRO.length - 1 ? 'Começar!' : 'Próximo'}</button></div><p style="text-align:center;opacity:.6;margin-bottom:0"><a href="#" id="tutSkip" style="color:inherit">pular tutorial</a></p>`);
    $('tutNext').onclick = () => { i++; if (i >= TUT_INTRO.length) { closeModal(); TUT = { i: 0 }; tutCard(); } else show(); };
    $('tutBack').onclick = () => { i = Math.max(0, i - 1); show(); };
    $('tutSkip').onclick = e => { e.preventDefault(); closeModal(); endTutorial(true); };
  };
  show();
}
function tutCard() {
  let el = $('tut');
  if (!TUT) { if (el) el.style.display = 'none'; return; }
  if (!el) { el = document.createElement('div'); el.id = 'tut'; document.body.appendChild(el); }
  const S = TUT_STEPS[TUT.i];
  el.style.display = 'block';
  el.innerHTML = `<small>Tutorial · passo ${TUT.i + 1} de ${TUT_STEPS.length}</small><b>${S.t}</b><span>${S.d}</span><a href="#" id="tutX">pular</a>`;
  $('tutX').onclick = e => { e.preventDefault(); e.stopPropagation(); endTutorial(true); };
  document.querySelectorAll('.tutGlow').forEach(x => x.classList.remove('tutGlow'));
  if (S.btn && $(S.btn)) $(S.btn).classList.add('tutGlow');
}
function tutEv(on) {
  if (!TUT) return; const S = TUT_STEPS[TUT.i]; if (S.on !== on) return; tutAdvance();
}
function tutAdvance() {
  sfx('coin'); burst(player.x, player.y - 40, 'spark', 10); TUT.i++;
  if (TUT.i >= TUT_STEPS.length) { endTutorial(false); return; }
  tutCard();
}
function tutTick() { if (!TUT || !player || !curMap) return; const S = TUT_STEPS[TUT.i]; if (S.done && S.done()) tutAdvance(); }
function endTutorial(skipped) {
  TUT = null; lsSet(tutKey(), 'ok'); tutCard(); document.querySelectorAll('.tutGlow').forEach(x => x.classList.remove('tutGlow'));
  if (!skipped) { earn(100); addXp(20); celebrate(); say([['narr', 'Tutorial completo! Você ganhou R$ 100.'], ['narr', 'Agora é com você. Siga a faixinha amarela 🎯 no canto de cima: ela sempre mostra o próximo passo. E em 📜 Missões, o quadro "Como seguir a história" tem o botão 📍 que mostra o caminho com uma seta rosa. E se esquecer alguma coisa, é só abrir Menu → Tutorial.']]); }
}
// seta amarela que pula em cima do alvo (ou na borda da tela apontando pra ele)
function drawTutArrow(g) {
  if (!TUT || !player || csOn) return; const S = TUT_STEPS[TUT.i]; if (!S.at) return;
  const t = performance.now() / 1000;
  if (S.m && curMap.id !== S.m) { const ax = cv.width / 2, ay = cv.height - 120 * DPR; g.save(); g.translate(ax, ay); g.scale(DPR, DPR); g.fillStyle = 'rgba(10,25,40,.85)'; rr(g, -150, -18, 300, 36, 18); g.fill(); g.fillStyle = '#ffd34d'; g.font = '700 15px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(curMap.indoor ? 'Saia pela porta pra continuar ⬇' : 'Volte pro sítio pra continuar', 0, 5); g.restore(); return; }
  const p = S.at(); if (!p) return;
  const Sc = ZOOM * DPR, sx = (p[0] - cam.x) * Sc + cv.width / 2, sy = (p[1] - 40 - cam.y) * Sc + cv.height / 2, mg = 50 * DPR;
  g.save();
  if (sx > mg && sx < cv.width - mg && sy > mg && sy < cv.height - mg) {
    const b = Math.abs(Math.sin(t * 4)) * 12 * DPR; g.translate(sx, sy - b); g.scale(DPR * 1.3, DPR * 1.3);
    g.fillStyle = '#ffd34d'; g.strokeStyle = '#5a3a00'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 14); g.lineTo(-14, -4); g.lineTo(-6, -4); g.lineTo(-6, -20); g.lineTo(6, -20); g.lineTo(6, -4); g.lineTo(14, -4); g.closePath(); g.stroke(); g.fill();
  } else {
    const cx = cv.width / 2, cy = cv.height / 2, a = Math.atan2(sy - cy, sx - cx);
    const k = Math.min((cv.width / 2 - mg) / Math.abs(Math.cos(a) || 1e-6), (cv.height / 2 - mg) / Math.abs(Math.sin(a) || 1e-6));
    g.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); g.scale(DPR * 1.3, DPR * 1.3); g.rotate(a);
    const b = Math.sin(t * 6) * 4; g.fillStyle = '#ffd34d'; g.strokeStyle = '#5a3a00'; g.lineWidth = 3; g.beginPath(); g.moveTo(18 + b, 0); g.lineTo(0 + b, -14); g.lineTo(0 + b, -6); g.lineTo(-16 + b, -6); g.lineTo(-16 + b, 6); g.lineTo(0 + b, 6); g.lineTo(0 + b, 14); g.closePath(); g.stroke(); g.fill();
  }
  g.restore();
}
(function () {
  const st = document.createElement('style');
  st.textContent = `#tut{position:fixed;left:50%;transform:translateX(-50%);top:118px;z-index:30;width:min(520px,calc(92 * var(--vw)));background:#fff8e1;color:#4a2e0a;border:3px solid #f59e0b;border-radius:16px;padding:12px 16px 10px;box-shadow:0 8px 24px rgba(0,0,0,.35);font-size:17px;line-height:1.4;display:none}
#tut small{display:block;opacity:.7;font-size:13px}#tut b{display:block;font-size:21px;margin:2px 0 4px}#tut a{position:absolute;right:12px;top:8px;color:#8a5a1a;font-size:13px}
.tutGlow{animation:tutG 1s ease-in-out infinite;outline:3px solid #ffd34d!important}@keyframes tutG{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
@media(max-width:640px){#tut{top:auto;bottom:170px;font-size:15px}#tut b{font-size:18px}}`;
  document.head.appendChild(st);
})();
