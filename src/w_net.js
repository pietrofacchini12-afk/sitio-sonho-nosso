// ===================== ONLINE PELO FIREBASE (link do GitHub / app da Tela de Início) =====================
// Cada casal tem um código secreto (sitio). Os dados ficam em sitios/<código>/… (Firestore) e salas/<código> (Realtime Database).
// config web do Firebase (é pública por natureza: quem protege os dados são as regras do banco + o código secreto do sítio)
const FB_CFG = { apiKey: 'AIzaSyCVRt3q5kl0Wwlsl-TxPKvmBtTcUFqyzEY', authDomain: 'sitio-sonho-nosso.firebaseapp.com', databaseURL: 'https://sitio-sonho-nosso-default-rtdb.firebaseio.com', projectId: 'sitio-sonho-nosso', storageBucket: 'sitio-sonho-nosso.firebasestorage.app', messagingSenderId: '668555762718', appId: '1:668555762718:web:3559d4bbd33f5e1949a20f' };
const FB_V = '10.14.1';
function sitioKey() {
  const m = (location.hash || '').match(/[#&]s=([a-z0-9-]{24,64})/i);
  if (m) {
    const key = m[1].toLowerCase(); const w = worldAdd({ id: 'o' + key.replace(/^sonho-/, ''), name: 'Sítio de vocês', type: 'online', key });
    CUR_WORLD = w.id; lsSet('curWorld', w.id); LINK_JOIN = true;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  }
  const w = curWorldObj(); return w && w.type === 'online' ? w.key : null;
}
function newSitioKey() { const a = new Uint8Array(18); crypto.getRandomValues(a); return 'sonho-' + [...a].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); }
function sitioLink(k) { return location.origin + location.pathname + '#s=' + k; }
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('falhou: ' + src)); document.head.appendChild(s); }); }
let FB = null;
async function fbInit() {
  if (!FB_CFG) return null; if (FB) return FB;
  if (!window.firebase) { const b = 'lib/'; /* Firebase 10.14.1 (compat) junto do jogo, sem depender de outro site */ await loadScript(b + 'firebase-app-compat.js'); await loadScript(b + 'firebase-firestore-compat.js'); await loadScript(b + 'firebase-database-compat.js'); }
  const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(FB_CFG);
  const fs = firebase.firestore(app); try { fs.settings({ ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true, merge: true }); } catch (e) { }
  FB = { fs, rt: FB_CFG.databaseURL ? firebase.database(app) : null };
  if (window.__rtEmu && FB.rt) FB.rt.useEmulator(window.__rtEmu[0], window.__rtEmu[1]); // só nos testes
  return FB;
}
// mesma "cara" do banco do Claude: doc/collection/onSnapshot/set/update
function fbDb(fs, key) {
  const base = 'sitios/' + key + '/';
  const wrap = r => ({ onSnapshot: (a, b) => r.onSnapshot(a, b), set: d => r.set(d), update: d => r.set(d, { merge: true }), get: () => r.get(), delete: () => r.delete() });
  return { doc: p => wrap(fs.doc(base + p)), collection: p => { const c = fs.collection(base + p); return { onSnapshot: (a, b) => c.onSnapshot(a, b), doc: id => wrap(c.doc(id)) }; } };
}
// sala ao vivo (posição e eventos) no Realtime Database
function fbRoom(rt, key) {
  const base = rt.ref('salas/' + key), me = Math.random().toString(36).slice(2, 10), H = {}; let peersCb = null, last = [];
  const presRef = base.child('pres/' + me);
  // relógio do servidor (celulares com hora diferente não somem um pro outro)
  let off = 0, mine = null, hidden = false; rt.ref('.info/serverTimeOffset').on('value', s => { off = s.val() || 0; });
  const srvNow = () => Date.now() + off, FRESH = 35000;
  const fresh = () => last.filter(p => p.sameTab || srvNow() - (p.presence.t || 0) < FRESH);
  const push = () => { if (mine && !hidden) presRef.set(Object.assign({}, mine, { t: srvNow() })).catch(() => { }); };
  // ao (re)conectar: arma de novo o "apagar quando eu cair" e manda a presença de novo
  rt.ref('.info/connected').on('value', s => { if (s.val() === true) { presRef.onDisconnect().remove(); push(); } });
  base.child('pres').on('value', s => { const v = s.val() || {}; last = Object.entries(v).map(([id, p]) => ({ id, presence: p || {}, sameTab: id === me, kind: 'user' })); if (peersCb) peersCb({ peers: fresh() }); });
  // app em segundo plano (celular bloqueado, trocou de app): sai do sonho; voltou: entra de novo
  document.addEventListener('visibilitychange', () => { hidden = document.visibilityState === 'hidden'; if (hidden) presRef.remove().catch(() => { }); else push(); });
  addEventListener('pagehide', () => { presRef.remove().catch(() => { }); });
  const t0 = Date.now();
  base.child('ev').on('child_added', s => { const v = s.val(); if (!v || v.from === me || (v.at || 0) < t0 - 8000) return; (H[v.topic] || []).forEach(f => { try { f({ data: v.data, sameTab: false, kind: 'user' }); } catch (e) { console.warn(e); } }); });
  // batimento: mesmo parado num menu ou cutscene, continua "online"; e quem parou de bater some
  setInterval(() => { push(); if (peersCb) peersCb({ peers: fresh() }); }, 10000);
  return {
    sid: me, presence: p => { if (!KICKED) { mine = p; push(); } },
    claim: c => { const t = srvNow(); base.child('own/' + c).set({ sid: me, t }).catch(() => { }); return t; },
    onOwner: (c, f) => base.child('own/' + c).on('value', s => f(s.val())),
    leave: () => { mine = null; presRef.remove().catch(() => { }); },
    emit: (topic, data) => { const r = base.child('ev').push({ topic, data: data || {}, from: me, at: Date.now() }); setTimeout(() => r.remove().catch(() => { }), 20000); return r; },
    on: (t, f) => { (H[t] = H[t] || []).push(f); }, onPeers: f => { peersCb = f; f({ peers: fresh() }); },
  };
}
// ---------- lista de mundos deste aparelho ----------
let LINK_JOIN = false, WORLD_STARTED = false;
function worldsList() {
  let L = lsGet('worlds', null);
  if (!Array.isArray(L)) { // primeira vez com mundos: o jogo salvo de antes vira o mundo "Nosso sítio"
    L = []; const old = LS && (LS.getItem('ssn_world') || LS.getItem('ssn_seenWedding_pietro') || LS.getItem('ssn_seenWedding_ana'));
    if (old) L.push({ id: 'main', name: 'Nosso sítio', type: 'local', t: Date.now(), last: Date.now() });
    const k = LS && LS.getItem('ssn_sitio'); const key = k ? JSON.parse(k) : null;
    if (key) L.push({ id: 'main_ol', name: 'Nosso sítio online', type: 'online', key, t: Date.now(), last: Date.now() + 1 });
    lsSet('worlds', L);
  }
  return L;
}
function worldsSave(L) { lsSet('worlds', L); }
function worldAdd(w) { const L = worldsList(); let e = L.find(x => x.id === w.id); if (!e) { e = Object.assign({ t: Date.now(), last: Date.now() }, w); L.push(e); worldsSave(L); } return e; }
function curWorldObj() { return CUR_WORLD ? worldsList().find(w => w.id === CUR_WORLD) || null : null; }
function worldTouch(id) { const L = worldsList(), w = L.find(x => x.id === id); if (w) { w.last = Date.now(); worldsSave(L); } }
function worldRename(id, name) { const L = worldsList(), w = L.find(x => x.id === id); if (w && name && w.name !== name) { w.name = name; worldsSave(L); } }
function worldDelete(id) {
  const L = worldsList().filter(w => w.id !== id); worldsSave(L);
  if (!LS) return; const pre = id === 'main' ? null : 'ssn_w' + id + '_';
  for (let i = LS.length - 1; i >= 0; i--) { const k = LS.key(i); if (!k) continue; if (pre ? k.startsWith(pre) : (k.startsWith('ssn_') && WORLD_KEYS.test(k.slice(4)))) LS.removeItem(k); }
}
// o mundo carregou: guarda o nome do mundo dentro dele (assim quem entra pelo link vê o mesmo nome)
function worldLoaded() {
  const w = curWorldObj(); if (!w || !W) return;
  if (W.wname && W.wname !== w.name && w.type === 'online') worldRename(w.id, W.wname);
  else if (!W.wname && w.name) patch({ wname: w.name });
}
// cria um mundo novo e vazio (começa do começo: casamento, tutorial, tudo)
function newLocalId() { const a = new Uint8Array(6); crypto.getRandomValues(a); return 'w' + [...a].map(b => (b % 36).toString(36)).join(''); }
function createWorld(name, online) {
  name = String(name || '').trim().slice(0, 28) || 'Mundo novo';
  if (online) { const key = newSitioKey(); return worldAdd({ id: 'o' + key.replace(/^sonho-/, ''), name, type: 'online', key }); }
  return worldAdd({ id: newLocalId(), name, type: 'local' });
}
// leva o mundo atual (deste aparelho) pro online, com todo o progresso
async function createSitioOnline() {
  const F = await fbInit(); if (!F) { toast('O online ainda não foi configurado.'); return null; }
  const key = newSitioKey(), db = fbDb(F.fs, key);
  toast('Levando o mundo pro online…', 4000);
  try {
    await db.doc('game/world').set(clone(W));
    for (const c of ['pietro', 'ana']) await db.doc('chars/' + c).set({ look: LOOKS[c] || {}, owned: OWNED[c] || {} });
    for (const p of PAINTINGS.slice(0, 40)) await db.collection('paintings').doc(p.id).set(p);
    for (const g of GIFTS.slice(0, 40)) await db.collection('gifts').doc(g.id).set(g);
    const L = worldsList(), w = L.find(x => x.id === CUR_WORLD) || worldAdd({ id: CUR_WORLD || 'main', name: 'Nosso sítio', type: 'local' });
    const e = L.find(x => x.id === w.id) || w; e.type = 'online'; e.key = key; worldsSave(L.includes(e) ? L : L.concat(e));
    return key;
  } catch (e) { console.warn(e); toast('Não deu pra levar agora. Confira a internet e tente de novo.'); return null; }
}
function joinSitio(txt) {
  const m = String(txt || '').match(/sonho-[a-z0-9]{18,40}/i); if (!m) { toast('Não achei o código do mundo nesse texto.'); return; }
  toast('Entrando no mundo de vocês…'); location.hash = 's=' + m[0].toLowerCase(); setTimeout(() => location.reload(), 500);
}
function goWorlds() { try { flush(); } catch (e) { } toast('Abrindo os mundos…'); setTimeout(() => { location.hash = ''; location.reload(); }, 400); }
function copyLink(link) { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('Link copiado!')).catch(() => { try { const i = document.createElement('input'); i.value = link; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); toast('Link copiado!'); } catch (e) { toast('Segure no link pra copiar.'); } }); }
function shareLink(link) { if (navigator.share) navigator.share({ title: 'Sítio Sonho Nosso', text: 'Vem jogar comigo no nosso mundo 💞', url: link }).catch(() => { }); else copyLink(link); }
function openOnlineMenu() {
  const inClaude = !!(window.claude && window.claude.use) && !FB;
  if (inClaude && DB) { openModal('Jogar online juntos', '<p>Este link do Claude já é online: o progresso fica na nuvem pros dois.</p>'); return; }
  if (!FB_CFG) { openModal('Jogar online juntos', '<p>O online ainda não está ligado neste link.</p>'); return; }
  const w = curWorldObj(), key = w && w.type === 'online' ? w.key : null;
  if (key) {
    const link = sitioLink(key);
    openModal('Jogar online juntos', `<p><b>${esc(w.name)}</b> é um mundo online. ${DB ? '🟢 Conectado: tudo fica salvo na nuvem pros dois, no mesmo horário.' : '🟡 Ainda não conectou. Confira a internet.'}</p>
    <p><b>Pra jogar junto:</b> mande este link pro seu amor. Quem abre o link entra neste mesmo mundo.</p>
    <input id="olLink" readonly value="${esc(link)}" style="width:100%;font:inherit;font-size:13px;padding:8px;border-radius:9px;border:0;color:#1b2a3a;background:#fff;user-select:text;-webkit-user-select:text">
    <div class="row"><button id="olCopy" class="pri">📋 Copiar link</button><button id="olShare">📤 Mandar</button><button id="olWorlds">🌍 Mundos</button></div>
    <p style="opacity:.75;font-size:13px">Esse link é a chave do mundo de vocês. Mande só pra quem joga com você.</p>`);
    $('olCopy').onclick = () => copyLink(link); $('olShare').onclick = () => shareLink(link); $('olWorlds').onclick = () => goWorlds();
    return;
  }
  openModal('Jogar online juntos', `<p>${w ? '<b>' + esc(w.name) + '</b>' : 'Este mundo'} está salvo <b>só neste aparelho</b>.</p>
  <div class="row"><button id="olNew" class="pri">🌐 Levar este mundo pro online</button></div>
  <p style="opacity:.8;font-size:13px">O progresso vai junto e vocês ganham um link pra jogar os dois no mesmo mundo.</p>
  <div class="row"><button id="olWorlds">🌍 Criar outro mundo ou trocar</button></div>`);
  $('olNew').onclick = async () => { const k = await createSitioOnline(); if (k) { closeModal(); toast('Mundo online! Abrindo…'); setTimeout(() => location.reload(), 900); } };
  $('olWorlds').onclick = () => goWorlds();
}

// ---------- tela inicial: escolher o mundo (ou criar), depois quem está jogando ----------
function olAvailable() { return !!FB_CFG && !(window.claude && window.claude.use); }
function olStartOn() { return $('olStart').style.display === 'flex'; }
function fmtDay(t) { try { return new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); } catch (e) { return ''; } }
// chamado pelo showStart: decide se mostra a lista de mundos ou já entra
function startOnlineStep() {
  if (WORLD_STARTED) { showWho(); return; }
  if (!olAvailable()) { startWorld(null); return; }
  const qw = new URLSearchParams(location.search).get('w'); if (qw && /^[a-z0-9_]{1,20}$/.test(qw)) { worldAdd({ id: qw, name: 'Nosso sítio', type: 'local' }); startWorld(qw); return; }
  sitioKey(); // lê o link (#s=…): quem abre o link entra direto no mundo
  if (LINK_JOIN && CUR_WORLD) { startWorld(CUR_WORLD); return; }
  { let r = null; try { r = sessionStorage.getItem('ssn_resume'); sessionStorage.removeItem('ssn_resume'); } catch (e) { } if (r && worldsList().some(w => w.id === r)) { startWorld(r); return; } }
  renderWorlds();
}
function showWho() {
  $('olStart').style.display = 'none'; $('start').classList.remove('olstep'); $('who').style.display = 'flex';
  const w = curWorldObj(); $('osBack').hidden = !olAvailable();
  const lock = w && w.type === 'online' ? lsGet('meLock', null) : null;
  $('startSub').textContent = w ? (w.type === 'online' ? '🌐 ' : '💾 ') + w.name + (lock ? ' · Você é ' + CH[lock].name + ' neste mundo' : w.type === 'online' ? ' · Quem é você? (no mundo online não dá pra trocar depois)' : ' · Quem está jogando agora?') : 'Um sonho de dois, numa fazenda em 2030. Quem está jogando agora?';
  $('wP').style.opacity = lock && lock !== 'pietro' ? .35 : ''; $('wA').style.opacity = lock && lock !== 'ana' ? .35 : '';
}
function startWorld(id) {
  if (WORLD_STARTED) return; WORLD_STARTED = true;
  CUR_WORLD = id; if (id) { lsSet('curWorld', id); worldTouch(id); }
  { const w = curWorldObj(), lock = w && w.type === 'online' ? lsGet('meLock', null) : null; if (lock && CH[lock]) { ME = lock; lsSet('me', lock); } }
  showWho(); $('startNote').textContent = 'Carregando o mundo…';
  connect();
}
function renderWorlds() {
  const box = $('olStart'), L = worldsList().slice().sort((a, b) => (b.last || 0) - (a.last || 0));
  $('start').classList.add('olstep'); $('who').style.display = 'none'; $('osBack').hidden = true; box.style.display = 'flex';
  $('startSub').textContent = L.length ? 'Escolha o mundo pra jogar, ou crie um novo.' : 'Um sonho de dois, numa fazenda em 2030. Crie o mundo de vocês!';
  box.innerHTML = `<div class="wl">${L.map(w => `<div class="wc"><button class="wplay" data-w="${esc(w.id)}"><b>${esc(w.name)}</b><small>${w.type === 'online' ? '🌐 Online, jogam os dois' : '💾 Só neste aparelho'} · jogado ${fmtDay(w.last)}</small></button>${w.type === 'online' ? `<button class="wico" data-share="${esc(w.id)}" title="Mandar o link">🔗</button>` : ''}<button class="wico" data-del="${esc(w.id)}" title="Apagar">🗑</button></div>`).join('')}</div>
   <button id="osNew" class="pri">➕ Criar mundo novo</button>
   <button id="osHave">🔗 Entrar com o link do meu amor</button>
   <div class="row" id="osJoinBox" hidden><input id="osIn" placeholder="Cole aqui o link ou o código" autocomplete="off"><button id="osJoin" class="pri">Entrar</button></div>`;
  let delArm = null, delT = 0;
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.w) { startWorld(b.dataset.w); return; }
    if (b.dataset.share) { const w = worldsList().find(x => x.id === b.dataset.share); if (w) shareLink(sitioLink(w.key)); return; }
    if (b.dataset.del) {
      const id = b.dataset.del, w = worldsList().find(x => x.id === id);
      if (delArm !== id || performance.now() - delT > 4000) { delArm = id; delT = performance.now(); toast(w && w.type === 'online' ? 'Toque de novo no 🗑 pra tirar da lista (o mundo online continua existindo pelo link).' : 'Toque de novo no 🗑 pra APAGAR este mundo pra sempre.', 4000); return; }
      worldDelete(id); toast('Mundo apagado.'); renderWorlds(); return;
    }
    if (b.id === 'osNew') { renderCreate(); return; }
    if (b.id === 'osHave') { $('osJoinBox').hidden = false; if (!isTouch) $('osIn').focus(); return; }
    if (b.id === 'osJoin') { joinSitio($('osIn').value); return; }
  };
  $('osIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') joinSitio($('osIn').value); });
}
function renderCreate() {
  const box = $('olStart'), n = worldsList().length + 1; let online = true;
  $('startSub').textContent = 'Mundo novo: começa do começo, com o casamento e tudo.';
  box.innerHTML = `<input id="cwName" maxlength="28" value="${n > 1 ? 'Sítio ' + n : 'Nosso sítio'}" placeholder="Nome do mundo" autocomplete="off">
   <div class="seg"><button id="cwOn" class="sel">🌐 Online (jogar juntos)</button><button id="cwOff">💾 Só neste aparelho</button></div>
   <small id="cwHint"></small>
   <button id="cwGo" class="pri">Criar mundo ▶</button>
   <button id="cwBack" class="lnk">Voltar pros mundos</button>`;
  const hint = () => { $('cwOn').classList.toggle('sel', online); $('cwOff').classList.toggle('sel', !online); $('cwHint').textContent = online ? 'Gera um link: quem você mandar entra neste mesmo mundo, com o mesmo horário.' : 'Fica salvo só aqui. Dá pra levar pro online depois, pelo Menu.'; };
  hint();
  $('cwName').addEventListener('keydown', e => e.stopPropagation());
  $('cwOn').onclick = () => { online = true; hint(); }; $('cwOff').onclick = () => { online = false; hint(); };
  $('cwBack').onclick = () => renderWorlds();
  $('cwGo').onclick = () => { const w = createWorld($('cwName').value, online); if (w.type === 'online') renderShare(w); else startWorld(w.id); };
}
function renderShare(w) {
  const link = sitioLink(w.key), box = $('olStart');
  $('startSub').textContent = '🌐 ' + w.name + ' criado!';
  box.innerHTML = `<small>Mande o link pro seu amor. Quem abrir entra neste mundo novo, e vocês começam a história juntos do começo.</small>
  <div class="row"><input id="osLink" readonly value="${esc(link)}"><button id="osCopy">📋 Copiar</button></div>
  <button id="osShare">📤 Mandar o link</button>
  <button id="osGo" class="pri">Começar ▶</button>`;
  $('osCopy').onclick = () => copyLink(link); $('osShare').onclick = () => shareLink(link);
  $('osGo').onclick = () => startWorld(w.id);
}
$('osBack').onclick = () => goWorlds();
