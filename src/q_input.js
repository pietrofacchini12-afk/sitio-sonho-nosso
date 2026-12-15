// ===================== TOQUE/CLIQUE PRA ANDAR (computador, celular e PC com tela touch) =====================
// clique do mouse no chão: o personagem anda até lá. No toque (celular) ele só anda pelo analógico; tocar numa coisa pertinho usa ela.
function tileOk(m, tx, ty) { return tx >= 0 && ty >= 0 && tx < m.w && ty < m.h && canStand(m, tc(tx), tc(ty) + 4); }
function findPath(m, sx, sy, goal) {
  const W_ = m.w, H_ = m.h, prev = new Int32Array(W_ * H_).fill(-2), q = [];
  const s = sy * W_ + sx; prev[s] = -1; q.push(s); let best = s, bd = goal(sx, sy), n = 0;
  while (q.length && n < 4000) {
    const c = q.shift(); n++; const cx = c % W_, cy = (c / W_) | 0; const d = goal(cx, cy); if (d < bd) { bd = d; best = c; if (d === 0) break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W_ || ny >= H_) continue; const k = ny * W_ + nx; if (prev[k] !== -2) continue; if (!tileOk(m, nx, ny) && !m.exits.some(e => ny === e.y && nx >= e.x && nx < e.x + (e.w || 1))) continue; prev[k] = c; q.push(k); }
  }
  const path = []; for (let c = best; c !== -1 && c !== s; c = prev[c]) path.unshift([tc(c % W_), tc((c / W_) | 0) + 4]);
  return { path, bd };
}
function screenToWorld(cx, cy) { return [cam.x + (cx - VW / 2) / ZOOM, cam.y + (cy - VH / 2) / ZOOM]; }
function pickAt(wx, wy) {
  let best = null, bd = 1e9; const cand = [];
  for (const o of curMap.objs) { if (!o.act || (o.cond && !o.cond())) continue; const d = o.dyn ? o.dyn() : o; cand.push({ x: d.x, y: d.y, r: Math.max(18, Math.min(o.r || 24, 40)), act: o.act, o }); }
  for (const n of npcs) cand.push({ x: n.x, y: n.y, r: 20, hy: 26, act: () => talkNPC(n.id, n) });
  for (const d of dogs) cand.push({ x: d.x, y: d.y, r: 18, act: () => petDog(d) });
  if (PARTNER && PARTNER.m === curMap.id) cand.push({ x: PARTNER.rx, y: PARTNER.ry, r: 20, hy: 30, act: () => partnerAct() });
  for (const c of cand) { const dd = Math.min(Math.hypot(c.x - wx, c.y - wy), c.hy ? Math.hypot(c.x - wx, c.y - c.hy - wy) : 1e9); if (dd < c.r && dd < bd) { bd = dd; best = c; } }
  return best;
}
function tapWorld(cx, cy) {
  if (!player || paused || csOn || miniOn || !curMap) return;
  const [wx, wy] = screenToWorld(cx, cy), m = curMap;
  const sx = Math.floor(player.x / TS), sy = Math.floor(player.y / TS);
  const tgt = pickAt(wx, wy);
  if (tgt) {
    if (Math.hypot(tgt.x - player.x, tgt.y - player.y) < 34) { faceTo(tgt.x, tgt.y); sfx('tap'); tgt.act(); return; }
    const gx = tgt.x, gy = tgt.y; const { path } = findPath(m, sx, sy, (x, y) => { const d = Math.hypot(tc(x) - gx, tc(y) + 4 - gy); return d < 34 ? 0 : d; });
    player.path = path; player.goal = tgt; showTapMark(tgt.x, tgt.y - 6, true); return;
  }
  const tx = Math.floor(wx / TS), ty = Math.floor(wy / TS);
  const { path } = findPath(m, sx, sy, (x, y) => Math.abs(x - tx) + Math.abs(y - ty));
  if (tileOk(m, tx, ty) && canStand(m, wx, wy)) { if (path.length) path[path.length - 1] = [wx, wy]; else path.push([wx, wy]); }
  player.path = path; player.goal = null; showTapMark(wx, wy, false);
}
function faceTo(x, y) { const dx = x - player.x, dy = y - player.y; player.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
let tapMark = null;
function showTapMark(x, y, obj) { tapMark = { x, y, t: 0, obj }; }
function drawTapMark(g, dt) { if (!tapMark) return; tapMark.t += dt; const k = tapMark.t / .6; if (k > 1) { tapMark = null; return; } g.strokeStyle = `rgba(255,211,77,${1 - k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(tapMark.x, tapMark.y, 6 + k * 10, 3 + k * 5, 0, 0, 7); g.stroke(); }
// segue o caminho (chamado no movePlayer quando não tem tecla/joystick)
function followPath(dt) {
  if (!player.path || !player.path.length) { if (player.path) { player.path = null; const G = player.goal; player.goal = null; if (G && !paused) { faceTo(G.x, G.y); sfx('tap'); G.act(); } } return null; }
  const [tx, ty] = player.path[0]; const dx = tx - player.x, dy = ty - player.y, l = Math.hypot(dx, dy);
  if (l < 3) { player.path.shift(); return followPath(dt); }
  return [dx / l, dy / l];
}
// toque/clique no mapa
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' || e.pointerType === 'pen') enableTouchUI();
  if (decoOn) { try { cv.setPointerCapture(e.pointerId); } catch (_) { } decoPointer(e, 'down'); return; }
  if (dlgOpen()) { dlgNext(); return; }
  const [ex, ey] = evXY(e.clientX, e.clientY);
  if (e.pointerType === 'touch' || e.pointerType === 'pen') { tapUse(ex, ey); return; } // no toque: só anda pelo analógico
  tapWorld(ex, ey);
});
cv.addEventListener('pointermove', e => { if (decoOn) decoPointer(e, 'move'); });
cv.addEventListener('pointerup', e => { if (decoOn) decoPointer(e, 'up'); });
cv.addEventListener('pointercancel', e => { if (decoOn) decoPointer(e, 'up'); });
// toque: usa a coisa tocada só se estiver pertinho (não anda)
function tapUse(cx, cy) {
  if (!player || paused || csOn || miniOn || !curMap) return;
  const [wx, wy] = screenToWorld(cx, cy), tgt = pickAt(wx, wy);
  if (tgt && Math.hypot(tgt.x - player.x, tgt.y - player.y) < 56) { faceTo(tgt.x, tgt.y); sfx('tap'); tgt.act(); }
}
// PC com tela touch: liga o joystick e o botão Usar no primeiro toque
let touchUIOn = false;
function enableTouchUI() { if (touchUIOn) return; touchUIOn = true; isTouch = true; $('joy').style.display = 'block'; $('act').style.display = 'block'; touchLayout(); }
// layout do celular deitado (padrão de jogo mobile): analógico sozinho na esquerda; Usar grande no canto direito com Missões/Mochila/Menu em arco; Conversa, Emotes e Decorar pequenos no alto, embaixo do dinheiro
function touchLayout() {
  document.body.classList.add('touch');
  const nb = $('netBar'), hr = $('hudR'); if (nb && hr && nb.parentNode !== hr) hr.appendChild(nb);
  const dk = $('bDeco'); if (dk && nb && dk.parentNode !== nb) nb.appendChild(dk);
  const c = $('bChat'); if (c && c.firstChild && c.firstChild.nodeType === 3) c.firstChild.textContent = '💬';
  const e = $('bEmo'); if (e) e.textContent = '😊';
  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); } catch (_) { }
}
addEventListener('touchstart', () => enableTouchUI(), { passive: true, capture: true });
// ===================== SALVAMENTO AUTOMÁTICO =====================
let savedEl = null, savedT = 0;
function showSaved(ok) {
  if (!savedEl) { savedEl = document.createElement('div'); savedEl.id = 'saved'; savedEl.style.cssText = 'position:fixed;right:14px;top:96px;z-index:9;background:rgba(10,25,40,.8);color:#bbf7d0;border-radius:10px;padding:3px 9px;font-size:12px;pointer-events:none;transition:opacity .5s;opacity:0'; document.body.appendChild(savedEl); }
  savedEl.textContent = ok ? '✓ salvo' : '… salvando de novo'; savedEl.style.color = ok ? '#bbf7d0' : '#fde68a'; savedEl.style.opacity = 1;
  clearTimeout(savedT); savedT = setTimeout(() => { savedEl.style.opacity = 0; }, ok ? 1200 : 4000);
}
// lembra onde cada um parou (mapa e posição)
let posTimer = 0;
let posShared = 0;
function savePos(force) {
  if (!player || !curMap || csOn || KICKED) return; const t = performance.now(); if (!force && t - posTimer < 4000) return; posTimer = t;
  const p = { m: curMap.id, x: Math.round(player.x), y: Math.round(player.y), d: player.dir, t: now() }; lsSet('pos_' + ME, p);
  // no mundo online a posição fica no sítio: abrindo o mesmo personagem em outro aparelho, continua de onde parou
  if (DB && W && (force || t - posShared > 6000)) { const o = W.pos && W.pos[ME]; if (!o || o.m !== p.m || Math.hypot(o.x - p.x, o.y - p.y) > 8 || force) { posShared = t; patch({ pos: { [ME]: p } }); } }
}
function restorePos() {
  const L = lsGet('pos_' + ME, null), S = W && W.pos && W.pos[ME]; const p = S && (!L || (S.t || 0) > (L.t || 0)) ? S : L;
  if (!p || !MAPS[p.m]) return false; const m = MAPS[p.m]; if (!canStand(m, p.x, p.y)) return false; curMap = m; player.x = p.x; player.y = p.y; player.dir = p.d || 0; return true;
}
addEventListener('pagehide', () => savePos(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) savePos(true); });
function __mapShot(id) { const m = MAPS[id]; const _old = curMap; curMap = m; try { const c = document.createElement('canvas'); c.width = m.w * TS; c.height = m.h * TS; const g = c.getContext('2d'); if (!staticCache[staticKey(m)]) buildStatic(m); g.drawImage(staticCache[staticKey(m)], 0, 0); const L = []; for (const o of m.objs) { if (o.noDraw || (o.cond && !o.cond())) continue; const d = o.dyn ? o.dyn() : o; L.push({ y: o.floor ? -1e9 : d.y, f: () => o.draw(g, 0) }); } L.sort((a, b) => a.y - b.y); for (const l of L) try { l.f(); } catch (e) { } g.strokeStyle = 'rgba(0,0,0,.18)'; g.fillStyle = '#000'; g.font = '9px sans-serif'; for (let x = 0; x < m.w; x++) { g.beginPath(); g.moveTo(x * TS, 0); g.lineTo(x * TS, m.h * TS); g.stroke(); if (x % 2 === 0) g.fillText(x, x * TS + 2, 9); } for (let y = 0; y < m.h; y++) { g.beginPath(); g.moveTo(0, y * TS); g.lineTo(m.w * TS, y * TS); g.stroke(); if (y % 2 === 0) g.fillText(y, 2, y * TS + 18); } return c.toDataURL(); } finally { curMap = _old; } }
function __gx() { return { get curMap() { return curMap; }, get paused() { return paused; }, get player() { return player; }, get npcs() { return npcs; }, DEST_ID, TS, MAPS, canStand, NPCS }; }
