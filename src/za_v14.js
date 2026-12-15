// ===================== v14: pesca nova, capítulos a dois, laço do casal, cutscenes longas =====================

// ---------- cena longa: várias partes, cada uma num lugar, com o casal e quem mais tiver ----------
function longScene(parts) {
  const shots = [];
  for (const o of parts) {
    const M = MAPS[o.map || 'farm']; let [x, y] = o.at || [tc(22), tc(12)];
    if (o.spot && o.map === 'town' && typeof townSpot === 'function') { const p = townSpot(o.spot); if (p) { x = p[0]; y = p[1] + 40; } }
    const { P, A } = coupleActors(x, y, { dir: o.dir ?? 0 }); if (o.sit) P.sit = A.sit = true;
    const actors = [P, A];
    (o.npcs || []).forEach((id, i) => { if (NPCS[id]) actors.push(actor(Object.assign({}, DEFLOOK.pietro, NPCS[id].look), x + (i % 2 ? -56 : 56), y - 34 - Math.floor(i / 2) * 20, { dir: 0, s: NPCS[id].s || 1 })); });
    const sc = o.night ? nightScene(M, actors, .75, [[x, y - 20, 90, .7, 1]], M.indoor ? { bg: '#1b1020' } : {}) : mapScene(M, actors, { bg: M.indoor ? '#1b1020' : '#2f6a3a' });
    const z0 = o.z || 2.4;
    shots.push({ enter: () => { useScene(sc); camSet(x, y - 30, z0 * .6); CS.fade = 1; CS.fadeTo = 0; }, big: o.big || '', auto: o.big ? 2.6 : 1.4, minT: .8, upd: () => camTo(x, y - 30, z0 * .9, .02) });
    o.lines.forEach(([sp, txt], i) => shots.push({ sp, txt, minT: .5,
      enter: () => { P.dir = sp === 'ana' ? 2 : 0; A.dir = sp === 'pietro' ? 1 : 0; P.face = A.face = ''; if (/!|kkk|haha|rs\b/i.test(txt)) (sp === 'ana' ? A : P).face = 'happy'; if (/\.\.\.$|saudade|chor/i.test(txt) && (sp === 'ana' || sp === 'pietro')) (sp === 'ana' ? A : P).face = 'sad'; },
      upd: () => camTo(x + (sp === 'pietro' ? 16 : sp === 'ana' ? -16 : 0), y - 34, z0 + (i % 4) * .18, .03) }));
  }
  return shots;
}

// =====================================================================================
// 1) PESCA NOVA: arremesso com força, espera a fisgada, e briga com o peixe segurando o botão
// =====================================================================================
const FISH_DIFF = { lambari: 1, peixe: 1.15, pacu: 1.55, bagre: 1.75, traira: 2.15, peixelua: 2.3, dourado: 2.55, carpa: 2.9 };
const FISH_CM = { lambari: [8, 18], peixe: [18, 45], pacu: [25, 60], bagre: [30, 90], traira: [25, 65], peixelua: [40, 120], dourado: [40, 100], carpa: [35, 80] };
let fishHold = false;
const fishHoldOn = () => { if (miniOn) fishHold = true; }, fishHoldOff = () => { fishHold = false; };
$('mcv').addEventListener('pointerdown', fishHoldOn); $('miniAct').addEventListener('pointerdown', fishHoldOn);
window.addEventListener('pointerup', fishHoldOff); window.addEventListener('pointercancel', fishHoldOff); window.addEventListener('blur', fishHoldOff);
window.addEventListener('keydown', e => { if (miniOn && (e.key === ' ' || e.key === 'Enter' || e.key === 'e')) fishHold = true; });
window.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'e') fishHold = false; });
$('act').addEventListener('touchstart', fishHoldOn, { passive: true }); $('act').addEventListener('touchend', fishHoldOff); $('act').addEventListener('touchcancel', fishHoldOff);

function fishCount(who = ME) { return ((W && W.fishN) || {})[who] || 0; }
function rodLevel() { return Math.min(5, 1 + Math.floor(fishCount() / 8)); }
function fishSpecies() { return Object.keys((W && W.fishRec) || {}).length; }

function startFishing() {
  const night = isNight(), together = partnerNear(5), rod = rodLevel();
  const S = { t: 0, ph: 'cast', pow: 0, pdir: 1, msg: 'Toque pra arremessar! Quanto mais forte, mais longe (e peixe melhor).', bobX: 300, bobY: 300, wait: 0, nib: 0, bite: 0, esc: 0,
    fish: null, fy: .5, ftar: .5, fv: 0, fsw: 0, bar: .1, bv: 0, pr: .3, clean: true, done: false, rel: false, res: null, splash: 0 };
  window.__fishS = S;
  const baseBar = .24 + (rod - 1) * .025 + (together ? .05 : 0);
  const startWait = (k = 1) => { S.ph = 'wait'; S.wait = rnd(1.6, 4.2) * k * (S.pow < .3 ? 1.35 : 1); S.nib = rnd(.5, 1.2); S.msg = 'Esperando o peixe... não puxa antes da hora!'; };
  const fail = m => { S.ph = 'end'; S.done = true; S.msg = m; sfx('bad'); };
  startMini({
    btn: 'Pescar (toque / segure)',
    upd(dt) {
      S.t += dt; S.splash = Math.max(0, S.splash - dt);
      if (S.done) { if (!fishHold) S.rel = true; return; }
      if (S.ph === 'cast') { S.pow += S.pdir * dt * 1.25; if (S.pow > 1) { S.pow = 1; S.pdir = -1; } if (S.pow < 0) { S.pow = 0; S.pdir = 1; } }
      else if (S.ph === 'fly') { S.fl += dt * 1.8; const k = Math.min(1, S.fl); S.bobX = lerp(140, 230 + S.pow * 330, k); S.bobY = lerp(130, 300, k) - Math.sin(k * Math.PI) * 120; if (k >= 1) { S.splash = .5; sfx('tap'); startWait(); } }
      else if (S.ph === 'wait') { S.wait -= dt; S.nib -= dt; if (S.nib <= 0) { S.nib = rnd(.6, 1.4); S.wig = .25; } S.wig = Math.max(0, (S.wig || 0) - dt);
        if (S.wait <= 0) { S.ph = 'bite'; S.bite = night ? .75 : .85; S.fish = rollFish(night, S.pow > .85); S.msg = '! FISGOU! Toque AGORA!'; sfx('gift'); } }
      else if (S.ph === 'bite') { S.bite -= dt; if (S.bite <= 0) { S.esc++; if (S.esc >= 3) fail('O peixe levou a isca três vezes... Tente de novo!'); else { startWait(.8); S.msg = 'Foi rápido demais! Ele ainda está por aí... (' + (3 - S.esc) + ' chances)'; } } }
      else if (S.ph === 'reel') {
        const d = FISH_DIFF[S.fish] || 1.4, bh = S.bh;
        S.fsw -= dt; if (S.fsw <= 0) { S.fsw = rnd(.35, 1.1) / Math.sqrt(d); S.ftar = Math.random() < .12 * d ? (S.fy > .5 ? rnd(0, .2) : rnd(.8, 1)) : rnd(.03, .97); }
        S.fv = lerp(S.fv, (S.ftar - S.fy) * (1.1 + d * .75), Math.min(1, dt * (2 + d))); S.fy = clamp(S.fy + S.fv * dt, 0, 1);
        S.bv += (fishHold ? 2.4 : -2.0) * dt; S.bv = clamp(S.bv, -1.3, 1.3); S.bar += S.bv * dt;
        if (S.bar < 0) { S.bar = 0; S.bv = Math.abs(S.bv) * .3; } if (S.bar > 1 - bh) { S.bar = 1 - bh; S.bv = 0; }
        const inside = S.fy >= S.bar && S.fy <= S.bar + bh;
        if (inside) S.pr += dt * (.34 - d * .025); else { S.pr -= dt * (.17 + d * .045); S.clean = false; }
        S.inside = inside;
        if (S.pr >= 1) fishCatch(); else if (S.pr <= 0) fail('Arrebentou a linha! O ' + (IT[S.fish] ? 'peixe' : 'bicho') + ' fugiu.');
      }
    },
    press() {
      if (S.done) { if (S.rel || S.t - S.doneT > 1.2) miniQuit(); return; }
      if (S.ph === 'cast') { S.ph = 'fly'; S.fl = 0; sfx('tap'); S.msg = S.pow > .85 ? 'Arremesso PERFEITO! Lá no fundo tem peixe grande...' : S.pow < .3 ? 'Arremesso fraquinho... vai demorar.' : 'Boa! Agora espera.'; }
      else if (S.ph === 'wait') { S.wait = rnd(2, 3.5); S.msg = 'Puxou cedo! O peixe se assustou. Espera o "!"'; sfx('bad'); }
      else if (S.ph === 'bite') {
        S.ph = 'reel'; S.bh = clamp(baseBar - ((FISH_DIFF[S.fish] || 1.4) - 1) * .02, .16, .4); S.bar = .5 - S.bh / 2; S.fy = .5; S.pr = .3; S.bv = 0;
        S.msg = 'Segure pra subir a barra verde. Deixe o peixe dentro dela!'; sfx('tap');
      }
    },
    draw(g) { fishDraw(g, S, night, together, rod); }
  });
  function fishCatch() {
    const fish = S.fish, [a, b] = FISH_CM[fish] || [10, 40], cm = Math.round(lerp(a, b, Math.pow(Math.random(), S.clean ? .55 : 1.25)));
    const rec = ((W.fishRec || {})[fish] || {}).cm || 0, isRec = cm > rec, newSp = !rec;
    S.ph = 'end'; S.done = true; S.doneT = S.t; S.rel = !fishHold;
    invAdd(fish, 1); const xp = Math.max(6, Math.round(IT[fish].p / 4)) * (S.clean ? 2 : 1); addXp(xp); sfx('fish');
    const p = { fishN: { [ME]: fishCount() + 1 } }; if (isRec) p.fishRec = { [fish]: { cm, by: ME, t: now() } }; patch(p);
    const day = gameClock().dayN; if (together && !W.flags['fishTog_' + day]) { patch({ flags: { ['fishTog_' + day]: 1 } }); try { addLove(1); } catch (e) { } }
    S.res = { fish, cm, isRec, newSp, xp, clean: S.clean, rodUp: rodLevel() > rod };
    S.msg = (S.clean ? 'Pesca PERFEITA! ' : '') + 'Pegou: ' + IT[fish].n + '!';
    ev('fish', { it: fish, cm, clean: S.clean });
  }
}

function fishDraw(g, S, night, together, rod) {
  const gr = g.createLinearGradient(0, 0, 0, 480); if (night) { gr.addColorStop(0, '#0b1433'); gr.addColorStop(1, '#2a3a7a'); } else { gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(.5, '#8ec5ff'); gr.addColorStop(1, '#3a9ad9'); }
  g.fillStyle = gr; g.fillRect(0, 0, 640, 480);
  if (night) { for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (.4 + hash(i, 1) * .6) + ')'; g.fillRect(hash(i, 2) * 640, hash(i, 3) * 200, 2, 2); } g.fillStyle = '#fff8d0'; circ(g, 520, 80, 30); g.fill(); }
  g.fillStyle = '#2f7d4a'; g.beginPath(); g.moveTo(0, 230); for (let x = 0; x <= 640; x += 40) g.lineTo(x, 210 + Math.sin(x * .02) * 18); g.lineTo(640, 250); g.lineTo(0, 250); g.fill();
  g.fillStyle = night ? '#1d3f7a' : '#3a9ad9'; g.fillRect(0, 240, 640, 240);
  for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect((i * 70 + S.t * 30) % 680 - 20, 280 + (i % 4) * 40, 40, 3); }
  // personagem (e o amor do lado, se estiver junto)
  g.save(); g.translate(110, 360); g.scale(3, 3); drawChar(g, 0, 0, LOOKS[ME], 2, S.t, false, HEIGHT[ME]); g.restore();
  if (together) { const o = CH[ME].other; g.save(); g.translate(50, 372); g.scale(2.6, 2.6); drawChar(g, 0, 0, LOOKS[o], 2, S.t + 1, false, HEIGHT[o]); g.restore(); miniText(g, '💞', 80, 230, 22); }
  const tipX = 120, tipY = 120 - (S.ph === 'reel' ? (S.inside ? 18 : 30) + Math.sin(S.t * 30) * 3 : 0);
  g.strokeStyle = '#7a5134'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 260); g.lineTo(tipX, tipY); g.stroke();
  // linha + boia
  if (S.ph !== 'cast') {
    let bx = S.bobX, by = S.bobY;
    if (S.ph === 'wait') by += Math.sin(S.t * 4) * 3 + (S.wig ? Math.sin(S.t * 40) * 4 : 0);
    if (S.ph === 'bite') by += 10 + Math.sin(S.t * 50) * 5;
    if (S.ph === 'reel') { bx = 300 + Math.sin(S.t * 3) * 40 + (S.fy - .5) * 60; by = 320; }
    g.strokeStyle = '#ddd'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tipX, tipY); g.quadraticCurveTo((tipX + bx) / 2, Math.max(tipY, by) - (S.ph === 'reel' ? 0 : 30), bx, by); g.stroke();
    if (S.ph !== 'reel') { g.fillStyle = '#e53935'; circ(g, bx, by, 8); g.fill(); g.fillStyle = '#fff'; g.fillRect(bx - 8, by - 2, 16, 4); }
    if (S.splash > 0) { g.strokeStyle = 'rgba(255,255,255,' + S.splash * 2 + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(bx, by + 6, 30 * (1 - S.splash), 8 * (1 - S.splash), 0, 0, 7); g.stroke(); }
    if (S.ph === 'wait' && S.wig) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(bx, by + 6, 16, 4, 0, 0, 7); g.stroke(); }
    if (S.ph === 'bite') { miniText(g, '!', bx, by - 34 + Math.sin(S.t * 30) * 3, 64, '#ffdd33'); }
  }
  // barra de força
  if (S.ph === 'cast') {
    g.fillStyle = 'rgba(0,0,0,.5)'; rr(g, 70, 400, 500, 36, 18); g.fill();
    const gg = g.createLinearGradient(80, 0, 560, 0); gg.addColorStop(0, '#7bd65a'); gg.addColorStop(.8, '#ffcc33'); gg.addColorStop(1, '#ff5c8a'); g.fillStyle = gg; g.fillRect(80, 408, S.pow * 480, 20);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(80 + .85 * 480, 402, 2, 32); miniText(g, 'PERFEITO', 80 + .925 * 480, 396, 13, '#ffdd33');
  }
  // briga com o peixe: trilho vertical
  if (S.ph === 'reel') {
    const X = 520, Y = 70, H = 330, d = FISH_DIFF[S.fish] || 1.4;
    g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, X - 26, Y - 10, 52, H + 20, 14); g.fill();
    g.fillStyle = '#1e5f8c'; g.fillRect(X - 18, Y, 36, H);
    g.fillStyle = S.inside ? '#7bd65a' : '#5aa848'; g.fillRect(X - 18, Y + (1 - S.bar - S.bh) * H, 36, S.bh * H);
    const fy = Y + (1 - S.fy) * H; g.save(); g.translate(X, fy); g.fillStyle = '#10243a'; g.beginPath(); g.ellipse(0, 0, 14, 8, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(10, 0); g.lineTo(20, -7); g.lineTo(20, 7); g.fill(); g.fillStyle = '#fff'; circ(g, -7, -2, 2); g.fill(); g.restore();
    g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, X + 32, Y - 10, 18, H + 20, 9); g.fill();
    g.fillStyle = S.pr > .7 ? '#7bd65a' : S.pr > .35 ? '#ffcc33' : '#ff5c5c'; g.fillRect(X + 36, Y + (1 - S.pr) * H, 10, S.pr * H);
    miniText(g, 'Força: ' + '★'.repeat(Math.round(d)) + '☆'.repeat(3 - Math.round(d)), X - 10, Y + H + 40, 16, '#ffdd33');
    miniText(g, fishHold ? '⬆ segurando' : 'segure pra subir', X - 10, Y + H + 62, 14, '#fff');
  }
  miniText(g, S.msg, 320, 44, S.msg.length > 46 ? 18 : 24, S.ph === 'bite' ? '#ffdd33' : '#fff');
  if (S.ph !== 'end' && S.ph !== 'reel') miniText(g, '🎣 Vara nv ' + rod + (together ? ' · 💞 pescando juntos: barra maior' : '') + ' · espécies ' + fishSpecies() + '/' + FISH_ALL.length, 320, 470, 14, '#e8f4ff');
  if (S.res) {
    const r = S.res; g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, 140, 90, 360, 290, 20); g.fill();
    drawIcon(g, r.fish, 320, 170, 90);
    miniText(g, IT[r.fish].n + ' · ' + r.cm + ' cm', 320, 250, 26, '#fff');
    let y = 280; const ln = (s, c) => { miniText(g, s, 320, y, 18, c); y += 26; };
    if (r.newSp) ln('✨ Espécie nova! (' + fishSpecies() + '/' + FISH_ALL.length + ')', '#ffdd33'); else if (r.isRec) ln('🏆 Novo recorde dessa espécie!', '#ffdd33');
    if (r.clean) ln('Sem deixar escapar nenhuma vez: XP em dobro', '#7bd65a');
    if (r.rodUp) ln('🎣 Sua vara subiu pro nível ' + rodLevel() + '!', '#ff9ecf');
    ln('+' + r.xp + ' XP', '#cfe');
    miniText(g, 'Toque pra sair', 320, 420, 20, '#ffcc33');
  } else if (S.done) miniText(g, 'Toque pra sair', 320, 420, 20, '#ffcc33');
}

// =====================================================================================
// 2) CAPÍTULOS DA HISTÓRIA PRINCIPAL QUE SÓ ANDAM COM OS DOIS JUNTOS
// =====================================================================================
const CH_ORDER = { 30: 3.5, 31: 7.5, 32: 8.5 };
const CH_LABEL = { 30: '3½', 31: '7½', 32: '8½' };
function chSortKey(ch) { ch = +ch; return ch === 0 ? 99 : CH_ORDER[ch] ?? ch; }
function chHeader(ch) { ch = +ch; return ch === 0 ? 'Missões do dia (renovam todo dia)' : CH_LABEL[ch] ? '💞 Capítulo ' + CH_LABEL[ch] + ': ' + CHAPTERS[ch] + ' (só com os dois)' : ch >= 18 && ch < 28 ? '📖 Historinha: ' + CHAPTERS[ch] : ch >= 15 ? '⭐ Missões secundárias: ' + CHAPTERS[ch] : 'Capítulo ' + ch + ': ' + CHAPTERS[ch]; }
Object.assign(CHAPTERS, { 30: 'A música que só a gente ouve', 31: 'O mapa embaixo do celeiro', 32: 'Em ligação' });

MISSIONS.push(
  // ----- Capítulo 3½ -----
  { id: 'm30_1', ch: 30, who: 'coop', near: 1, t: 'Uma música no lago', d: 'À noite (depois das 19h), os dois juntos no píer. Dizem que dá pra ouvir alguma coisa vindo da água.', on: 'dock', hours: [19, 24], n: 1, lvl: 6, xp: 120, $: 60, pre: 's_pi5', cut: 'c30_ini' },
  { id: 'm30_2', ch: 30, who: 'pietro', t: 'Testemunha mirim', d: 'O Tico diz que também ouviu a música. Vá conversar com ele na vila.', on: 'talk', it: 'tico', n: 1, lvl: 6, xp: 70, $: 30, pre: 'm30_1',
    end: [['tico', 'Eu ouvi! Mas só toca quando vocês dois tão juntos. Quando é só um, o lago fica quietinho.'], ['pietro', 'Como assim só quando a gente tá junto?'], ['tico', 'Ué. Igual minha mãe e meu pai cantando na cozinha. Sozinho ninguém canta.']] },
  { id: 'm30_3', ch: 30, who: 'ana', t: 'Pesquisa da advogada', d: 'Leia um livro na estante de casa procurando que música é essa.', on: 'read', n: 1, lvl: 6, xp: 70, $: 30, pre: 'm30_1',
    end: [['ana', '"Canção dos Sonhadores: só se ouve quando duas pessoas dormem pensando uma na outra." Tem uma partitura desenhada à mão...'], ['ana', 'Neco... essa é a música que a gente coloca pra dormir na ligação.']] },
  { id: 'm30_4', ch: 30, who: 'any', t: 'Debaixo d\'água', d: 'Pesque 2 vezes à noite. O som parece vir do fundo do lago.', on: 'fish', hours: [19, 24], n: 2, lvl: 6, xp: 80, $: 40, pres: ['m30_2', 'm30_3'],
    end: [['narr', 'Na segunda fisgada, o anzol voltou com uma chavinha dourada enroscada. Na chave, gravado: "N."']] },
  { id: 'm30_5', ch: 30, who: 'coop', near: 1, t: 'A caixinha da Dona Neide', d: 'Os dois juntos falem com a Dona Neide na floricultura: a chave com a letra N só pode ser dela.', on: 'talk', it: 'neide', n: 1, lvl: 6, xp: 220, $: 120, pre: 'm30_4', cut: 'c30_fim' },
  // ----- Capítulo 7½ -----
  { id: 'm31_1', ch: 31, who: 'coop', near: 1, t: 'O Paçoca achou alguma coisa', d: 'Depois da tempestade, o Paçoca não para de cavar. Os dois juntos façam carinho nele pra ver o que é.', on: 'pet', n: 1, lvl: 8, xp: 120, $: 60, pre: 't_3', cut: 'c31_ini' },
  { id: 'm31_2', ch: 31, who: 'ana', t: 'Perícia da letra', d: 'Leve o mapa pra Dona Neide reconhecer a letra.', on: 'talk', it: 'neide', n: 1, lvl: 8, xp: 70, $: 30, pre: 'm31_1',
    end: [['neide', 'É a letra do Bento. Ele escrevia o "a" desse jeitinho, todo redondo.'], ['ana', 'Aqui embaixo diz: "Para os próximos sonhadores. Vocês vão saber quando forem vocês."'], ['neide', 'Ele sempre soube que vocês vinham. Só não sabia quando.']] },
  { id: 'm31_3', ch: 31, who: 'pietro', t: 'Leitura do engenheiro', d: 'O mapa tem um desenho da igreja com setas. Converse com o Padre Antônio.', on: 'talk', it: 'padre', n: 1, lvl: 8, xp: 70, $: 30, pre: 'm31_1',
    end: [['padre', 'Essas setas... saem do sino e apontam pro lago. O Bento tocava o sino toda noite antes de dormir.'], ['pietro', 'Então o X fica onde a linha do sino encontra o lago. É geometria, Padre.'], ['padre', 'Pra mim é fé. Mas pode chamar de geometria, filho.']] },
  { id: 'm31_4', ch: 31, who: 'any', t: 'Abrir o caminho', d: 'A tempestade derrubou árvores no caminho do X. Cortem 3 árvores.', on: 'chop', n: 3, lvl: 8, xp: 80, $: 40, pres: ['m31_2', 'm31_3'],
    end: [['narr', 'Com o caminho aberto, dá pra ver: tem uma pedra no píer com um coração riscado e duas letras. B e N.']] },
  { id: 'm31_5', ch: 31, who: 'coop', near: 1, t: 'O X do mapa', d: 'À noite, os dois juntos no píer, onde o mapa marca o X.', on: 'farol', n: 1, lvl: 8, xp: 240, $: 150, pre: 'm31_4', cut: 'c31_fim' },
  // ----- Capítulo 8½ -----
  { id: 'm32_1', ch: 32, who: 'coop', near: 1, t: 'Dois quartos', d: 'Depois da porta, os dois juntos sentem que precisam conversar. Fiquem juntos no píer.', on: 'dock', n: 1, lvl: 10, xp: 140, $: 60, pre: 'e_porta', cond: () => !W.after, cut: 'c32_ini' },
  { id: 'm32_2', ch: 32, who: 'pietro', t: 'O que eu disse na primeira ligação', d: 'Mande um presente com um bilhete pra Ana Julia (caixa de correio ou na mão).', on: 'gift', n: 1, lvl: 10, xp: 80, $: 40, pre: 'm32_1', cond: () => !W.after,
    end: [['pietro', '(No bilhete: "Você ainda tá aí? ... Então tá. Eu também.")']] },
  { id: 'm32_3', ch: 32, who: 'ana', t: 'O que eu respondi', d: 'Mande um presente com um bilhete pro Pietro.', on: 'gift', n: 1, lvl: 10, xp: 80, $: 40, pre: 'm32_1', cond: () => !W.after,
    end: [['ana', '(No bilhete: "Tô. Não desliga. Pode dormir que eu fico ouvindo.")']] },
  { id: 'm32_4', ch: 32, who: 'coop', near: 1, t: 'Filme ao mesmo tempo', d: 'Joguem/assistam juntos na TV da sala, como nas noites de ligação em que davam play no mesmo segundo.', on: 'tv', n: 1, lvl: 10, xp: 120, $: 60, pres: ['m32_2', 'm32_3'], cond: () => !W.after,
    end: [['ana', 'Lembra? "Três, dois, um, play." E você sempre apertava antes.'], ['pietro', 'Eu apertava antes porque queria chegar primeiro na parte que você ia rir.']] },
  { id: 'm32_5', ch: 32, who: 'coop', near: 1, t: 'Não desliga', d: 'À noite, os dois juntos no píer. A última conversa antes do despertar.', on: 'farol', n: 1, lvl: 10, xp: 260, $: 160, pre: 'm32_4', cond: () => !W.after, cut: 'c32_fim' }
);
// a história principal só anda depois desses capítulos a dois
(() => { const g = (id, p) => { const m = MISSIONS.find(x => x.id === id); if (m) m.pres = (m.pres || []).concat(p); }; g('t_1', 'm30_5'); g('e_gato', 'm31_5'); g('f_fim', 'm32_5'); })();

Object.assign(CUTS, {
  c30_ini: () => longScene([
    { map: 'farm', at: [tc(28), tc(23)], night: 1, sit: 1, dir: 3, big: '💞 Capítulo 3½: A música que só a gente ouve', lines: [
      ['narr', 'Noite sem vento. O lago parado feito espelho.'], ['ana', 'Neco... tá ouvindo?'], ['pietro', 'Tô. Achei que era o celular de alguém.'],
      ['ana', 'Não é celular. Vem da água.'], ['narr', 'Uma melodia baixinha, de violão, subia do fundo do lago. Lenta. Conhecida.'],
      ['pietro', 'Piquituxa, eu conheço essa música.'], ['ana', 'Eu também. Mas não consigo lembrar de onde.'],
      ['pietro', 'Parece... a hora que eu tô quase dormindo.'], ['ana', 'Isso. Parece a hora que eu tô quase dormindo e escuto você respirando.'],
      ['narr', 'Quando o Pietro levantou pra ir buscar a lanterna, a música parou. Quando ele voltou e sentou do lado dela, a música voltou.'],
      ['pietro', '...ok. Isso não é normal.'], ['ana', 'Vamos descobrir. Você pergunta por aí, eu pesquiso. Como sempre.'], ['pietro', 'Advogada e engenheiro. Ninguém segura.']] }]),
  c30_fim: () => longScene([
    { map: 'town', spot: /^Floricultura/, npcs: ['neide'], big: 'A caixinha de música', lines: [
      ['neide', 'Onde vocês acharam isso?'], ['pietro', 'No fundo do lago, Dona Neide. Presa no anzol.'],
      ['neide', '(segurando a chave com as duas mãos) Faz quarenta anos que eu procuro essa chave.'],
      ['narr', 'Ela foi lá dentro e voltou com uma caixinha de madeira, com uma bailarina descascada em cima.'],
      ['neide', 'O Bento fez pra mim. Ele dizia que essa música era a nossa, de quando a gente dormia longe um do outro.'],
      ['ana', 'Longe? Vocês moravam longe?'], ['neide', 'Ele em Minas, eu aqui. Carta toda semana. E um rádio ligado na mesma estação à noite, pra dormir ouvindo a mesma coisa.'],
      ['pietro', '(baixinho) Igual a gente na ligação.'], ['neide', 'Abre. Vocês dois. Juntos.']] },
    { map: 'town', spot: /^Floricultura/, npcs: ['neide'], z: 2.8, lines: [
      ['narr', 'Os dois giraram a chave juntos. A bailarina rodou. E tocou a mesma música do lago.'],
      ['ana', 'Neco... é a nossa música. Note por nota.'], ['neide', 'Não, minha filha. É a música de quem ama de longe. Cada casal escuta a sua.'],
      ['neide', 'O Bento dizia: o sonho só fica de pé enquanto os dois sonham juntos. Se um solta, ele desmancha.'],
      ['pietro', 'Então a gente não solta.'], ['ana', 'Nunca soltou. Nem com 600 quilômetros no meio.'],
      ['neide', 'Fiquem com ela. Ela tocou pra mim por quarenta anos. Agora é a vez de vocês.'],
      ['narr', 'Naquela noite, a caixinha ficou na mesinha do quarto. E tocou sozinha, bem baixinho, quando os dois dormiram.']] }]),
  c31_ini: () => longScene([
    { map: 'farm', at: [tc(16), tc(12)], big: '💞 Capítulo 7½: O mapa embaixo do celeiro', lines: [
      ['narr', 'Depois da tempestade, o Paçoca passou a manhã inteira cavando atrás da casinha.'], ['pietro', 'Paçoca, se for osso de novo eu juro...'],
      ['ana', 'Não é osso. É uma lata. Uma lata velha de biscoito.'], ['narr', 'Dentro da lata, embrulhado num plástico, um papel amarelado. Um mapa do sítio, desenhado à mão.'],
      ['pietro', 'Isso aqui é o nosso sítio. Mas tem coisa que não existe. Olha: uma árvore no meio do caminho do lago, uma pedra no píer...'],
      ['ana', 'E um X. E uma assinatura: "B."'], ['pietro', 'B de...'], ['ana', 'Bento. O marido da Dona Neide.'],
      ['narr', 'O Paçoca abanou o rabo como quem diz: de nada.'], ['pietro', 'Plano de sempre?'], ['ana', 'Eu investigo a letra. Você investiga o desenho. E o X a gente abre junto.']] }]),
  c31_fim: () => longScene([
    { map: 'farm', at: [tc(28), tc(23)], night: 1, big: 'O X do mapa', lines: [
      ['narr', 'O farol acendeu bem na hora em que os dois pisaram no píer.'], ['pietro', 'A pedra é aqui. Do lado da tábua solta.'],
      ['ana', 'Neco, você trouxe a pá?'], ['pietro', 'Trouxe a pá, a lanterna, uma trena e uma planilha.'], ['ana', 'Claro que trouxe a planilha.'],
      ['narr', 'Debaixo da tábua, uma caixa de metal. Dentro: uma foto antiga e um bilhete dobrado em quatro.']] },
    { map: 'farm', at: [tc(28), tc(23)], night: 1, sit: 1, dir: 3, z: 2.9, lines: [
      ['ana', 'A foto... é a Dona Neide novinha. E o Bento. No mesmo píer.'], ['pietro', 'Lê o bilhete, Piquituxa.'],
      ['ana', '"Se vocês acharam isso, é porque estão sonhando juntos, como eu e a Neide sonhamos."'],
      ['ana', '"Logo vai aparecer um gato. Ele fala. Não se assustem. Ele é o guardião daqui."'],
      ['ana', '"E quando chegar a hora de acordar, não tenham medo. O que é de verdade continua do lado de lá."'],
      ['pietro', '...um gato que fala.'], ['ana', 'Neco, depois de uma música que sai do lago, eu acredito em gato que fala.'],
      ['pietro', 'E nessa parte de "acordar"? O que ele quis dizer?'], ['ana', 'Não sei. Mas diz que o que é de verdade continua. E a gente é de verdade.'],
      ['narr', 'Em cima da cerca, dois olhos amarelos brilharam no escuro. E sumiram.']] }]),
  c32_ini: () => longScene([
    { map: 'farm', at: [tc(28), tc(23)], sit: 1, dir: 3, big: '💞 Capítulo 8½: Em ligação', lines: [
      ['ana', 'Neco. Aqueles dois quartos atrás da porta...'], ['pietro', 'Eu sei. O meu tinha a camiseta do meu time jogada na cadeira.'],
      ['ana', 'E o meu tinha o carregador que eu vivo perdendo. E nos dois o celular dizia: "Em ligação: 7h32min".'],
      ['pietro', 'Então é isso. A gente tá dormindo. Cada um na sua cidade. Na ligação.'], ['ana', 'E esse sítio todo... é onde a gente se encontra.'],
      ['pietro', 'Isso te deixa triste?'], ['ana', 'Não. Me deixa com vontade de lembrar de tudo. Tudo que a gente falou nessas ligações.'],
      ['pietro', 'Então vamos lembrar. Um de cada vez. Eu começo.']] }]),
  c32_fim: () => longScene([
    { map: 'farm', at: [tc(28), tc(23)], night: 1, sit: 1, dir: 3, big: 'Não desliga', lines: [
      ['narr', 'A última noite antes de tudo mudar. O farol aceso. A caixinha de música tocando no bolso da Ana.'],
      ['ana', 'Sabe o que eu mais gostava da ligação? Quando nenhum dos dois falava nada e mesmo assim ninguém desligava.'],
      ['pietro', 'Eu ficava ouvindo você dormir e pensando: um dia vai ser do lado.'], ['ana', 'Um ano assim, Neco. Um ano inteiro.'],
      ['pietro', 'O ano mais longo e mais curto da minha vida.'], ['ana', 'Promete uma coisa?'], ['pietro', 'Qualquer coisa.']] },
    { map: 'farm', at: [tc(28), tc(23)], night: 1, sit: 1, dir: 3, z: 3, lines: [
      ['ana', 'Quando a gente acordar, se esse sítio sumir... promete que a gente constrói um de verdade?'],
      ['pietro', 'Prometo. Com horta, píer, dois cachorros e uma casinha à prova de trovão pro Paçoca.'], ['ana', 'E uma estante cheia de livro.'], ['pietro', 'E uma TV pra eu perder no videogame pra você.'],
      ['narr', 'O gato apareceu na ponta do píer, sentado, quieto, olhando os dois.'], ['gato', 'Miau. Quando vocês estiverem prontos. Sem pressa.'],
      ['ana', 'Neco... não desliga, tá?'], ['pietro', 'Nunca desliguei.'],
      ['narr', 'Agora o caminho tá aberto: o despertar espera por vocês, no quarto, juntos.']] }]),
  // cutscenes novas nos finais a dois que não tinham
  c_s_pi5: () => longScene([{ map: 'farm', at: [tc(28), tc(23)], sit: 1, dir: 3, big: 'Pôr do sol no píer', lines: [
    ['narr', 'O céu ficou laranja, depois rosa, depois roxo.'], ['ana', 'Neco, desculpa pelo ciúme da Valentina.'], ['pietro', 'Não pede desculpa. Eu gosto.'],
    ['ana', 'Gosta?'], ['pietro', 'É sinal que você ainda acha que alguém poderia me querer. Isso é ótimo pra autoestima.'], ['ana', 'Bobo.'],
    ['pietro', 'Mas fica tranquila. Eu tenho uma Piquituxa. A vaga tá preenchida desde 2025.'], ['ana', 'Contrato vitalício?'], ['pietro', 'Com cláusula de multa altíssima. Você que redigiu.'],
    ['narr', 'O sol sumiu atrás das árvores. Nenhum dos dois quis levantar.']] }]),
  c_t_3: () => longScene([{ map: 'farm', at: [tc(33), tc(8)], big: 'Ninguém solta a mão de ninguém', lines: [
    ['narr', 'Encolhido atrás das galinhas, molhado e tremendo: o Paçoca.'], ['ana', 'PAÇOCA! Ai, meu Deus, vem cá, vem!'], ['pietro', 'Calma, deixa ele vir. Ele tá assustado.'],
    ['narr', 'O Paçoca olhou pros dois. E pulou direto no colo do Pietro, sujando a camisa toda de lama.'], ['pietro', 'Tudo bem, campeão. Tudo bem. Acabou o trovão.'],
    ['ana', '(chorando e rindo) Eu achei que a gente tinha perdido ele.'], ['pietro', 'Ninguém se perde aqui, Piquituxa. Nem cachorro, nem a gente.'],
    ['ana', 'Promete que na próxima tempestade ele dorme dentro de casa?'], ['pietro', 'Prometo. Na nossa cama, se precisar.'], ['ana', 'Na cama não... tá, na cama.']] }]),
  c_v_5: () => longScene([{ map: 'town', at: [tc(8), tc(12)], npcs: ['padre'], big: 'A história da vila', lines: [
    ['padre', 'Sentem. Essa história eu conto pra poucos.'], ['padre', 'A Vila Aurora não estava em mapa nenhum. Ela foi aparecendo, casa por casa, a cada casal que sonhava aqui.'],
    ['padre', 'O Bento e a Neide sonharam a praça e a floricultura. Outro casal, antes deles, sonhou a igreja.'], ['ana', 'E a gente? O que a gente sonhou?'],
    ['padre', 'O sítio, minha filha. E o farol, eu acho. O farol acendeu pela primeira vez no dia que vocês chegaram.'], ['pietro', 'Padre, isso é muito pra um engenheiro processar.'],
    ['padre', 'Não precisa processar. Precisa cuidar. Uma vila sonhada só existe enquanto alguém cuida dela.'], ['ana', 'Então a gente cuida.']] }]),
  c_fa_5: () => longScene([{ map: 'farm', at: [tc(28), tc(23)], night: 1, big: 'O guardião', lines: [
    ['narr', 'O farol piscou três vezes. E uma voz, que não era de ninguém, falou baixinho.'], ['gato', 'Vocês cuidaram bem do lugar.'], ['ana', 'Gato?! Você tava aqui o tempo todo?'],
    ['gato', 'Eu sou o farol. E a cerca. E o vento na plantação. Sou o que fica quando os sonhadores vão embora.'], ['pietro', 'E quando a gente for embora?'],
    ['gato', 'Vocês não vão. Vocês vão voltar todo dia que dormirem pensando um no outro. Igual o Bento e a Neide.'], ['ana', 'Até quando?'], ['gato', 'Até sempre, ué. Miau.']] }])
});
(() => { for (const id of ['s_pi5', 't_3', 'v_5', 'fa_5']) { const m = MISSIONS.find(x => x.id === id); if (m && !m.cut) m.cut = 'c_' + id; } })();

// =====================================================================================
// 3) PROGRESSO ALÉM DO NÍVEL: laço do casal, história %, fama do sítio, coleções
// =====================================================================================
const LACO = [
  { need: 0, n: 'Recém-casados' }, { need: 5, n: 'Parceiros de roça', cut: 'laco_1' }, { need: 12, n: 'Dupla imbatível', cut: 'laco_2' },
  { need: 22, n: 'Cúmplices', cut: 'laco_3' }, { need: 34, n: 'Almas gêmeas', cut: 'laco_4' }, { need: 50, n: 'Sonhadores', cut: 'laco_5' }, { need: 70, n: 'Pra sempre', cut: 'laco_6' }
];
function lacoIdx() { const l = loveScore(); let i = 0; LACO.forEach((r, k) => { if (l >= r.need) i = k; }); return i; }
function mainMissions() { return MISSIONS.filter(m => m.ch > 0 && (m.ch <= 13 || CH_ORDER[m.ch]) && !m.goal); }
function storyPct() { const a = mainMissions(); return Math.round(a.filter(m => W.done[m.id]).length / a.length * 100); }
const FAMA = [0, 500, 1500, 4000, 8000, 15000];
function famaStars() { const s = soldN(); let n = 0; FAMA.forEach((v, i) => { if (s >= v) n = i; }); return n; }
function progHud() {
  const el = $('hProg'); if (!el || !W || !ME) return;
  const i = lacoIdx(), cur = LACO[i], nx = LACO[i + 1], l = loveScore();
  const pct = nx ? (l - cur.need) / (nx.need - cur.need) * 100 : 100;
  el.innerHTML = `<div>💞 <b>${cur.n}</b></div><div class="bar" style="height:5px"><i style="width:${pct}%;background:#ff7eb6"></i></div><div style="opacity:.85">📖 ${storyPct()}% · ${'⭐'.repeat(famaStars()) || '☆'}</div>`;
}
{ const _rh = refreshHud; refreshHud = function () { _rh(); try { progHud(); } catch (e) { } }; }
let lacoAskT = 0;
function lacoTick() {
  if (!W || !ME || !player || csOn || paused || miniOn || dlgOpen() || $('modal').style.display === 'flex' || (typeof TUT !== 'undefined' && TUT) || KICKED) return;
  if (performance.now() - lacoAskT < 6000) return;
  const i = lacoIdx();
  for (let k = 1; k <= i; k++) {
    if (gotMine('laco:' + k)) continue;
    lacoAskT = performance.now(); setGot('laco:' + k);
    toast('💞 O laço de vocês subiu: ' + LACO[k].n + '! Uma memória nova destravou.', 4500);
    setTimeout(() => playCutscene(LACO[k].cut), 1200); return;
  }
}
setInterval(() => { try { lacoTick(); } catch (e) { } }, 2000);

function openProgress() {
  const i = lacoIdx(), l = loveScore(), nx = LACO[i + 1];
  const row = (ic, t, v, p) => `<div class="ms"><h4>${ic} ${t}</h4><div>${v}</div>${p !== undefined ? `<div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, p)}%"></i></div>` : ''}</div>`;
  const fs = famaStars(), fNext = FAMA[fs + 1];
  let h = '<p style="margin-top:0">O nível mostra a experiência. Aqui está o resto: o quanto vocês cresceram juntos.</p>';
  h += row('💞', 'Laço do casal: ' + LACO[i].n, nx ? `${l} corações · próximo: <b>${nx.n}</b> com ${nx.need}. Ganhem corações fazendo missões a dois, momentos 💞, pescando juntos, treinando juntos e ajudando quem visita o sítio.` : 'Laço máximo. Pra sempre. 💞', nx ? (l - LACO[i].need) / (nx.need - LACO[i].need) * 100 : 100);
  h += row('📖', 'História principal', storyPct() + '% concluída', storyPct());
  h += row('⭐', 'Fama do sítio: ' + ('⭐'.repeat(fs) || 'nenhuma estrela ainda'), `R$ ${soldN().toLocaleString('pt-BR')} vendidos no total` + (fNext ? ` · próxima estrela com R$ ${fNext.toLocaleString('pt-BR')}` : ' · fama máxima!'), fNext ? soldN() / fNext * 100 : 100);
  const recs = Object.entries(W.fishRec || {}).map(([k, r]) => `${esc(IT[k].n)} ${r.cm}cm (${esc(CH[r.by] ? CH[r.by].name : '')})`).join(' · ');
  h += row('🎣', `Pesca: ${fishSpecies()}/${FISH_ALL.length} espécies · vara nível ${rodLevel()}`, `Você pescou ${fishCount()} · ${esc(CH[CH[ME].other].name)} pescou ${fishCount(CH[ME].other)}` + (recs ? '<br><small>Recordes: ' + recs + '</small>' : ''), fishSpecies() / FISH_ALL.length * 100);
  try { h += row('🌿', 'Segredos achados por você', secretsN() + '/' + SECRETS.length, secretsN() / SECRETS.length * 100); } catch (e) { }
  try { const mm = MOMENTS.filter(M => gotMine('m:' + M.id) || (W.moments || {})[M.id]).length; h += row('💗', 'Momentos do casal', mm + '/' + MOMENTS.length, mm / MOMENTS.length * 100); } catch (e) { }
  const mem = LACO.slice(1, i + 1);
  h += '<h3 style="margin:12px 0 6px">🎞️ Memórias destravadas</h3>' + (mem.length ? '<div class="row" style="flex-wrap:wrap;gap:6px">' + mem.map(r => `<button data-mem="${r.cut}">▶ ${esc(r.n)}</button>`).join('') + '</div>' : '<p>Ainda nenhuma: subam o laço pra destravar.</p>');
  openModal('💞 Progresso do casal', h);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mem]'); if (b) { closeModal(); playCutscene(b.dataset.mem, true); } });

// memórias (cutscenes longas) de cada nível de laço
Object.assign(CUTS, {
  laco_1: () => longScene([{ map: 'farm', at: [tc(13), tc(17)], big: '🎞️ Memória: Parceiros de roça', lines: [
    ['ana', 'Neco, lembra da primeira coisa que a gente plantou aqui?'], ['pietro', 'Tomate. E eu plantei a semente de cabeça pra baixo.'], ['ana', 'Semente não tem cabeça, amor.'],
    ['pietro', 'Tem sim. Eu calculei. Tinha um lado mais pontudo.'], ['ana', 'E mesmo assim nasceu.'], ['pietro', 'Nasceu torto, mas nasceu.'],
    ['ana', 'Igual a gente no começo: meio torto, meio sem saber, mas nasceu.'], ['pietro', 'E hoje olha: a horta inteira.'],
    ['ana', 'Hoje a gente é parceiro de roça.'], ['pietro', 'Parceiro de roça, de vida e de briga pelo controle da TV.'], ['ana', 'Essa última eu ganho sempre.'],
    ['narr', 'O Paçoca deitou no meio da horta, em cima dos tomates. Ninguém teve coragem de tirar ele.']] }]),
  laco_2: () => longScene([{ map: 'house', at: [tc(8), tc(13)], sit: 1, big: '🎞️ Memória: A primeira chamada de vídeo', lines: [
    ['narr', 'No sofá, a Ana achou uma foto antiga no celular: um print de chamada de vídeo, os dois com cara de sono.'], ['ana', 'Olha isso! A nossa primeira chamada de vídeo!'],
    ['pietro', 'Eu tava tão nervoso que arrumei o quarto inteiro e só aparecia o teto.'], ['ana', 'Eu falei com o teto do seu quarto por meia hora.'],
    ['pietro', 'Era um teto muito bonito.'], ['ana', 'E depois você dormiu. No meio de uma frase.'], ['pietro', 'Eu tava ouvindo! Juro! Fechei o olho pra ouvir melhor.'],
    ['ana', 'Você roncou, Neco.'], ['pietro', 'Ronquei com carinho.'], ['ana', 'E eu fiquei ouvindo até dormir também. Foi aí que eu soube.'],
    ['pietro', 'Soube o quê?'], ['ana', 'Que eu ia aguentar a distância. Se até o seu ronco me fazia companhia...'], ['pietro', 'Dupla imbatível. Até dormindo.']] }]),
  laco_3: () => longScene([{ map: 'house', at: [tc(5), tc(7)], big: '🎞️ Memória: A carta de 16 páginas', lines: [
    ['narr', 'Dentro da gaveta da mesinha, um envelope gordo, gasto de tanto abrir.'], ['pietro', 'Você guardou a carta?'], ['ana', 'Guardar? Eu leio quando tô com saudade. Já li umas cinquenta vezes.'],
    ['pietro', 'Dezesseis páginas, Piquituxa. Eu achei que você ia desistir na terceira.'], ['ana', 'Eu li tudo de uma vez. De madrugada. Chorando na página 9.'],
    ['pietro', 'A página 9 é a da viagem?'], ['ana', 'É a que você escreveu: "se eu pudesse, eu ia a pé até aí".'], ['pietro', 'E ia mesmo. Já tinha olhado no mapa: dava 8 dias de caminhada.'],
    ['ana', 'Você pesquisou isso?!'], ['pietro', 'Engenheiro. Eu pesquiso tudo.'], ['ana', 'Por que 16 páginas e não 17?'],
    ['pietro', 'Porque a 17 eu queria falar pessoalmente.'], ['ana', '...e falou?'], ['pietro', 'Tô falando todo dia desde então. Cúmplices, lembra?']] }]),
  laco_4: () => longScene([{ map: 'town', spot: /^Fonte da praça/, big: '🎞️ Memória: Cara de palhaço', lines: [
    ['narr', 'Na praça, um palhaço de festa fazia bichinhos de balão pra criançada.'], ['ana', 'Neco. Olha. É você.'], ['pietro', 'Lá vem.'],
    ['ana', 'Desculpa, mas é. Você tem cara de palhaço. Eu sempre disse.'], ['pietro', 'Você disse isso no nosso SEGUNDO encontro.'], ['ana', 'E você riu tanto que ficou vermelho, que nem nariz de palhaço.'],
    ['pietro', 'E foi aí que você se apaixonou?'], ['ana', 'Foi. Eu pensei: esse menino ri de si mesmo. Com ele a vida vai ser leve.'],
    ['pietro', 'Então ser palhaço deu certo.'], ['ana', 'Deu muito certo. O meu palhaço preferido.'], ['narr', 'O palhaço da praça fez um coração de balão vermelho e entregou pros dois sem falar nada.'],
    ['pietro', 'Até ele percebeu.'], ['ana', 'Almas gêmeas, Neco. Uma advogada séria e um palhaço engenheiro.']] }]),
  laco_5: () => longScene([{ map: 'farm', at: [tc(28), tc(23)], night: 1, sit: 1, dir: 3, big: '🎞️ Memória: Sonhadores', lines: [
    ['narr', 'O farol aceso. A caixinha de música tocando. O gato dormindo enrolado no último degrau do píer.'], ['ana', 'Você acha que a Dona Neide e o Bento sentavam aqui também?'],
    ['pietro', 'Com certeza. A pedra tem o B e o N riscados.'], ['ana', 'Quarenta anos depois e o lugar ainda lembra deles.'], ['pietro', 'Quarenta anos depois, alguém vai sentar aqui e achar um P e um A.'],
    ['ana', 'Você riscou?!'], ['pietro', 'Ontem. Bem pequenininho. Do lado do deles.'], ['ana', 'Neco...'],
    ['pietro', 'O gato disse que o sonho fica de pé enquanto alguém sonha junto. Eu quero que o nosso fique de pé pra sempre.'],
    ['ana', 'Então a gente é sonhador agora. Oficialmente.'], ['gato', '(sem abrir o olho) Miau. Já eram faz tempo.']] }]),
  laco_6: () => longScene([
    { map: 'town', at: [tc(8), tc(12)], npcs: ['padre'], big: '🎞️ Memória: Pra sempre', lines: [
      ['narr', 'Na igreja vazia, só os dois e o Padre Antônio arrumando as flores.'], ['padre', 'Vieram rezar ou vieram casar de novo? Porque toda vez que vocês entram aqui parece casamento.'],
      ['ana', 'Viemos agradecer, Padre.'], ['pietro', 'Por tudo. Pela distância, que ensinou a gente a esperar. E pelo agora, que ensinou a aproveitar.']] },
    { map: 'farm', at: [tc(22), tc(12)], z: 2.2, lines: [
      ['narr', 'Na volta pra casa, de mãos dadas pela estrada de terra.'], ['ana', 'Neco, lembra do que eu mais tinha medo?'], ['pietro', 'Que a distância fosse maior que a gente.'],
      ['ana', 'E não foi.'], ['pietro', 'Nunca chegou nem perto. Um ano de distância, e a vida inteira de perto.'], ['ana', 'Essa frase você ensaiou.'],
      ['pietro', 'Ensaiei. Trinta vezes. No espelho. Com cara de palhaço.'], ['ana', 'Eu te amo, sabia?'], ['pietro', 'Sabia. Mas fala de novo.'], ['ana', 'Eu te amo. Pra sempre.'],
      ['narr', 'E o Sítio Sonho Nosso, inteiro, pareceu concordar.']] }])
});
$('hProg').addEventListener('click', e => { e.stopPropagation(); if (W && ME && !csOn) openProgress(); });
