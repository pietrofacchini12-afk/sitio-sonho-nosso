// ===================== INTERFACE BÁSICA =====================
// avisos no canto: no celular embaixo do quadro da esquerda, no PC embaixo do dinheiro (nunca no meio da tela)
function placeToasts() {
  const T = $('toasts'); if (!T) return;
  let inGame = false; try { inGame = $('start').style.display === 'none' && !decoOn && !csOn; } catch (e) { }
  if (!inGame) { T.removeAttribute('style'); T.classList.remove('side'); return; }
  const a = isTouch ? $('hudL') : $('hudR'), r = a ? lrect(a) : null; if (!r || !r.width) return;
  T.classList.add('side');
  T.style.cssText = isTouch ? `top:${Math.round(r.bottom + 6)}px;left:${Math.round(r.left)}px;right:auto;bottom:auto;transform:none;align-items:flex-start` : `top:${Math.round(r.bottom + 8)}px;right:${Math.round(scrW() - r.right)}px;left:auto;bottom:auto;transform:none;align-items:flex-end`;
}
function toast(s, ms = 2600) { placeToasts(); const d = document.createElement('div'); d.className = 'toast'; d.textContent = s; $('toasts').appendChild(d); setTimeout(() => d.remove(), ms); const max = isTouch && scrH() < 500 ? 2 : 4; while ($('toasts').children.length > max) $('toasts').firstChild.remove(); }
function refreshHud() {
  if (!W || !ME) return;
  $('money').textContent = 'R$ ' + money().toLocaleString('pt-BR');
  const L = levelFromXp(totalXp()); $('lvl').textContent = L.l; $('xpb').style.width = (L.rest / L.need * 100) + '%';
  const sp = specialDay(); $('hDate').textContent = (scrW() > 640 ? dateStr() : dateStr().replace(/ de 20\d\d/, '')) + (sp ? ' · ' + sp : '');
  $('hName').textContent = CH[ME].name + (curMap && scrW() > 640 ? ' · ' + curMap.name : '');
  const o = CH[ME].other;
  partnerHudHtml(); refreshGoal();
}
// ---------- diálogo ----------
let dlgQ = [], dlgCb = null;
const SPEAK = { narr: { n: '' }, pietro: { n: 'Pietro' }, ana: { n: 'Ana Julia' }, gato: { n: 'Sr. Bigode' } };
function speakerName(k) { if (SPEAK[k]) return k === 'pietro' || k === 'ana' ? CH[k].name : SPEAK[k].n; return NPCS[k] ? NPCS[k].n : k; }
function say(lines, cb) { dlgQ = lines.slice(); dlgCb = cb || null; paused = true; dlgShow(); }
function dlgOpen() { return $('dlg').style.display === 'block'; }
function dlgShow() {
  const L = dlgQ[0]; if (!L) { $('dlg').style.display = 'none'; paused = $('modal').style.display === 'flex'; const c = dlgCb; dlgCb = null; if (c) c(); return; }
  const [who, txt, opts] = L; $('dlg').style.display = 'block';
  $('dlgName').textContent = speakerName(who); $('dlgText').textContent = txt;
  const pc = $('dlg').querySelector('canvas'), g = pc.getContext('2d'); g.clearRect(0, 0, 84, 84);
  const gr = g.createLinearGradient(0, 0, 0, 84); gr.addColorStop(0, '#4a90c2'); gr.addColorStop(1, '#2a5a80'); g.fillStyle = gr; g.fillRect(0, 0, 84, 84);
  g.save(); g.translate(42, 52); g.scale(2.6, 2.6);
  if (who === 'pietro' || who === 'ana') drawChar(g, 0, 40, LOOKS[who], 0, gtime, false, 1);
  else if (NPCS[who]) drawChar(g, 0, 40, Object.assign({}, DEFLOOK.pietro, NPCS[who].look), 0, gtime, false, 1);
  else if (who === 'gato') { g.scale(1.6, 1.6); drawCat(g, 0, 14, gtime); }
  else { g.restore(); g.save(); star(g, 42, 42, 22, '#ffcc33'); }
  g.restore();
  const O = $('dlgOpts'); O.innerHTML = '';
  if (opts) { $('dlgHint').style.display = 'none'; for (const [label, fn] of opts) { const b = document.createElement('button'); b.textContent = label; b.onclick = e => { e.stopPropagation(); dlgQ = []; $('dlg').style.display = 'none'; paused = false; dlgCb = null; fn(); }; O.appendChild(b); } }
  else $('dlgHint').style.display = 'block';
}
function dlgNext() { if (dlgQ[0] && dlgQ[0][2]) return; dlgQ.shift(); dlgShow(); }
$('dlg').addEventListener('click', () => dlgNext());
// ---------- modal ----------
function openModal(title, html) { $('mtitle').textContent = title; $('mbody').innerHTML = html; $('modal').style.display = 'flex'; paused = true; return $('mbody'); }
function closeModal() { $('modal').style.display = 'none'; paused = dlgOpen(); if (paintState) paintState = null; }
$('mclose').onclick = closeModal;
$('modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closeModal(); });
$('bDeco').onclick = () => openDeco(); $('bMis').onclick = () => openMissions(); $('bInv').onclick = () => openInventory(); $('bMenu').onclick = () => openMenu();

// ---------- som (WebAudio, gerado) ----------
let AC = null;
function sfx(kind) {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const notes = { tap: [660], gift: [523, 659, 784], level: [523, 659, 784, 1046], coin: [988, 1318], plant: [392, 523], harvest: [523, 784], bad: [220, 180], fish: [784, 988, 1175], win: [523, 659, 784, 1046, 1318] }[kind] || [440];
    notes.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, AC.currentTime + i * .08); g.gain.exponentialRampToValueAtTime(.12, AC.currentTime + i * .08 + .02); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + i * .08 + .22); o.connect(g).connect(AC.destination); o.start(AC.currentTime + i * .08); o.stop(AC.currentTime + i * .08 + .25); });
  } catch (e) { }
}

// ===================== MISSÕES =====================
function dailyFor(dayN) {
  const r = (k, arr) => arr[Math.floor(hash(dayN, k, 11) * arr.length)];
  return [
    Object.assign({ id: 'd' + dayN + 'p', who: 'pietro', ch: 0, xp: 30 + level() * 2, $: 40 + level() * 5 }, r(1, DAILY.pietro)),
    Object.assign({ id: 'd' + dayN + 'a', who: 'ana', ch: 0, xp: 30 + level() * 2, $: 40 + level() * 5 }, r(2, DAILY.ana)),
    Object.assign({ id: 'd' + dayN + 'x', who: 'any', ch: 0, xp: 20 + level() * 2, $: 30 + level() * 4 }, r(3, DAILY.any)),
    Object.assign({ id: 'd' + dayN + 'c', who: 'coop', ch: 0, xp: 60 + level() * 3, $: 60 + level() * 6 }, r(4, DAILY.coop))
  ];
}
function missionVisible(m) {
  if (W.done[m.id]) return false;
  if (m.after && !W.after) return false;
  if (!m.after && m.ch >= 7 && m.ch <= 9 && W.after) return false;
  if (m.lvl && level() < m.lvl) return false;
  if (m.pre && !W.done[m.pre]) return false;
  if (m.pres && !m.pres.every(p => W.done[p])) return false;
  if (m.cond && !m.cond()) return false;
  if (m.month !== undefined && gameClock().m !== m.month) return false;
  return true;
}
function activeMissions() { const c = gameClock(); return MISSIONS.filter(missionVisible).concat(dailyFor(c.dayN).filter(m => !W.done[m.id])); }
function missionMine(m) { return m.who === 'any' || m.who === 'coop' || m.who === ME; }
// dispara um evento de jogo
function ev(on, data = {}) {
  if (!W) return;
  try { statHook(on, data); tutEv(on); loveHook(on, data); } catch (e) { }
  const h = gameClock().hour;
  for (const m of activeMissions()) {
    if (m.on !== on || !missionMine(m)) continue;
    if (m.it) { const its = Array.isArray(m.it) ? m.it : [m.it]; if (m.it === '*gift') { if (!(IT[data.it] && (IT[data.it].gift || IT[data.it].food || IT[data.it].flower))) continue; } else if (!its.includes(data.it)) continue; }
    if (m.to && data.to !== m.to) continue;
    if (m.hours && !(h >= m.hours[0] && h < m.hours[1])) continue;
    if (m.hard && !data.hard) continue;
    if (m.near && !partnerNear(m.near === 1 ? 7 : m.near)) { if (m.who === 'coop') toast('"' + m.t + '" precisa de ' + CH[CH[ME].other].name + ' online e perto de você.'); continue; }
    let key = m.id;
    if (m.uniq) { const seenKey = 'u_' + m.id + '_' + (data.it ?? data.k ?? ''); if (W.flags[seenKey]) continue; patch({ flags: { [seenKey]: 1 } }); }
    const n = (W.prog[key] || 0) + 1;
    if (n >= (m.n || 1)) completeMission(m); else { patch({ prog: { [key]: n } }); toast(m.t + ': ' + n + '/' + m.n); }
  }
}
function completeMission(m) {
  patch({ done: { [m.id]: now() }, doneBy: { [m.id]: ME }, prog: { [m.id]: m.n || 1 } }); try { endSeenMark(m.id); } catch (e) { }
  sfx('win'); celebrate();
  toast('Missão concluída: ' + m.t + (m.$ ? ' · +R$ ' + m.$ : '') + ' · +' + m.xp + ' XP', 4000);
  if (m.$) earn(m.$); addXp(m.xp);
  if (m.fx) try { m.fx(); } catch (e) { console.warn(e); }
  if (m.who === 'coop') try { addLove(3); } catch (e) { }
  const after = () => { if (m.cut) playCutscene(m.cut); };
  if (m.end) setTimeout(() => say(m.end.map(([s, x, o]) => [s || ME, x, o]), after), 500); else after();
}

function openMissions() {
  tutEv('mis');
  const list = activeMissions();
  const tag = m => m.who === 'pietro' ? '<span class="tag p">Pietro</span>' : m.who === 'ana' ? '<span class="tag a">Ana Julia</span>' : m.who === 'coop' ? '<span class="tag c">Os dois juntos</span>' : '<span class="tag s">Qualquer um</span>';
  const groups = {};
  for (const m of list) (groups[m.ch] = groups[m.ch] || []).push(m);
  let h = storyHelpHtml() + (typeof arcListHtml === 'function' ? arcListHtml() : '') + `<p style="margin-top:0">Missões com <span class="tag c">Os dois juntos</span> só contam com os dois online e perto. As outras cada um faz quando quiser: o progresso é do casal.</p>`;
  for (const ch of Object.keys(groups).sort((a, b) => (a == 0 ? 99 : a) - (b == 0 ? 99 : b))) {
    h += `<h3 style="margin:12px 0 6px">${ch == 0 ? 'Missões do dia (renovam todo dia)' : ch >= 18 && ch < 28 ? '📖 Historinha: ' + CHAPTERS[ch] : ch >= 15 ? '⭐ Missões secundárias: ' + CHAPTERS[ch] : 'Capítulo ' + ch + ': ' + CHAPTERS[ch]}</h3>`;
    for (const m of groups[ch]) { const p = W.prog[m.id] || 0; h += `<div class="ms"><h4>${esc(m.t)}</h4><div>${tag(m)}${m.month !== undefined ? '<span class="tag d">' + MONTHS[m.month] + '</span>' : ''}</div><div style="margin-top:4px">${esc(m.d)}</div><small>Progresso ${p}/${m.n || 1} · Recompensa: ${m.xp} XP${m.$ ? ' e R$ ' + m.$ : ''}</small>${m.ch > 0 ? '<br>' + guideBtn(m) : ''}</div>`; }
  }
  const nextLocked = MISSIONS.filter(m => !W.done[m.id] && !m.after && m.lvl > level()).sort((a, b) => a.lvl - b.lvl)[0];
  if (nextLocked) h += `<p style="opacity:.8">Próximo capítulo libera no nível ${nextLocked.lvl}.</p>`;
  const doneN = MISSIONS.filter(m => W.done[m.id]).length; h += `<p style="opacity:.8">História: ${doneN} de ${MISSIONS.length} missões concluídas.</p>`;
  openModal('Missões', h);
}
