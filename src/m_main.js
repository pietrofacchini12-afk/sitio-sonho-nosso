// ===================== INÍCIO =====================
let worldIsReady = false, dogCount = 0;
function drawStartPortraits() {
  for (const [id, c] of [['wP', 'pietro'], ['wA', 'ana']]) {
    const cvs = $(id).querySelector('canvas'), g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 150);
    g.setTransform(2.4, 0, 0, 2.4, 60, 140); drawChar(g, 0, 0, LOOKS[c], 0, gtime, false, HEIGHT[c]);
  }
}
let startRAF = 0;
function showStart(force) {
  $('start').style.display = 'flex'; paused = true; startOnlineStep();
  const loop = () => { if ($('start').style.display === 'none') return; drawStartPortraits(); startRAF = requestAnimationFrame(loop); gtime += .016; };
  cancelAnimationFrame(startRAF); loop();
}
function choose(c) {
  const ow = typeof curWorldObj === 'function' && curWorldObj(), online = ow && ow.type === 'online';
  if (online) {
    const lock = lsGet('meLock', null);
    if (lock && lock !== c) { toast('Neste mundo online você é ' + CH[lock].name + '. Cada um joga com o seu personagem.', 4000); return; }
    if (PARTNER && PARTNER.c === c && lock !== c) {
      if (performance.now() - (choose.armT || 0) > 6000 || choose.armC !== c) { choose.armT = performance.now(); choose.armC = c; toast(CH[c].name + ' já está jogando em outro aparelho. Se você é ' + CH[c].name + ', toque de novo: o jogo continua aqui, de onde parou, e o outro aparelho sai.', 6000); return; }
    }
    lsSet('meLock', c);
  }
  ME = c; lsSet('me', c);
  if (!ART.ok) { $('startNote').textContent = 'Carregando a arte do jogo…'; return; }
  if (!worldIsReady) { $('startNote').textContent = 'Carregando o mundo… só um instante.'; return; }
  begin();
}
$('wP').onclick = () => choose('pietro'); $('wA').onclick = () => choose('ana');
function worldReady() {
  worldIsReady = true; try { worldLoaded(); } catch (e) { }
  if (ART.ok) $('startNote').textContent = DB ? 'Mundo compartilhado carregado. O que um fizer, o outro vê.' : 'Modo sozinho: o progresso fica salvo neste navegador.';
  if (ME && $('start').style.display === 'none') return;
  if (ME && ART.ok && !olStartOn()) begin();
}
function begin() {
  $('start').style.display = 'none'; paused = false;
  { const ow = typeof curWorldObj === 'function' && curWorldObj(); if (ow && ow.type === 'online' && !lsGet('meLock', null)) lsSet('meLock', ME); }
  if (!MAPS.farm) { buildFarm(); buildTown(); buildHouse(); addLoreObjects(); addNatureObjects(); DEST.forEach(buildDest); addPeopleObjects(); addLifeObjects(); addFarmGrowthObjects(); }
  furnInit(); furnSync(true); try { landInit(); } catch (e) { } try { soldInit(); } catch (e) { } try { claimChar(); } catch (e) { }
  if (!W.flags.love0) patch({ love: (W.love || 0) + 1, flags: { love0: 1 } });
  if (!W.flags.colInit) { const c = {}; for (const ch of ['pietro', 'ana']) for (const k in (W.inv[ch] || {})) if (W.inv[ch][k] > 0 && IT[k]) c[k] = 1; patch({ col: c, flags: { colInit: 1 } }); }
  if (W.dogs.d0 && W.dogs.d0.breed === 'caramelo' && !W.flags.dachs) { patch({ dogs: { d0: { breed: 'salsicha' } }, flags: { dachs: 1 } }); }
  if (!player) player = makePlayer();
  curMap = MAPS.farm; player.x = MAPS.farm.spawn.x + (ME === 'ana' ? -24 : 24); player.y = MAPS.farm.spawn.y; player.dir = 0; restorePos();
  snapCam(); placeDogs(); placeNPCs(); refreshHud(); sendPresence(true);
  dogCount = Object.keys(W.dogs).length;
  const seen = lsGet('seenWedding_' + ME, 0), sk = DB ? sitioKey() : null, olFirst = sk && !lsGet('olSeen_' + sk + '_' + ME, 0);
  if (olFirst) { lsSet('olSeen_' + sk + '_' + ME, 1); setTimeout(() => playCutscene('wedding'), 400); } // primeira vez no sítio online: a história começa de novo, juntos
  else if (!seen && !W.after) setTimeout(() => playCutscene('wedding'), 400);
  else setTimeout(() => toast('Bem-vindo de volta, ' + CH[ME].name + '!'), 600);
  if (seen && !tutDone()) setTimeout(() => { if (!csOn) startTutorial(); }, 1200);
}
function onRemoteWorld() {
  if (!curMap || !player) return; // ainda na tela de quem joga
  furnSync(); if (decoOn) decoUI();
  const n = Object.keys(W.dogs).length; if (n !== dogCount) { dogCount = n; placeDogs(); }
  if (W.after && staticCache.farm === undefined) { }
}
// caminho alternativo: se o banco não responde, joga sozinho
resize(); setupTouch();
{ const saved = lsGet('me', null); if (saved && CH[saved]) ME = saved; }
showStart();
$('startNote').textContent = 'Carregando a arte do jogo… 0%';
loadArt(p => { if (!worldIsReady || !ART.ok) $('startNote').textContent = 'Carregando a arte do jogo… ' + Math.round(p * 100) + '%'; })
  .then(() => { $('startNote').textContent = worldIsReady ? (DB ? 'Mundo compartilhado carregado. O que um fizer, o outro vê.' : 'Modo sozinho: o progresso fica salvo neste navegador.') : 'Carregando o mundo… só um instante.'; if (ME && worldIsReady && $('start').style.display !== 'none' && !olStartOn()) begin(); })
  .catch(e => { $('startNote').textContent = 'Não consegui carregar a arte. Recarregue a página. (' + e.message + ')'; });
if (ME) $('startNote').textContent = 'Carregando o mundo…';
// connect() agora roda quando o mundo é escolhido (startWorld)
addEventListener('pagehide', () => { clearTimeout(wTimer); flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(wTimer); flush(); } });
requestAnimationFrame(frame);
window.__dbg = { playCutscene, endCutscene };
