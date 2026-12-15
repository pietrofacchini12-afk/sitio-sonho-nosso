// ===================== MÚSICA DE FUNDO (composta na hora, muda com o lugar e com a cena) =====================
// Nada de arquivo de áudio: cada clima tem tom, ritmo, acordes e instrumentos próprios, tocados pelo Web Audio.
const MUS = { on: true, vol: .7, mood: null, want: null, bus: null, fx: null, step: 0, next: 0, timer: 0, motif: null, bar: 0, fadeT: 0 };
(() => { const s = lsGet('music', null); if (s) { MUS.on = s.on !== false; MUS.vol = typeof s.vol === 'number' ? s.vol : .7; } })();
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], HMIN = [0, 2, 3, 5, 7, 8, 11], LYD = [0, 2, 4, 6, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10];
// prog: graus da escala (0 = I). lead: instrumento da melodia; dens: chance de nota por colcheia
const MOODS = {
  farm: { bpm: 90, root: 60, sc: MAJ, prog: [0, 4, 5, 3], lead: 'pluck', dens: .42, pad: 'soft', bass: 'half', perc: 'shaker', vol: .9 },
  night: { bpm: 62, root: 57, sc: LYD, prog: [0, 2, 3, 0], lead: 'bell', dens: .2, pad: 'warm', bass: 'whole', perc: null, vol: .8 },
  town: { bpm: 106, root: 62, sc: MAJ, prog: [0, 5, 3, 4], lead: 'pluck', dens: .55, pad: 'soft', bass: 'walk', perc: 'light', vol: .85 },
  house: { bpm: 78, root: 65, sc: MAJ, prog: [0, 3, 5, 4], lead: 'epiano', dens: .32, pad: 'warm', bass: 'half', perc: null, vol: .85 },
  abroad: { bpm: 100, root: 67, sc: MAJ, prog: [0, 3, 4, 0], lead: 'reed', dens: .5, pad: null, bass: 'oompa', perc: 'light', vol: .8 },
  romance: { bpm: 70, root: 63, sc: MAJ, prog: [0, 5, 3, 4], lead: 'bell', dens: .34, pad: 'strings', bass: 'whole', perc: null, vol: .95 },
  wedding: { bpm: 66, root: 60, sc: MAJ, prog: [0, 3, 4, 0, 5, 3, 4, 4], lead: 'bell', dens: .3, pad: 'organ', bass: 'whole', perc: null, vol: 1 },
  party: { bpm: 122, root: 62, sc: MAJ, prog: [0, 4, 5, 3], lead: 'pluck', dens: .65, pad: 'soft', bass: 'walk', perc: 'groove', vol: .85 },
  mystery: { bpm: 58, root: 57, sc: HMIN, prog: [0, 0, 5, 4], lead: 'bell', dens: .14, pad: null, drone: 1, bass: null, perc: 'heart', vol: 1 },
  rain: { bpm: 64, root: 62, sc: DOR, prog: [0, 3, 0, 4], lead: 'epiano', dens: .26, pad: 'warm', bass: 'whole', perc: null, vol: .85 },
  xmas: { bpm: 92, root: 64, sc: MAJ, prog: [0, 3, 4, 0], lead: 'bell', dens: .5, pad: 'warm', bass: 'half', perc: 'sleigh', vol: .85 },
  magic: { bpm: 64, root: 62, sc: LYD, prog: [0, 1, 0, 4], lead: 'bell', dens: .55, pad: 'strings', bass: 'whole', perc: null, arp: 1, vol: .9 },
  mini: { bpm: 128, root: 64, sc: MAJ, prog: [0, 5, 3, 4], lead: 'pluck', dens: .6, pad: null, bass: 'walk', perc: 'groove', vol: .8 },
};
// cenas: clima por cutscene (função = muda no meio da cena)
const CUT_MUS = {
  wedding: 'wedding', vows: 'wedding', credits: 'romance', partyAna: 'party', partyPi: 'party', aurora: 'magic',
  ending: (sh, i, S) => { const dots = S.findIndex(s => s.big === '...'), sun = S.findIndex(s => s.txt === 'E então, o sol.'); return dots >= 0 && i >= dots && (sun < 0 || i < sun) ? 'mystery' : i < dots ? 'night' : 'romance'; },
  m_estrelas: 'night', m_cafe: 'house', m_chuva: 'rain', m_cinema: 'romance', m_oracao: 'night', m_natal: 'xmas', m_carta: 'romance', m_renovar: 'wedding', m_fusca: 'party',
};
function musicMood() {
  if (typeof csOn !== 'undefined' && csOn && CS) { const sh = CS.shots[CS.i] || {}; if (sh.mus) return sh.mus; const f = CUT_MUS[CS.id]; return typeof f === 'function' ? f(sh, CS.i, CS.shots) : f || 'romance'; }
  if (typeof miniOn !== 'undefined' && miniOn) return 'mini';
  if (!W || !curMap) return 'romance';
  if (curMap.id === 'house') { if (W.done.e_relogio && !W.done.e_porta) return 'mystery'; return isNight() ? 'night' : 'house'; }
  if (curMap.abroad) return 'abroad';
  try { if (snowing() && gameClock().m === 11) return 'xmas'; } catch (e) { }
  if (isNight()) return 'night';
  if (typeof raining === 'function' && raining()) return 'rain';
  if (curMap.id === 'town') return 'town';
  return 'farm';
}
function musEnsure() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; } }
  if (AC.state === 'suspended') AC.resume().catch(() => { });
  if (!MUS.bus) {
    MUS.bus = AC.createGain(); MUS.bus.gain.value = 0;
    const comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    // eco suave pra dar espaço
    const d = AC.createDelay(1), fb = AC.createGain(), lp = AC.createBiquadFilter(), wet = AC.createGain();
    d.delayTime.value = .33; fb.gain.value = .32; lp.type = 'lowpass'; lp.frequency.value = 2200; wet.gain.value = .28;
    MUS.dry = AC.createGain(); MUS.dry.connect(comp); MUS.dry.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(comp);
    comp.connect(MUS.bus); MUS.bus.connect(AC.destination);
    const n = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate), c = n.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; MUS.noise = n;
  }
  return true;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function env(gn, t, a, peak, dur, rel) { const g = gn.gain; g.setValueAtTime(0, t); g.linearRampToValueAtTime(peak, t + a); g.setValueAtTime(peak, t + Math.max(a, dur - rel)); g.exponentialRampToValueAtTime(.0001, t + dur); }
function osc(type, f, t, dur, vol, o = {}) {
  const O = AC.createOscillator(), G = AC.createGain(); O.type = type; O.frequency.setValueAtTime(f, t); if (o.det) O.detune.value = o.det;
  if (o.vib) { const L = AC.createOscillator(), LG = AC.createGain(); L.frequency.value = o.vib; LG.gain.value = f * .006; L.connect(LG); LG.connect(O.frequency); L.start(t); L.stop(t + dur + .05); }
  let out = G; if (o.lp) { const F = AC.createBiquadFilter(); F.type = 'lowpass'; F.frequency.setValueAtTime(o.lp, t); if (o.lpEnd) F.frequency.exponentialRampToValueAtTime(o.lpEnd, t + dur); G.connect(F); out = F; }
  O.connect(G); out.connect(MUS.dry);
  if (o.pad) env(G, t, o.a || .5, vol, dur, o.r || .8); else { G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(vol, t + (o.a || .005)); G.gain.exponentialRampToValueAtTime(.0001, t + dur); }
  O.start(t); O.stop(t + dur + .05);
}
function noiseHit(t, dur, vol, f, q = 1, type = 'bandpass') { const S = AC.createBufferSource(), F = AC.createBiquadFilter(), G = AC.createGain(); S.buffer = MUS.noise; F.type = type; F.frequency.value = f; F.Q.value = q; S.connect(F); F.connect(G); G.connect(MUS.dry); G.gain.setValueAtTime(vol, t); G.gain.exponentialRampToValueAtTime(.0001, t + dur); S.start(t); S.stop(t + dur + .02); }
function kick(t, vol, f0 = 120) { const O = AC.createOscillator(), G = AC.createGain(); O.frequency.setValueAtTime(f0, t); O.frequency.exponentialRampToValueAtTime(40, t + .18); G.gain.setValueAtTime(vol, t); G.gain.exponentialRampToValueAtTime(.0001, t + .25); O.connect(G); G.connect(MUS.dry); O.start(t); O.stop(t + .3); }
function playLead(kind, m, t, d, v) {
  const f = mtof(m);
  if (kind === 'pluck') { osc('triangle', f, t, d * 1.6, v * .5, { lp: 3200, lpEnd: 700 }); osc('sine', f * 2, t, d * .8, v * .12); }
  else if (kind === 'bell') { osc('sine', f, t, 1.8, v * .38); osc('sine', f * 2.76, t, .6, v * .09); osc('sine', f * 2, t, 1.1, v * .1); }
  else if (kind === 'epiano') { osc('sine', f, t, 1.3, v * .42); osc('sine', f * 2, t, .5, v * .1); osc('triangle', f, t, .25, v * .08); }
  else if (kind === 'reed') { osc('square', f, t, d * 1.4, v * .12, { lp: 1900, vib: 5.5, a: .03 }); osc('sawtooth', f * 1.003, t, d * 1.4, v * .1, { lp: 1600, a: .03 }); }
}
function playPad(kind, notes, t, d) {
  for (const m of notes) {
    const f = mtof(m);
    if (kind === 'organ') { osc('sine', f, t, d, .07, { pad: 1, a: .25, r: .5 }); osc('sine', f * 2, t, d, .035, { pad: 1, a: .25, r: .5 }); osc('sine', f * 3, t, d, .015, { pad: 1, a: .25, r: .5 }); }
    else if (kind === 'strings') { osc('sawtooth', f, t, d, .035, { pad: 1, lp: 1300, a: .8, r: 1.1, det: -6 }); osc('sawtooth', f, t, d, .035, { pad: 1, lp: 1300, a: .8, r: 1.1, det: 7, vib: 4.5 }); }
    else if (kind === 'warm') osc('triangle', f, t, d, .06, { pad: 1, lp: 900, a: .7, r: 1 });
    else osc('sine', f, t, d, .045, { pad: 1, a: .4, r: .8 });
  }
}
function newMotif(M) { const r = []; let p = 2; for (let i = 0; i < 16; i++) { if (Math.random() < M.dens || i === 0) { p = clamp(p + Math.round((Math.random() - .5) * 4), -2, 9); r.push(p); } else r.push(null); } return r; }
function scaleNote(M, deg, oct = 0) { const n = M.sc.length, o = Math.floor(deg / n); return M.root + M.sc[((deg % n) + n) % n] + 12 * (o + oct); }
function musStep(t) {
  const M = MOODS[MUS.mood]; if (!M) return; const s = MUS.step % 16, beat = 60 / M.bpm, e = beat / 2;
  if (s === 0) { MUS.bar++; if (!MUS.motif || MUS.bar % 4 === 1) MUS.motif = newMotif(M); }
  const deg = M.prog[Math.floor(MUS.step / 8) % M.prog.length], chord = [deg, deg + 2, deg + 4].map(d => scaleNote(M, d, -1));
  const vol = M.vol;
  if (s % 8 === 0 && M.pad) playPad(M.pad, chord, t, e * 8 + .3);
  if (M.drone && s === 0) { osc('sawtooth', mtof(M.root - 24), t, e * 16 + .5, .05, { pad: 1, lp: 260, a: 1.2, r: 1.5 }); osc('sawtooth', mtof(M.root - 24 + 6), t + e * 8, e * 8 + .5, .02, { pad: 1, lp: 300, a: 1.5, r: 1.2 }); }
  if (M.bass) {
    const b = scaleNote(M, deg, -2);
    if (M.bass === 'whole' && s % 8 === 0) osc('triangle', mtof(b), t, e * 8, .16 * vol, { a: .03 });
    if (M.bass === 'half' && s % 4 === 0) osc('triangle', mtof(s % 8 === 0 ? b : b + 7), t, e * 3.5, .15 * vol, { a: .01 });
    if (M.bass === 'walk' && s % 2 === 0) osc('triangle', mtof(scaleNote(M, deg + [0, 2, 4, 5][(s / 2) % 4], -2)), t, e * 1.8, .14 * vol, { a: .01 });
    if (M.bass === 'oompa' && s % 2 === 0) { if (s % 4 === 0) osc('triangle', mtof(b), t, e * 1.5, .15 * vol); else for (const c of chord) osc('triangle', mtof(c), t, e * .9, .03 * vol); }
  }
  if (M.arp) { const a = chord.concat(chord.map(c => c + 12)); playLead('bell', a[s % a.length] + 12, t, e, .22 * vol); }
  const mm = MUS.motif[s % 16]; if (mm != null && (s % 2 === 0 || Math.random() < .6)) { const v = (s % 4 === 0 ? .55 : .4) * vol; playLead(M.lead, scaleNote(M, deg + mm), t, e, v); }
  if (M.perc === 'shaker' && s % 2 === 1) noiseHit(t, .05, .035, 7000, 1.5);
  if (M.perc === 'light') { if (s % 4 === 0) kick(t, .1); if (s % 2 === 1) noiseHit(t, .04, .03, 8000, 2); }
  if (M.perc === 'groove') { if (s % 4 === 0) kick(t, .22); if (s % 8 === 4) noiseHit(t, .12, .09, 1800, .8); if (s % 2 === 1) noiseHit(t, .035, .04, 9000, 2); }
  if (M.perc === 'sleigh' && s % 2 === 1) { noiseHit(t, .07, .05, 9500, 4); }
  if (M.perc === 'heart' && (s === 0 || s === 1 || s === 8 || s === 9)) kick(t + (s % 2 ? .02 : 0), s % 2 ? .07 : .11, 70);
  MUS.step++;
}
function musTick() {
  if (!AC || !MUS.bus) return;
  const want = MUS.on ? musicMood() : null, now = AC.currentTime, G = MUS.bus.gain;
  if (want !== MUS.want) {
    MUS.want = want; G.cancelScheduledValues(now); G.setValueAtTime(G.value, now); G.linearRampToValueAtTime(0, now + .9); MUS.fadeT = now + .9;
  }
  if (MUS.fadeT && now >= MUS.fadeT) { MUS.fadeT = 0; MUS.mood = MUS.want; MUS.step = 0; MUS.bar = 0; MUS.motif = null; MUS.next = now + .05; if (MUS.mood) { G.cancelScheduledValues(now); G.setValueAtTime(0, now); G.linearRampToValueAtTime(MUS.vol * .5, now + 1.6); } }
  if (!MUS.mood || MUS.fadeT) return;
  const M = MOODS[MUS.mood], e = 60 / M.bpm / 2;
  if (MUS.next < now - .2) MUS.next = now + .05;
  while (MUS.next < now + .3) { try { musStep(MUS.next); } catch (err) { console.warn(err); } MUS.next += e; }
}
function musStart() { if (!musEnsure()) return; if (!MUS.timer) MUS.timer = setInterval(musTick, 60); }
function musSet(on, vol) {
  if (on !== undefined) MUS.on = on; if (vol !== undefined) MUS.vol = vol; lsSet('music', { on: MUS.on, vol: MUS.vol });
  if (MUS.bus && MUS.mood && !MUS.fadeT) { const n = AC.currentTime; MUS.bus.gain.cancelScheduledValues(n); MUS.bus.gain.setValueAtTime(MUS.bus.gain.value, n); MUS.bus.gain.linearRampToValueAtTime(MUS.vol * .5, n + .3); }
}
// o navegador só deixa tocar som depois do primeiro toque/clique
['pointerdown', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, () => musStart(), { passive: true }));
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend().catch(() => { }); else AC.resume().catch(() => { }); });
// ===================== TELA CHEIA =====================
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches));
function goFullscreen() {
  const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
  if (STANDALONE) { toast('O jogo já está em tela cheia, aberto como app.'); return; }
  if (rq && !IOS) { Promise.resolve(rq.call(el, { navigationUI: 'hide' })).then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => showHomeScreenHelp()); return; }
  showHomeScreenHelp();
}
function showHomeScreenHelp() {
  openModal('Jogar em tela cheia', `<p>No iPhone, o Safari não deixa um site esconder a barra de cima. O jeito é instalar o jogo como um app, e aí ele abre sem barra nenhuma:</p>
  <p><b>1.</b> Abra o link do jogo no <b>Safari</b>.<br><b>2.</b> Toque no botão <b>Compartilhar</b> (o quadradinho com a setinha pra cima ⬆).<br><b>3.</b> Role e toque em <b>Adicionar à Tela de Início</b>, depois em <b>Adicionar</b>.<br><b>4.</b> Abra o jogo pelo ícone 🌻 que apareceu na tela do celular.</p>
  <p>Pronto: tela cheia, e o jogo fica sempre de lado. <b>Importante:</b> o iPhone guarda o app separado do Safari. Antes, use Menu → <b>💾 Levar progresso</b> pra copiar o seu jogo pro app.</p>
  <p style="opacity:.8">No Android e no computador, o botão Tela cheia já funciona direto.</p>`);
}
// ===================== LEVAR O PROGRESSO (Safari → app da Tela de Início, ou outro aparelho) =====================
function saveCode() { const o = {}; if (!LS) return ''; flushNow(); for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.startsWith('ssn_')) o[k] = LS.getItem(k); } return 'SSN1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function flushNow() { try { if (W && !DB) lsSet('world', W); savePos(true); } catch (e) { } }
function openSaveMove() {
  const code = saveCode();
  const b = openModal('Levar meu progresso', `<p>O iPhone guarda o jogo do Safari e o do app da Tela de Início em lugares separados. Pra levar o progresso:</p>
  <p><b>1.</b> Onde está o progresso, toque em <b>Copiar código</b>.<br><b>2.</b> Abra o jogo no outro lugar (o app 🌻), vá em Menu → <b>💾 Levar progresso</b>, cole o código e toque em <b>Carregar</b>.</p>
  <div class="row"><button id="svCopy" class="pri">📋 Copiar código</button></div>
  <textarea id="svIn" placeholder="Cole aqui o código pra carregar…" style="width:100%;min-height:80px;margin-top:10px;border-radius:10px;padding:8px;font:inherit;font-size:13px;color:#1b2a3a;user-select:text;-webkit-user-select:text"></textarea>
  <div class="row"><button id="svLoad">⬇ Carregar código</button></div>`);
  $('svCopy').onclick = () => { const done = () => toast('Código copiado! Agora cole no outro lugar.'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done).catch(() => { $('svIn').value = code; $('svIn').select(); toast('Selecionei o código: toque em Copiar.'); }); else { $('svIn').value = code; $('svIn').select(); } };
  $('svLoad').onclick = () => {
    const v = ($('svIn').value || '').trim(); if (!v.startsWith('SSN1:')) { toast('Esse código não parece do jogo.'); return; }
    let o; try { o = JSON.parse(decodeURIComponent(escape(atob(v.slice(5))))); } catch (e) { toast('Código incompleto. Copie de novo.'); return; }
    if (!o['ssn_world']) { toast('Esse código não tem um mundo salvo.'); return; }
    if (!confirmLoad()) return;
    for (const k in o) if (k.startsWith('ssn_')) LS.setItem(k, o[k]);
    toast('Progresso carregado! Reabrindo…'); setTimeout(() => location.reload(), 900);
  };
}
let loadArm = 0;
function confirmLoad() { if (performance.now() - loadArm < 4000) return true; loadArm = performance.now(); toast('Isso troca o progresso deste aparelho pelo do código. Toque em Carregar de novo pra confirmar.', 4000); return false; }
(() => { if (!IOS || STANDALONE) return; const s = $('start'); if (!s) return; const p = document.createElement('p'); p.className = 'iosTip'; p.style.cssText = 'font-size:14px;opacity:.95;margin:0;max-width:440px'; p.innerHTML = '📲 Dica: pra jogar em <b>tela cheia</b>, sem a barra do Safari, adicione o jogo à Tela de Início (Menu → ⛶ Tela cheia explica como).'; s.appendChild(p); })();
function __mus() { return [MUS.mood, MUS.want, AC && AC.state, MUS.on]; }
function __deco() { return decoOn; }
function __net() { return { room: !!ROOM, db: !!DB, partner: PARTNER, me: ME }; }
function __cs() { return CS ? { i: CS.i, n: CS.shots.length, st: CS.st, id: CS.id } : null; }
