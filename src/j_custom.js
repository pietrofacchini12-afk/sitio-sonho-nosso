// ===================== GUARDA-ROUPA, SALÃO, PINTURA, VIAGENS, MENU =====================
let custDir = 0, custLook = null, custRAF = 0;
function owns(cat, id, cost) { return !cost || OWNED[ME]['' + cat + '_' + id] || LOOKS[ME][cat === 'shoe' ? 'shoe' : cat] === id; }
function openCustom(mode) {
  custLook = clone(LOOKS[ME]); custDir = 0;
  const orig = clone(LOOKS[ME]);
  const title = mode === 'salon' ? 'Salão Cachos & Cia' : mode === 'mirror' ? 'Espelho' : 'Guarda-roupa';
  const sw = (field, cols) => `<div class="row">${cols.map(c => `<button class="sw ${custLook[field] === c ? 'on' : ''}" data-f="${field}" data-v="${c}" style="background:${c || 'transparent'}" aria-label="cor ${c || 'nenhuma'}">${c ? '' : '×'}</button>`).join('')}<input type="color" data-cf="${field}" value="${custLook[field] && custLook[field].length === 7 ? custLook[field] : '#ffffff'}" style="width:44px;height:36px;padding:2px"></div>`;
  const opts = (field, arr, cat) => `<div class="row">${arr.map(o => { const ok = cat ? owns(cat, o.id, o.c) : true; return `<button data-f="${field}" data-v="${o.id}" class="${custLook[field] === o.id ? 'pri' : ''}" ${ok ? '' : 'disabled title="Compre na Boutique"'}>${esc(o.n)}${ok ? '' : ' (loja)'}</button>`; }).join('')}</div>`;
  let ctl = '';
  if (mode === 'salon') {
    ctl = `<p style="margin-top:0">Corte: R$ 30 · Pintura: R$ 40. Você vê tudo antes de pagar.</p>
    <h4>Corte</h4>${opts('hair', HAIR)}
    <h4>Cor do cabelo</h4>${sw('hairC', HAIRCOL)}${ME === 'pietro' ? `<h4>Barba</h4>${opts('beard', BEARDS)}` : ''}`;
  } else if (mode === 'mirror') {
    ctl = `<h4>Blush</h4><div class="row"><button data-f="blush" data-v="1" class="${custLook.blush ? 'pri' : ''}">Com blush</button><button data-f="blush" data-v="0" class="${custLook.blush ? '' : 'pri'}">Sem</button></div>
    <h4>Brincos</h4><div class="row"><button data-f="earr" data-v="1" class="${custLook.earr ? 'pri' : ''}">Com brincos</button><button data-f="earr" data-v="0" class="${custLook.earr ? '' : 'pri'}">Sem</button></div>
    <h4>Óculos</h4>${opts('gl', GLASSES)}${sw('glC', ['#2b1d16', '#111111', '#c99a2e', '#ff5c8a', '#3b82f6', '#e53935', '#ffffff'])}<h4>Tom de pele</h4>${sw('skin', SKINS)}`;
  } else {
    ctl = `<div class="tabs"><button data-tab="t" class="on">Parte de cima</button><button data-tab="b">Parte de baixo</button><button data-tab="s">Sapatos</button><button data-tab="h">Chapéus e acessórios</button><button data-tab="c">👗 Closet</button></div>
    <div data-pane="t"><h4>Peça</h4>${opts('top', TOPS, 'top')}<h4>Cor</h4>${sw('topC', CLOTHCOL)}<h4>Estampa</h4>${opts('pat', PATS)}<h4>Cor da estampa</h4>${sw('patC', CLOTHCOL)}</div>
    <div data-pane="b" hidden><h4>Peça</h4>${opts('bot', BOTS, 'bot')}<h4>Cor</h4>${sw('botC', CLOTHCOL)}</div>
    <div data-pane="s" hidden><h4>Sapato</h4>${opts('shoe', SHOES, 'shoe')}<h4>Cor</h4>${sw('shoeC', CLOTHCOL)}</div>
    <div data-pane="h" hidden><h4>Chapéu</h4>${opts('hat', HATS, 'hat')}<h4>Cor</h4>${sw('hatC', CLOTHCOL)}<h4>Óculos</h4>${opts('gl', GLASSES)}</div>
    <div data-pane="c" hidden><p style="margin-top:0">Guarde os looks que você mais gosta e troque com um toque.</p><div class="row" id="clList"></div><div class="row" style="margin-top:8px"><input id="clName" maxlength="20" placeholder="Nome do look (ex: Domingo)" style="flex:1;min-width:120px;font:inherit;font-size:15px;padding:8px;border-radius:9px;border:0;color:#1b2a3a;background:#fff"><button id="clSave" class="pri">💾 Guardar este look</button></div></div>
    <p style="opacity:.8">Roupas novas na Boutique Brilho. Cabelo no Salão. Maquiagem no espelho do banheiro.</p>`;
  }
  const b = openModal(title, `<div id="cust"><div><canvas id="custPrev" width="260" height="346"></canvas><div class="row" style="justify-content:center;margin-top:6px"><button id="cRot">Girar</button></div></div><div>${ctl}<div class="row" style="margin-top:14px"><button class="pri" id="cOk">${mode === 'salon' ? 'Confirmar e pagar' : 'Vestir'}</button><button id="cNo">Cancelar</button></div><p id="cPrice"></p></div></div>`);
  const cost = () => { if (mode !== 'salon') return 0; let c = 0; if (custLook.hair !== orig.hair || Math.abs(custLook.len - orig.len) > .01) c += 30; if (custLook.hairC !== orig.hairC || custLook.hairC2 !== orig.hairC2) c += 40; return c; };
  const upd = () => { if (mode === 'salon') $('cPrice').textContent = 'Total: R$ ' + cost(); };
  b.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.f) { let v = t.dataset.v; if (t.dataset.f === 'blush' || t.dataset.f === 'earr') v = +v; custLook[t.dataset.f] = v; t.parentElement.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === t && x.classList.contains('sw')); if (!x.classList.contains('sw')) x.classList.toggle('pri', x === t); }); upd(); }
    if (t.dataset.tab) { b.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === t)); b.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== t.dataset.tab); }
  });
  b.querySelectorAll('input[type=color]').forEach(i => i.oninput = () => { custLook[i.dataset.cf] = i.value; upd(); });
  b.querySelectorAll('input[type=range]').forEach(i => i.oninput = () => { custLook[i.dataset.r] = +i.value; upd(); });
  $('cRot').onclick = () => custDir = (custDir + 1) % 4;
  $('cNo').onclick = closeModal;
  $('cOk').onclick = () => {
    const c = cost(); if (c && !spend(c)) return;
    LOOKS[ME] = clone(custLook); saveLook(); sfx('gift'); burst(player.x, player.y - 40, 'spark', 12);
    if (c) { addXp(8); toast('Visual novo! ' + (ME === 'ana' ? 'O Pietro vai babar.' : 'A Ana Julia vai amar.')); } else toast('Prontinho!');
    closeModal();
  };
  upd();
  if ($('clList')) closetUI();
  const pc = $('custPrev'), g = pc.getContext('2d');
  const loop = () => { if ($('modal').style.display !== 'flex' || !document.body.contains(pc)) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 260, 346); g.setTransform(4.2, 0, 0, 4.2, 130, 300); drawChar(g, 0, 0, custLook, [0, 2, 3, 1][custDir], gtime, false, HEIGHT[ME]); custRAF = requestAnimationFrame(loop); };
  cancelAnimationFrame(custRAF); loop();
}
function openSalon() { openCustom('salon'); }
// ---------- closet: looks guardados (a troca é de peça pra peça, nunca fica sem roupa) ----------
const OUTFIT_F = ['top', 'topC', 'pat', 'patC', 'bot', 'botC', 'shoe', 'shoeC', 'hat', 'hatC', 'gl', 'glC'];
function closetGet() { return lsGet('closet_' + ME, []); }
function closetUI() {
  const L = closetGet(), box = $('clList');
  box.innerHTML = L.length ? L.map((o, i) => `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;background:rgba(255,255,255,.08);border-radius:12px;padding:6px"><canvas data-ol="${i}" width="70" height="92" style="width:70px;height:92px"></canvas><button data-wear="${i}" class="pri" style="min-height:32px;padding:3px 10px;font-size:13px">${esc(o.n)}</button><button data-rm="${i}" style="min-height:26px;padding:1px 8px;font-size:12px">✕ tirar</button></div>`).join('') : '<p style="opacity:.75;margin:0">Nenhum look guardado ainda. Monte um look nas outras abas e guarde aqui.</p>';
  box.querySelectorAll('canvas[data-ol]').forEach(c => { const o = L[+c.dataset.ol], g = c.getContext('2d'); g.setTransform(1.15, 0, 0, 1.15, 35, 84); drawChar(g, 0, 0, Object.assign({}, custLook, o.look), 0, 0, false, HEIGHT[ME]); });
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.wear) { const o = closetGet()[+b.dataset.wear]; if (o) { for (const f of OUTFIT_F) if (o.look[f] !== undefined) custLook[f] = o.look[f]; toast('Look "' + o.n + '" no espelho. Toque em Pronto pra vestir.'); } }
    if (b.dataset.rm) { const L2 = closetGet(); L2.splice(+b.dataset.rm, 1); lsSet('closet_' + ME, L2); closetUI(); }
  };
  $('clSave').onclick = () => {
    const L2 = closetGet(); if (L2.length >= 8) { toast('O closet tem espaço pra 8 looks. Tire um pra guardar outro.'); return; }
    const look = {}; for (const f of OUTFIT_F) look[f] = custLook[f];
    L2.push({ n: ($('clName').value || '').trim().slice(0, 20) || 'Look ' + (L2.length + 1), look }); lsSet('closet_' + ME, L2); $('clName').value = ''; closetUI(); toast('Look guardado no closet!');
  };
  $('clName').addEventListener('keydown', e => e.stopPropagation());
}

// ---------- pintura ----------
let paintState = null;
function openPaint() {
  paintState = { col: 4, size: 1, data: new Uint8Array(PW * PH), tool: 'pen', undo: [] };
  paintState.data.fill(0);
  const b = openModal('Ateliê: pintar uma tela', `<div id="paint"><canvas id="pc" width="${PW}" height="${PH}"></canvas><div style="flex:1;min-width:200px"><div class="row" id="ppal">${PALETTE.map((c, i) => `<button class="sw ${i === 4 ? 'on' : ''}" data-c="${i}" style="background:${c}" aria-label="cor"></button>`).join('')}</div>
  <div class="row" style="margin-top:8px"><button data-sz="1" class="pri">Pincel fino</button><button data-sz="2">Médio</button><button data-sz="4">Grosso</button><button data-tool="fill">Balde</button><button id="pundo">Desfazer</button><button id="pclr">Limpar</button></div>
  <p>Título do quadro:</p><input id="ptitle" maxlength="40" style="width:100%" placeholder="Pôr do sol no sítio"><div class="row" style="margin-top:10px"><button class="pri" id="psave">Pendurar na parede</button></div><p style="opacity:.8">Os quadros mais novos vão pras paredes da casa e podem ser expostos na Galeria da vila.</p></div></div>`);
  const pc = $('pc'), g = pc.getContext('2d');
  const redraw = () => { for (let i = 0; i < PW * PH; i++) { g.fillStyle = PALETTE[paintState.data[i]]; g.fillRect(i % PW, Math.floor(i / PW), 1, 1); } };
  const at = e => { const r = lrect(pc), [ex, ey] = evXY(e.clientX, e.clientY); return [Math.floor((ex - r.left) / r.width * PW), Math.floor((ey - r.top) / r.height * PH)]; };
  const dot = (x, y) => { const s = paintState.size; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const X = x + i - (s >> 1), Y = y + j - (s >> 1); if (X >= 0 && Y >= 0 && X < PW && Y < PH) paintState.data[Y * PW + X] = paintState.col; } };
  const fill = (x, y) => { const D = paintState.data, from = D[y * PW + x], to = paintState.col; if (from === to) return; const st = [[x, y]]; while (st.length) { const [a, c] = st.pop(); if (a < 0 || c < 0 || a >= PW || c >= PH || D[c * PW + a] !== from) continue; D[c * PW + a] = to; st.push([a + 1, c], [a - 1, c], [a, c + 1], [a, c - 1]); } };
  let down = false, last = null;
  pc.addEventListener('pointerdown', e => { e.preventDefault(); pc.setPointerCapture(e.pointerId); paintState.undo.push(paintState.data.slice()); if (paintState.undo.length > 20) paintState.undo.shift(); const [x, y] = at(e); if (paintState.tool === 'fill') { fill(x, y); redraw(); return; } down = true; last = [x, y]; dot(x, y); redraw(); });
  pc.addEventListener('pointermove', e => { if (!down) return; const [x, y] = at(e); const n = Math.max(Math.abs(x - last[0]), Math.abs(y - last[1])) || 1; for (let k = 0; k <= n; k++) dot(Math.round(lerp(last[0], x, k / n)), Math.round(lerp(last[1], y, k / n))); last = [x, y]; redraw(); });
  pc.addEventListener('pointerup', () => down = false);
  b.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { paintState.col = +x.dataset.c; b.querySelectorAll('[data-c]').forEach(y => y.classList.toggle('on', y === x)); });
  b.querySelectorAll('[data-sz],[data-tool]').forEach(x => x.onclick = () => { if (x.dataset.sz) { paintState.size = +x.dataset.sz; paintState.tool = 'pen'; } else paintState.tool = 'fill'; b.querySelectorAll('[data-sz],[data-tool]').forEach(y => y.classList.toggle('pri', y === x)); });
  $('pundo').onclick = () => { const u = paintState.undo.pop(); if (u) { paintState.data = u; redraw(); } };
  $('pclr').onclick = () => { paintState.undo.push(paintState.data.slice()); paintState.data.fill(0); redraw(); };
  $('psave').onclick = async () => {
    const data = Array.from(paintState.data, v => v.toString(16)).join('');
    if (!/[1-9a-f]/.test(data)) { toast('A tela tá em branco!'); return; }
    const p = { id: 'q' + now().toString(36), by: ME, title: ($('ptitle').value.trim() || 'Sem título').slice(0, 40), data, t: now(), expo: 0 };
    await savePainting(p); addXp(12); sfx('gift'); toast('Quadro pendurado na sala!'); ev('paint', {}); closeModal();
  };
  redraw();
}

// ---------- viagens ----------
function drawCity(g, C, w, h, t) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, C.sky[0]); gr.addColorStop(1, C.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const S = w / 640;
  g.save(); g.scale(S, S);
  if (C.snow) for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; circ(g, hash(i, 1) * 640, (hash(i, 2) * 360 + t * 30 * (1 + hash(i, 3))) % 360, 2); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.5)'; circ(g, 520, 70, 34); g.fill();
  const sil = shade(C.sky[1], -.45);
  if (C.id === 'rio') { g.fillStyle = shade(C.land, -.2); g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(120, 80, 220, 270); g.quadraticCurveTo(300, 180, 360, 260); g.quadraticCurveTo(470, 60, 640, 280); g.lineTo(640, 360); g.lineTo(0, 360); g.fill(); g.fillStyle = '#3a9ad9'; g.fillRect(0, 300, 640, 60); g.fillStyle = '#f1d9a0'; g.fillRect(0, 290, 640, 14); for (let i = 0; i < 4; i++) { g.strokeStyle = '#2f855a'; g.lineWidth = 4; g.beginPath(); g.moveTo(60 + i * 160, 290); g.lineTo(70 + i * 160, 220); g.stroke(); g.fillStyle = '#2f855a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(70 + i * 160 + Math.cos(k * 1.25) * 14, 220 + Math.sin(k * 1.25) * 5, 18, 5, k * 1.25, 0, 7); g.fill(); } } }
  else if (C.id === 'paris') { g.fillStyle = sil; for (let i = 0; i < 10; i++) g.fillRect(i * 66, 250 - hash(i, 4) * 40, 60, 120); g.strokeStyle = '#4a4a55'; g.lineWidth = 5; g.beginPath(); g.moveTo(260, 330); g.lineTo(320, 60); g.lineTo(380, 330); g.moveTo(275, 260); g.lineTo(365, 260); g.moveTo(292, 180); g.lineTo(348, 180); g.stroke(); g.lineWidth = 2; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(270 + k * 4, 330 - k * 22); g.lineTo(370 - k * 4, 330 - k * 22 - 11); g.stroke(); } if (Math.sin(t * 4) > 0) for (let i = 0; i < 12; i++) { g.fillStyle = '#ffe9a8'; circ(g, 320 + hash(i, 6) * 40 - 20, 80 + hash(i, 7) * 240, 1.6); g.fill(); } }
  else if (C.id === 'toquio') { g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(380, 260); g.lineTo(500, 110); g.lineTo(620, 260); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(470, 146); g.lineTo(500, 110); g.lineTo(530, 146); g.fill(); g.fillStyle = sil; for (let i = 0; i < 9; i++) g.fillRect(i * 48, 200 - hash(i, 8) * 90, 40, 160); for (let i = 0; i < 40; i++) { g.fillStyle = pick(['#ff6b9a', '#4dd2ff', '#ffcc33']); g.fillRect(hash(i, 1) * 430, 140 + hash(i, 2) * 180, 6, 3); } g.fillStyle = '#d32f2f'; g.fillRect(470, 230, 10, 100); g.fillRect(560, 230, 10, 100); g.fillRect(455, 222, 130, 10); g.fillRect(462, 244, 116, 7); for (let i = 0; i < 20; i++) { g.fillStyle = '#ffb7d0'; circ(g, (hash(i, 3) * 640 + t * 20) % 640, (hash(i, 4) * 360 + t * 25) % 360, 2.5); g.fill(); } }
  else if (C.id === 'monaco') { g.fillStyle = '#d9d4c7'; for (let i = 0; i < 8; i++) { g.fillRect(i * 80, 160 + hash(i, 1) * 50, 70, 200); g.fillStyle = shade('#d9d4c7', -.1 * (i % 2)); } g.fillStyle = '#1d6fb8'; g.fillRect(0, 290, 640, 70); for (let i = 0; i < 4; i++) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(60 + i * 150, 300); g.lineTo(140 + i * 150, 300); g.lineTo(125 + i * 150, 315); g.lineTo(75 + i * 150, 315); g.fill(); g.fillRect(95 + i * 150, 270, 2, 30); } g.fillStyle = '#555'; g.fillRect(0, 270, 640, 18); for (let i = 0; i < 3; i++) { const x = (t * 300 + i * 220) % 800 - 80; g.fillStyle = ['#e10600', '#00a19c', '#ff8000'][i]; rr(g, x, 268, 46, 10, 4); g.fill(); g.fillStyle = '#111'; circ(g, x + 8, 280, 5); g.fill(); circ(g, x + 38, 280, 5); g.fill(); } }
  else if (C.id === 'gramado') { g.fillStyle = '#fff'; g.fillRect(0, 280, 640, 80); for (let i = 0; i < 6; i++) { const x = 30 + i * 105; g.fillStyle = ['#7a4a2a', '#8b5a3a', '#6d4428'][i % 3]; g.fillRect(x, 200, 80, 90); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 8, 206); g.lineTo(x + 40, 160); g.lineTo(x + 88, 206); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(x + 14, 226, 18, 18); g.fillRect(x + 48, 226, 18, 18); } for (let i = 0; i < 40; i++) { g.fillStyle = ['#ff4d4d', '#ffd84d', '#4dd2ff', '#7bd65a'][(i + Math.floor(t * 3)) % 4]; circ(g, i * 16, 150 + Math.sin(i * .5) * 10, 3); g.fill(); } drawXmasTree(g, 560, 290, t, 2); }
  else if (C.id === 'barretos') { g.fillStyle = '#c28a4a'; g.fillRect(0, 280, 640, 80); g.fillStyle = '#2b1d16'; g.fillRect(140, 150, 360, 130); g.fillStyle = '#111'; g.fillRect(120, 140, 400, 16); for (let i = 0; i < 6; i++) { const a = t * 2 + i; g.fillStyle = `hsla(${(i * 60 + t * 80) % 360},90%,60%,.35)`; g.beginPath(); g.moveTo(180 + i * 56, 150); g.lineTo(150 + i * 56 + Math.sin(a) * 120, 0); g.lineTo(210 + i * 56 + Math.sin(a) * 120, 0); g.fill(); } for (let i = 0; i < 30; i++) { g.fillStyle = '#111'; circ(g, 20 + i * 21, 300 + (i % 2) * 8 + Math.abs(Math.sin(t * 6 + i)) * -6, 9); g.fill(); } miniText(g, '♪ ♫ ♪', 320, 220, 30, '#ffcc33'); }
  else if (C.id === 'lisboa') { for (let i = 0; i < 9; i++) { g.fillStyle = ['#ffd1a3', '#8ec5ff', '#ff9ecf', '#fff3c4', '#e8b98a'][i % 5]; g.fillRect(i * 72, 170 + (i % 3) * 20, 66, 190); g.fillStyle = '#c8553d'; g.fillRect(i * 72 - 2, 162 + (i % 3) * 20, 70, 10); for (let k = 0; k < 3; k++) { g.fillStyle = '#5d3c24'; g.fillRect(i * 72 + 10 + k * 18, 200 + (i % 3) * 20, 10, 16); } } const x = (t * 60) % 760 - 100; g.fillStyle = '#ffcc33'; rr(g, x, 280, 110, 46, 8); g.fill(); g.fillStyle = '#bfe6ff'; for (let k = 0; k < 4; k++) g.fillRect(x + 10 + k * 24, 288, 18, 14); g.fillStyle = '#111'; circ(g, x + 22, 328, 7); g.fill(); circ(g, x + 88, 328, 7); g.fill(); }
  else { g.fillStyle = sil; for (let i = 0; i < 12; i++) { const hh = 80 + hash(i, 9) * 200; g.fillRect(i * 54, 330 - hh, 48, hh); for (let k = 0; k < hh / 16; k++) for (let j = 0; j < 3; j++) { g.fillStyle = hash(i * 7 + k, j) < .5 ? '#ffe9a8' : shade(sil, .1); g.fillRect(i * 54 + 6 + j * 14, 340 - hh + k * 16, 8, 8); } g.fillStyle = sil; } g.fillStyle = '#e8f1ff'; ell(g, 320, 330, 120, 18); g.fill(); }
  g.restore();
}
function openTravel() {
  const L = level();
  let h = `<p style="margin-top:0">O trem dos sonhos leva vocês pra qualquer lugar. Saldo do casal: <b style="color:var(--acc)">R$ ${money()}</b>.</p>
  <h3 style="margin:8px 0 6px">✈ Pelo mundo <small style="opacity:.75;font-weight:400">(lugares pra andar, com missões, comida típica e lembrança escondida)</small></h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">`;
  DEST.forEach((D, i) => { const lock = D.lvl > L && !W.after; const done = [1, 2, 3, 4].filter(j => W.done['tr_' + D.id + '_' + j]).length; h += `<div class="it"><canvas data-dest="${i}" width="320" height="180" style="width:100%;height:auto;border-radius:10px"></canvas><b>${esc(D.n)}</b><small>${esc(D.pais)}<br>${lock ? '🔒 Libera no nível ' + D.lvl : 'Passagem R$ ' + D.cost + (W.trips[D.id] ? ' · ' + done + '/4 missões' + (stampOk(D) ? ' · carimbado ✓' : '') : ' · novo!')}</small>${lock ? '' : `<button class="pri" data-gd="${i}">Viajar</button>`}</div>`; });
  h += `</div><h3 style="margin:14px 0 6px">🚆 Passeios rápidos <small style="opacity:.75;font-weight:400">(um dia de passeio, sem sair do menu)</small></h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">`;
  CITIES.forEach((C, i) => { if (C.id === 'toquio' || C.id === 'monaco') return; const lock = C.lvl > L && !W.after; h += `<div class="it"><canvas data-city="${i}" width="320" height="180" style="width:100%;height:auto;border-radius:10px"></canvas><b>${esc(C.n)}</b><small>${lock ? '🔒 Libera no nível ' + C.lvl : 'Passagem R$ ' + C.cost + (W.trips[C.id] ? ' · visitada ' + W.trips[C.id] + 'x' : '')}</small>${lock ? '' : `<button data-go="${i}">Passear</button>`}</div>`; });
  h += '</div><div class="row" style="margin-top:10px"><button id="tvPass">🛂 Ver passaporte</button></div>';
  const b = openModal('Estação de viagens', h);
  b.querySelectorAll('canvas[data-city]').forEach(c => drawCity(c.getContext('2d'), CITIES[+c.dataset.city], 320, 180, gtime));
  b.querySelectorAll('canvas[data-dest]').forEach(c => { try { drawDestCard(c.getContext('2d'), DEST[+c.dataset.dest], 320, 180, gtime); } catch (e) { } });
  b.querySelectorAll('[data-go]').forEach(x => x.onclick = () => { const C = CITIES[+x.dataset.go]; if (!spend(C.cost)) return; sfx('coin'); patch({ trips: { [C.id]: (W.trips[C.id] || 0) + 1 } }); addXp(25); ev('trip', { it: C.id }); visitCity(C); });
  b.querySelectorAll('[data-gd]').forEach(x => x.onclick = () => { const D = DEST[+x.dataset.gd]; if (!spend(D.cost)) return; sfx('coin'); travelAbroad(D); });
  $('tvPass').onclick = () => openPassport();
}
function visitCity(C) {
  const b = openModal(C.n, `<div class="travel"><canvas id="cityCv"></canvas></div><p>${pick(['Que lugar incrível!', 'O sonho levou vocês até aqui num piscar de olhos.', 'Até o ar aqui tem outro cheiro.'])} O que vamos fazer?</p><div class="grid">${C.acts.map((a, i) => `<div class="it"><b>${esc(a[0])}</b><small>R$ ${a[1]} · +${a[2]} XP ${a[3] ? '<span class="tag c">a dois</span>' : ''}</small><button data-a="${i}">${W.flags['trip_' + C.id + '_' + i + '_' + gameClock().dayN] ? 'Já fizeram hoje' : 'Fazer'}</button></div>`).join('')}</div><div class="row" style="margin-top:10px"><button class="pri" id="souv">Comprar lembrança: ${esc(C.souv)} (R$ 60)</button><button id="back">Voltar pro sítio</button></div>`);
  const cc = $('cityCv'); const fit = () => { const r = lrect(cc); cc.width = r.width * DPR; cc.height = r.height * DPR; };
  fit(); const g = cc.getContext('2d'); const loop = () => { if (!document.body.contains(cc)) return; g.setTransform(1, 0, 0, 1, 0, 0); drawCity(g, C, cc.width, cc.height, gtime); const s = cc.width / 640; g.setTransform(s * 2.2, 0, 0, s * 2.2, cc.width * .4, cc.height * .93); drawChar(g, 0, 0, LOOKS[ME], 0, gtime, false, HEIGHT[ME]); if (partnerOnline()) drawChar(g, 30, 0, LOOKS[CH[ME].other], 0, gtime + 1, false, HEIGHT[CH[ME].other]); requestAnimationFrame(loop); }; loop();
  b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
    const a = C.acts[+x.dataset.a], fk = 'trip_' + C.id + '_' + x.dataset.a + '_' + gameClock().dayN;
    if (W.flags[fk]) { toast('Já fizeram isso hoje. Amanhã tem mais!'); return; }
    if (a[3] && !partnerOnline()) { toast('Esse é a dois: chama ' + CH[CH[ME].other].name + '!'); return; }
    if (!spend(a[1])) return; patch({ flags: { [fk]: 1 } }); addXp(a[2]); sfx('win'); x.textContent = 'Feito!';
    toast(pick(['Momento perfeito.', 'Foto pro álbum!', 'Que dia!', 'Vão lembrar disso pra sempre.']));
  });
  $('souv').onclick = () => { if (W.souv[C.souv]) { toast('Vocês já têm essa lembrança.'); return; } if (!spend(60)) return; patch({ souv: { [C.souv]: 1 } }); addXp(10); toast('Lembrança na estante! (compre a Estante de troféus na Casa & Decor pra exibir)'); };
  $('back').onclick = closeModal;
}

// ---------- menu ----------
function openMenu() {
  const b = openModal('Menu', `<p style="margin-top:0">Você está jogando como <b>${esc(CH[ME].name)}</b>.</p>
  <div class="row"><button id="mSwap">${curWorldObj() && curWorldObj().type === 'online' ? '🔒 Personagem fixo' : 'Trocar de personagem'}</button><button id="mProg">💞 Progresso do casal</button><button id="mWed">Rever o casamento</button><button id="mTour">🏠 Tour da casa</button><button id="mVila">🏘 Tour da vila</button><button id="mDecoT">🛋 Como decorar</button>${W.after ? '<button id="mEnd">Rever o despertar</button>' : ''}<button id="mCred">Créditos</button></div><div class="row" style="margin-top:6px"><button id="mUs" class="pri">💞 Nós dois</button><button id="mDeco">🛋 Decorar casa</button><button id="mJour">📖 Diário do Sonho</button><button id="mFr">♥ Amizades</button><button id="mAch">🏆 Conquistas</button><button id="mStreak">🎁 Presente diário</button><button id="mPass">🛂 Passaporte</button><button id="mCol">📚 Coleção</button><button id="mTut">Tutorial</button><button id="mHowOn">Como jogar juntos</button></div>
  <div class="row" style="margin-top:6px;align-items:center"><button id="mMus">${MUS.on ? '🎵 Música: ligada' : '🔇 Música: desligada'}</button><label style="display:flex;align-items:center;gap:6px">Volume <input id="mVol" type="range" min="0" max="100" value="${Math.round(MUS.vol * 100)}" style="width:120px"></label><button id="mFull">⛶ Tela cheia</button><button id="mSave">💾 Levar progresso</button><button id="mOnline" class="pri">🌐 Online juntos</button><button id="mWorlds">🌍 Mundos</button></div>
  <h3>Como jogar</h3>
  <p>Setas ou WASD andam (Shift corre). Espaço ou E usa. M abre missões, I a mochila. No celular: joystick e botão Usar (tocar na tela não faz andar). Dentro de casa, <b>🛋 Decorar</b> abre o modo de decorar: compre móveis, arraste, espelhe e guarde. Nas cenas, toque pra continuar ou use <b>⏭ Pular cena</b> no canto de cima.</p>
  <p>Pra ir longe: converse com os moradores todo dia e dê presentes (cada um tem 4 histórias de coração). Procure as páginas brilhantes do <b>Diário do Sonho</b> pelo mapa, entregue os pedidos do <b>Quadro de pedidos</b> da praça, pegue o <b>presente diário</b> e resgate as <b>conquistas</b>. À noite, o farol do lago traz peixes raros.</p>
  <p>O tempo do sonho passa sozinho, mesmo com o jogo fechado: 24 minutos reais são 1 dia, e cada mês dura 7 dias. Plantas, fogão e bichos contam em tempo real.</p>
  <h3>Jogar a dois</h3>
  <p>${DB ? 'O progresso fica salvo na nuvem e é o mesmo pros dois. Quando os dois abrem o jogo ao mesmo tempo, um vê o outro andando pelo sítio. Missões marcadas "Os dois juntos" pedem os dois online e perto.' : 'Este navegador está em modo sozinho, salvando só aqui. Abra pelo link do Claude, com a conta logada, pra salvar na nuvem e jogar a dois.'}</p>
  <p style="opacity:.8">Dados de hoje: nível ${level()}, ${Object.keys(W.done).length} missões feitas, ${PAINTINGS.length} quadros, ${Object.keys(W.dogs).length} cachorros.</p>`);
  $('mSwap').onclick = () => { const ow = curWorldObj(); if (ow && ow.type === 'online') { toast('🔒 No mundo online cada um joga com o seu personagem: você é ' + CH[ME].name + ' aqui. Pra jogar com o outro, crie ou abra um mundo só neste aparelho.', 5500); return; } closeModal(); try { LS && LS.removeItem('ssn_me'); } catch (e) { } showStart(true); };
  $('mWed').onclick = () => { closeModal(); playCutscene('wedding'); };
  if ($('mEnd')) $('mEnd').onclick = () => { closeModal(); playCutscene('ending', true); };
  $('mCred').onclick = () => { closeModal(); playCutscene('credits'); };
  $('mTut').onclick = () => { closeModal(); startTutorial(true); };
  $('mMus').onclick = () => { musStart(); musSet(!MUS.on); $('mMus').textContent = MUS.on ? '🎵 Música: ligada' : '🔇 Música: desligada'; };
  $('mVol').oninput = e => { musStart(); musSet(MUS.on, e.target.value / 100); };
  $('mFull').onclick = () => goFullscreen(); $('mSave').onclick = () => openSaveMove(); $('mOnline').onclick = () => openOnlineMenu(); if ($('mWorlds')) $('mWorlds').onclick = () => goWorlds();
  $('mUs').onclick = () => openUs(); $('mProg').onclick = () => { closeModal(); openProgress(); }; $('mVila').onclick = () => { closeModal(); playCutscene('vilaTour', true); }; $('mTour').onclick = () => { closeModal(); playCutscene('casaTour', true); }; $('mDecoT').onclick = () => { closeModal(); playCutscene('decoTour', true); }; $('mDeco').onclick = () => { if (curMap && curMap.id === 'house') { closeModal(); openDeco(); } else toast('Entre em casa pra decorar. O botão 🛋 Decorar aparece lá dentro.'); }; $('mJour').onclick = () => openJournal(); $('mFr').onclick = () => openFriends(); $('mAch').onclick = () => openAchievements(); $('mStreak').onclick = () => openStreak(); $('mPass').onclick = () => openPassport(); $('mCol').onclick = () => openAlbum();
  $('mHowOn').onclick = () => openModal('Como jogar juntos', `<p><b>1.</b> Quem tem o jogo clica em <b>Compartilhar</b> (canto da página) e convida o outro com permissão de <b>Editor</b>.</p><p><b>2.</b> Cada um abre o link no seu aparelho e escolhe o seu personagem.</p><p><b>3.</b> O ponto verde no canto mostra quando o outro está online. Aperte <b>T</b> (ou "Conversar") pra mandar mensagem, <b>1 a 8</b> pra emotes, e use <b>Chamar</b> / <b>Ir até</b> pra se encontrarem.</p><p>Plantas, dinheiro, missões, presentes e bilhetes ficam salvos pros dois, mesmo quando um está offline.</p>`);
}
