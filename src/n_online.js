// ===================== ONLINE: chat, emotes, chamados e abraços ao vivo =====================
const BUB = {};            // c -> { txt, emo, t }
let CHATLOG = [];          // { c, txt, t }
let chatUnread = 0, netBound = false, chatDocRef = null;
const EMOTES = [
  { k: 'amor', e: '❤️', n: 'Te amo' }, { k: 'beijo', e: '😘', n: 'Beijo' }, { k: 'risada', e: '😂', n: 'Risada' },
  { k: 'oi', e: '👋', n: 'Oi!' }, { k: 'festa', e: '🎉', n: 'Festa' }, { k: 'sono', e: '😴', n: 'Soninho' }, { k: 'fome', e: '🍣', n: 'Fome' }, { k: 'bravo', e: '😤', n: 'Ciúmes' }
];
function netEmit(topic, data) { if (!ROOM) return; try { const p = ROOM.emit(topic, data); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
function cleanTxt(s) { return String(s || '').replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, '').slice(0, 140); }

// chamado pelo c_state quando a sala ao vivo conecta
function netReady(room) {
  if (netBound) return; netBound = true;
  room.on('chat', msg => {
    if (msg.sameTab || msg.kind === 'agent') return; const d = msg.data || {};
    if (!CH[d.c] || d.c === ME) return;
    const txt = cleanTxt(d.txt); if (!txt) return;
    gotChat({ c: d.c, txt, t: typeof d.t === 'number' && Math.abs(d.t - now()) < 6e5 ? d.t : now() }, true);
  });
  room.on('fx', msg => {
    if (msg.sameTab || msg.kind === 'agent') return; const d = msg.data || {};
    if (!CH[d.c] || d.c === ME) return;
    const nick = CH[d.c].name;
    if (d.k === 'emo') { const E = EMOTES.find(x => x.k === d.v); if (E) { BUB[d.c] = { emo: E.e, t: now() }; if (!(PARTNER && PARTNER.m === curMap?.id)) toast(nick + ': ' + E.e + ' ' + E.n); sfx('tap'); } }
    else if (d.k === 'call') { toast(nick + ' está te chamando! (' + (MAPS[d.m]?.name || 'no sítio') + ')'); sfx('gift'); callArrow = { m: d.m, t: now() }; }
    else if (d.k === 'hug') { if (PARTNER && PARTNER.m === curMap.id) burst(PARTNER.rx, PARTNER.ry - 40, 'heart', 14); if (player) burst(player.x, player.y - 40, 'heart', 10); toast(nick + ' te deu um abraço apertado! ❤️'); sfx('gift'); }
    else if (d.k === 'kiss') { if (PARTNER && PARTNER.m === curMap.id) burst(PARTNER.rx, PARTNER.ry - 44, 'heart', 18); toast(nick + ' te deu um beijo! 😘'); sfx('gift'); }
    else if (d.k === 'gift') { toast(nick + ' te mandou um presente! Corre na caixa de correio.'); sfx('gift'); }
  });
}
// histórico de bilhetes, salvo no banco pra quem chegar depois
function netBindDb(db) {
  try {
    chatDocRef = db.doc('game/chat');
    let first = true;
    chatDocRef.onSnapshot(s => {
      const arr = (s.exists && Array.isArray(s.data().msgs)) ? s.data().msgs : [];
      const known = new Set(CHATLOG.map(m => m.c + m.t));
      const fresh = arr.filter(m => CH[m.c] && !known.has(m.c + m.t)).map(m => ({ c: m.c, txt: cleanTxt(m.txt), t: m.t }));
      if (fresh.length) { CHATLOG = CHATLOG.concat(fresh).sort((a, b) => a.t - b.t).slice(-60); if (!first) { for (const m of fresh) if (m.c !== ME && now() - m.t < 15000 && !BUB[m.c]) { } } else { const mine = ME ? lsGet('chatSeen_' + ME, 0) : 0; chatUnread = CHATLOG.filter(m => m.c !== ME && m.t > mine).length; } renderChatFeed(); }
      first = false;
    }, () => { });
  } catch (e) { }
}
function gotChat(m, live) {
  if (CHATLOG.some(x => x.c === m.c && x.t === m.t)) return;
  CHATLOG.push(m); CHATLOG = CHATLOG.slice(-60);
  BUB[m.c] = { txt: m.txt, t: now() };
  if (m.c !== ME) { chatUnread++; sfx('tap'); if (!(PARTNER && PARTNER.m === curMap?.id)) toast(CH[m.c].name + ': ' + m.txt); }
  renderChatFeed();
}
function sendChat(txt) {
  txt = cleanTxt(txt).trim(); if (!txt) return;
  const m = { c: ME, txt, t: now() };
  gotChat(m);
  netEmit('chat', { c: ME, txt, t: m.t });
  if (chatDocRef) { const keep = CHATLOG.slice(-40).map(x => ({ c: x.c, txt: x.txt, t: x.t })); chatDocRef.set({ msgs: keep }).catch(() => { }); }
  else lsSet('chatlog', CHATLOG.slice(-40));
}
function sendEmote(k) {
  const E = EMOTES.find(x => x.k === k); if (!E || !ME) return;
  BUB[ME] = { emo: E.e, t: now() }; netEmit('fx', { c: ME, k: 'emo', v: k }); sfx('tap');
}
function callPartner() {
  if (!partnerOnline()) { toast(CH[CH[ME].other].name + ' não está online agora.'); return; }
  netEmit('fx', { c: ME, k: 'call', m: curMap.id }); toast('Você chamou ' + CH[CH[ME].other].name + '!');
}
function goToPartner() {
  if (!partnerOnline()) return; const P = PARTNER;
  if (!MAPS[P.m]) { toast('Não consigo ir até lá agora.'); return; }
  fade(() => { const ch = curMap.id !== P.m; curMap = MAPS[P.m]; player.x = P.x + 24; player.y = P.y + 4; snapCam(); sendPresence(true); if (ch) { toast(curMap.name, 1400); placeDogs(); placeNPCs(); } });
}
let callArrow = null;

// ---------- desenho: balões no mundo ----------
function drawBubbles(g, t) {
  const who = [[ME, player && player.x, player && player.y]];
  if (PARTNER && PARTNER.m === curMap.id) who.push([PARTNER.c, PARTNER.rx, PARTNER.ry]);
  for (const [c, x, y] of who) {
    const b = BUB[c]; if (!b || x == null) continue;
    const age = (now() - b.t) / 1000, life = b.emo ? 3 : Math.min(9, 3.5 + b.txt.length * .06);
    if (age > life) { delete BUB[c]; continue; }
    const a = Math.min(1, (life - age) * 2), pop = Math.min(1, age * 6), top = y - charTop(HEIGHT[c]) - (c === ME ? 16 : 30) - (1 - pop) * 6;
    g.globalAlpha = a;
    if (b.emo) {
      g.fillStyle = '#fff'; rr(g, x - 15, top - 24, 30, 26, 8); g.fill(); g.beginPath(); g.moveTo(x - 4, top + 2); g.lineTo(x + 4, top + 2); g.lineTo(x, top + 7); g.fill();
      g.font = (16 + Math.sin(age * 10) * (age < .5 ? 3 : 0)) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.emo, x, top - 11); g.textBaseline = 'alphabetic';
    } else {
      g.font = '600 9px Inter, sans-serif'; const lines = wrapText(g, b.txt, 130); const w = Math.max(...lines.map(l => g.measureText(l).width)) + 14, h = lines.length * 11 + 8;
      g.fillStyle = 'rgba(255,255,255,.97)'; rr(g, x - w / 2, top - h, w, h, 7); g.fill(); g.strokeStyle = c === 'ana' ? '#ff8fbf' : '#6fb6ff'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.97)'; g.beginPath(); g.moveTo(x - 4, top - .5); g.lineTo(x + 4, top - .5); g.lineTo(x, top + 5); g.fill();
      g.fillStyle = '#1b2a3a'; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, x, top - h + 13 + i * 11));
    }
    g.globalAlpha = 1;
  }
}
function wrapText(g, s, maxW) { const words = s.split(' '), out = []; let cur = ''; for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out.slice(0, 4); }
// seta na borda da tela apontando pro parceiro (mesmo mapa, fora da tela)
function drawPartnerArrow(g) {
  if (!PARTNER || PARTNER.m !== curMap.id || !player) return;
  const S = ZOOM * DPR, sx = (PARTNER.rx - cam.x) * S + cv.width / 2, sy = (PARTNER.ry - 30 - cam.y) * S + cv.height / 2, m = 46 * DPR;
  if (sx > m && sx < cv.width - m && sy > m && sy < cv.height - m) return;
  const cx = cv.width / 2, cy = cv.height / 2, a = Math.atan2(sy - cy, sx - cx);
  const k = Math.min((cv.width / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (cv.height / 2 - m) / Math.abs(Math.sin(a) || 1e-6));
  const ax = cx + Math.cos(a) * k, ay = cy + Math.sin(a) * k, col = PARTNER.c === 'ana' ? '#ff5c8a' : '#3b82f6';
  g.save(); g.translate(ax, ay); g.scale(DPR, DPR);
  g.fillStyle = 'rgba(10,25,40,.8)'; circ(g, 0, 0, 17); g.fill(); g.strokeStyle = col; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#fff'; g.font = '700 9px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(CH[PARTNER.c].name.slice(0, 4), 0, 3);
  g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(24, 0); g.lineTo(15, -7); g.lineTo(15, 7); g.fill();
  g.restore();
}

// ---------- interface: barra de chat, emotes, feed ----------
function buildNetUi() {
  const st = document.createElement('style');
  st.textContent = `
#netBar{position:fixed;left:10px;bottom:10px;z-index:6;display:flex;gap:6px;align-items:center}
#netBar button{background:rgba(27,69,102,.95);position:relative}
#netBar .badge{position:absolute;top:-6px;right:-6px;background:#ff5c8a;color:#fff;border-radius:10px;font-size:11px;padding:1px 6px;font-weight:700}
#chatIn{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:8;display:none;gap:6px;background:rgba(10,25,40,.92);padding:8px;border-radius:14px;width:min(520px,calc(92 * var(--vw)));box-shadow:0 8px 30px rgba(0,0,0,.35)}
#chatIn input{flex:1;font:inherit;font-size:15px;border:0;border-radius:9px;padding:9px 11px;background:#fff;color:#1b2a3a}
#emoBox{position:fixed;left:10px;bottom:62px;z-index:8;display:none;flex-wrap:wrap;gap:6px;background:rgba(10,25,40,.92);padding:8px;border-radius:14px;width:min(300px,calc(90 * var(--vw)))}
#emoBox button{font-size:20px;padding:6px 8px;background:rgba(255,255,255,.12)}
#emoBox .wide{font-size:13px;flex:1 1 45%}
#feed{position:fixed;left:10px;bottom:62px;z-index:5;display:flex;flex-direction:column;gap:4px;max-width:min(380px,calc(70 * var(--vw)));pointer-events:none}
#feed div{background:rgba(10,25,40,.72);color:#fff;font-size:13px;padding:5px 9px;border-radius:9px;transition:opacity .6s;word-break:break-word}
#feed b{margin-right:4px}
#partner .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:middle}
#partner .on{background:#4ade80;box-shadow:0 0 8px #4ade80}#partner .off{background:#9ca3af}
#goP{margin-left:6px;font-size:12px;padding:2px 8px;border-radius:8px;background:#ff5c8a;border:0;color:#fff;cursor:pointer;pointer-events:auto}
.chatHist{max-height:calc(52 * var(--vh));overflow:auto;display:flex;flex-direction:column;gap:6px}
.chatHist div{padding:7px 10px;border-radius:10px;background:rgba(0,0,0,.05)}
.chatHist .me{align-self:flex-end;background:#dbeafe}.chatHist .ot{align-self:flex-start;background:#fde2ef}
`;
  document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'netBar';
  bar.innerHTML = '<button id="bChat" title="Conversar (T)">Conversar<span class="badge" id="chatBadge" hidden>0</span></button><button id="bEmo" title="Emotes (1 a 8)">Emotes</button>';
  document.body.appendChild(bar);
  const ci = document.createElement('div'); ci.id = 'chatIn';
  ci.innerHTML = '<input id="chatTxt" maxlength="140" placeholder="Escreva pro seu amor…" autocomplete="off"><button id="chatSend" class="pri">Enviar</button><button id="chatHistB" title="Ver conversa">Histórico</button>';
  document.body.appendChild(ci);
  const eb = document.createElement('div'); eb.id = 'emoBox';
  eb.innerHTML = EMOTES.map((E, i) => `<button data-emo="${E.k}" title="${E.n} (${i + 1})">${E.e}</button>`).join('') + '<button class="wide" id="eCall">Chamar</button><button class="wide" id="eGo">Ir até</button>';
  document.body.appendChild(eb);
  const fd = document.createElement('div'); fd.id = 'feed'; document.body.appendChild(fd);
  $('bChat').onclick = () => toggleChat(); $('bEmo').onclick = () => { const o = $('emoBox').style.display === 'flex'; $('emoBox').style.display = o ? 'none' : 'flex'; toggleChat(false); };
  $('chatSend').onclick = () => { sendChat($('chatTxt').value); $('chatTxt').value = ''; $('chatTxt').focus(); };
  $('chatTxt').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { sendChat($('chatTxt').value); $('chatTxt').value = ''; toggleChat(false); } if (e.key === 'Escape') toggleChat(false); });
  $('chatHistB').onclick = () => { toggleChat(false); openChatHistory(); };
  eb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.emo) sendEmote(b.dataset.emo); else if (b.id === 'eCall') callPartner(); else if (b.id === 'eGo') goToPartner(); $('emoBox').style.display = 'none'; });
  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (paused || csOn || miniOn || $('modal').style.display === 'flex' || dlgOpen()) return;
    if (e.key === 't' || e.key === 'T') { e.preventDefault(); toggleChat(true); }
    const n = +e.key; if (n >= 1 && n <= EMOTES.length) sendEmote(EMOTES[n - 1].k);
  });
  setInterval(renderChatFeed, 1000);
}
function toggleChat(on) {
  const el = $('chatIn'); if (on === undefined) on = el.style.display !== 'flex';
  el.style.display = on ? 'flex' : 'none';
  if (on) { $('emoBox').style.display = 'none'; chatUnread = 0; if (ME) lsSet('chatSeen_' + ME, now()); renderChatFeed(); setTimeout(() => $('chatTxt').focus(), 30); }
  else $('chatTxt').blur();
}
function renderChatFeed() {
  const fd = $('feed'); if (!fd) return;
  const b = $('chatBadge'); if (b) { b.hidden = !chatUnread; b.textContent = chatUnread > 9 ? '9+' : chatUnread; }
  const open = $('chatIn').style.display === 'flex', recent = CHATLOG.filter(m => open || now() - m.t < 12000).slice(open ? -8 : -4);
  fd.style.bottom = open ? '120px' : '62px'; fd.style.display = $('emoBox').style.display === 'flex' ? 'none' : 'flex';
  fd.replaceChildren(...recent.map(m => { const d = document.createElement('div'); const n = document.createElement('b'); n.textContent = CH[m.c].name + ':'; n.style.color = m.c === 'ana' ? '#ffb3d1' : '#a5d8ff'; d.append(n, document.createTextNode(m.txt)); if (!open) d.style.opacity = Math.min(1, (12000 - (now() - m.t)) / 2000); return d; }));
}
function openChatHistory() {
  openModal('Nossa conversa', '<div class="chatHist" id="chatHist"></div><p style="opacity:.7;font-size:13px">As mensagens ficam guardadas: quem chegar depois lê o bilhete.</p>');
  const h = $('chatHist');
  if (!CHATLOG.length) { const d = document.createElement('div'); d.textContent = 'Nenhuma mensagem ainda. Aperte T pra escrever.'; h.append(d); }
  for (const m of CHATLOG) { const d = document.createElement('div'); d.className = m.c === ME ? 'me' : 'ot'; const n = document.createElement('b'); n.textContent = CH[m.c].name + ': '; d.append(n, document.createTextNode(m.txt)); const tm = document.createElement('small'); tm.style.opacity = .55; tm.textContent = '  ' + new Date(m.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); d.append(tm); h.append(d); }
  h.scrollTop = h.scrollHeight;
  chatUnread = 0; if (ME) lsSet('chatSeen_' + ME, now()); renderChatFeed();
}
function partnerHudHtml() {
  const o = CH[ME].other, el = $('partner'); if (!el) return;
  el.replaceChildren();
  const dot = document.createElement('span'), txt = document.createElement('span');
  if (!DB) { dot.className = 'dot off'; txt.textContent = 'Modo sozinho (salvo neste navegador)'; el.append(dot, txt); return; }
  if (partnerOnline()) {
    dot.className = 'dot on'; const where = PARTNER.m === curMap?.id ? 'aqui com você' : ('em ' + (MAPS[PARTNER.m]?.name || 'outro lugar'));
    txt.textContent = CH[o].name + ' online · ' + where; el.append(dot, txt);
    if (PARTNER.m !== curMap?.id) { const b = document.createElement('button'); b.id = 'goP'; b.textContent = 'Ir até'; b.onclick = goToPartner; el.append(b); }
  } else { dot.className = 'dot off'; txt.textContent = CH[o].name + ' offline · tudo fica salvo pros dois'; el.append(dot, txt); }
}
buildNetUi();
{ const loc = lsGet('chatlog', null); if (Array.isArray(loc)) CHATLOG = loc.filter(m => CH[m.c]); }
