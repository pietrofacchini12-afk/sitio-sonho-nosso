// ===================== ONLINE PELO FIREBASE (link do GitHub / app da Tela de Início) =====================
// Cada casal tem um código secreto (sitio). Os dados ficam em sitios/<código>/… (Firestore) e salas/<código> (Realtime Database).
// config web do Firebase (é pública por natureza: quem protege os dados são as regras do banco + o código secreto do sítio)
const FB_CFG = { apiKey: 'AIzaSyCVRt3q5kl0Wwlsl-TxPKvmBtTcUFqyzEY', authDomain: 'sitio-sonho-nosso.firebaseapp.com', databaseURL: 'https://sitio-sonho-nosso-default-rtdb.firebaseio.com', projectId: 'sitio-sonho-nosso', storageBucket: 'sitio-sonho-nosso.firebasestorage.app', messagingSenderId: '668555762718', appId: '1:668555762718:web:3559d4bbd33f5e1949a20f' };
const FB_V = '10.14.1';
function sitioKey() {
  const m = (location.hash || '').match(/[#&]s=([a-z0-9-]{24,64})/i);
  if (m) { lsSet('sitio', m[1].toLowerCase()); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
  return lsGet('sitio', null);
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
  const presRef = base.child('pres/' + me); presRef.onDisconnect().remove();
  base.child('pres').on('value', s => { const v = s.val() || {}; last = Object.entries(v).map(([id, p]) => ({ id, presence: p, sameTab: id === me, kind: 'user' })); if (peersCb) peersCb({ peers: last }); });
  const t0 = Date.now();
  base.child('ev').on('child_added', s => { const v = s.val(); if (!v || v.from === me || (v.at || 0) < t0 - 8000) return; (H[v.topic] || []).forEach(f => { try { f({ data: v.data, sameTab: false, kind: 'user' }); } catch (e) { console.warn(e); } }); });
  // presença some sozinha se o aparelho fechar; e some também se ficar velha (aba esquecida aberta)
  setInterval(() => { if (peersCb) peersCb({ peers: last.filter(p => p.sameTab || now() - (p.presence.t || 0) < 90000) }); }, 15000);
  return {
    presence: p => presRef.set(p).catch(() => { }),
    emit: (topic, data) => { const r = base.child('ev').push({ topic, data: data || {}, from: me, at: Date.now() }); setTimeout(() => r.remove().catch(() => { }), 20000); return r; },
    on: (t, f) => { (H[t] = H[t] || []).push(f); }, onPeers: f => { peersCb = f; f({ peers: last }); },
  };
}
// cria o sítio online a partir do progresso deste aparelho
async function createSitioOnline(fromStart) {
  const F = await fbInit(); if (!F) { toast('O online ainda não foi configurado.'); return null; }
  const key = newSitioKey(), db = fbDb(F.fs, key);
  toast('Criando o sítio online…', 4000);
  try {
    await db.doc('game/world').set(clone(W));
    for (const c of ['pietro', 'ana']) await db.doc('chars/' + c).set({ look: LOOKS[c] || {}, owned: OWNED[c] || {} });
    for (const p of PAINTINGS.slice(0, 40)) await db.collection('paintings').doc(p.id).set(p);
    for (const g of GIFTS.slice(0, 40)) await db.collection('gifts').doc(g.id).set(g);
    lsSet('sitio', key); lsSet('olSolo', 0); if (fromStart) return key; openOnlineMenu(true); return key;
  } catch (e) { console.warn(e); toast('Não deu pra criar agora. Confira a internet e tente de novo.'); return null; }
}
function joinSitio(txt) {
  const m = String(txt || '').match(/sonho-[a-z0-9]{18,40}/i); if (!m) { toast('Não achei o código do sítio nesse texto.'); return; }
  lsSet('sitio', m[0].toLowerCase()); toast('Entrando no sítio de vocês…'); setTimeout(() => location.reload(), 700);
}
function leaveSitio() { lsSet('sitio', null); lsSet('olSolo', 1); toast('Voltando pro jogo salvo neste aparelho…'); setTimeout(() => location.reload(), 700); }
function openOnlineMenu(justCreated) {
  const key = lsGet('sitio', null), inClaude = !!(window.claude && window.claude.use) && !FB;
  if (inClaude && DB) { openModal('Jogar online juntos', '<p>Este link do Claude já é online: o progresso fica na nuvem pros dois.</p>'); return; }
  if (!FB_CFG) { openModal('Jogar online juntos', '<p>O online pelo link do celular está quase pronto: falta só ligar o banco de dados do casal. Enquanto isso, o jogo salva neste aparelho.</p>'); return; }
  if (key) {
    const link = sitioLink(key);
    const b = openModal('Jogar online juntos', `${justCreated ? '<p><b>Sítio online criado!</b> Seu progresso foi junto.</p>' : ''}<p>${DB ? '🟢 Vocês estão no sítio online: tudo fica salvo na nuvem pros dois, no mesmo horário.' : '🟡 Este aparelho tem o código, mas ainda não conectou. Confira a internet.'}</p>
    <p><b>Pra jogar junto:</b> mande este link pro seu amor e abra nele (no celular dela, abra no Safari; se usar o app da Tela de Início, cole o link em Menu → 🌐 Online → Entrar).</p>
    <input id="olLink" readonly value="${esc(link)}" style="width:100%;font:inherit;font-size:13px;padding:8px;border-radius:9px;border:0;color:#1b2a3a;user-select:text;-webkit-user-select:text">
    <div class="row"><button id="olCopy" class="pri">📋 Copiar link</button>${justCreated ? '<button id="olGo">Abrir o sítio online</button>' : ''}<button id="olLeave">Sair do online</button></div>
    <p style="opacity:.75;font-size:13px">Esse link é a chave do sítio de vocês. Mande só pra quem joga com você.</p>`);
    $('olCopy').onclick = () => { const i = $('olLink'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('Link copiado!')).catch(() => { try { document.execCommand('copy'); toast('Link copiado!'); } catch (e) { toast('Segure no link pra copiar.'); } }); };
    if ($('olGo')) $('olGo').onclick = () => location.reload();
    let lv = 0; $('olLeave').onclick = () => { if (performance.now() - lv > 4000) { lv = performance.now(); toast('Toque de novo em Sair pra voltar ao jogo salvo só neste aparelho.', 4000); return; } leaveSitio(); };
    return;
  }
  const b = openModal('Jogar online juntos', `<p>Hoje este aparelho salva o jogo só aqui. No online, os dois jogam no <b>mesmo sítio</b>, no mesmo horário, e um vê o outro andando.</p>
  <div class="row"><button id="olNew" class="pri">🌐 Criar nosso sítio online</button></div>
  <p style="opacity:.8;font-size:13px">Use no aparelho que tem o progresso que vocês querem manter. Ele vai junto pro online.</p>
  <h3>Já tem o link?</h3>
  <input id="olIn" placeholder="Cole aqui o link ou o código do sítio" style="width:100%;font:inherit;font-size:14px;padding:8px;border-radius:9px;border:0;color:#1b2a3a;user-select:text;-webkit-user-select:text">
  <div class="row"><button id="olJoin">Entrar no sítio</button></div>
  <p style="opacity:.75;font-size:13px">O progresso deste aparelho não é apagado: se sair do online, ele volta.</p>`);
  $('olNew').onclick = () => createSitioOnline();
  $('olJoin').onclick = () => joinSitio($('olIn').value);
}

// ---------- tela inicial: primeiro o online (criar / entrar com o link / sozinho), depois quem está jogando ----------
function olAvailable() { return !!FB_CFG && !(window.claude && window.claude.use); }
function olStartOn() { return $('olStart').style.display === 'flex'; }
function startOnlineStep(show) {
  const key = sitioKey(); // também lê o #s= do link
  const want = show !== undefined ? show : (olAvailable() && !key && !lsGet('olSolo', 0));
  $('olStart').style.display = want ? 'flex' : 'none'; $('start').classList.toggle('olstep', want);
  $('who').style.display = want ? 'none' : 'flex';
  $('osBack').hidden = want || !olAvailable() || !!key;
  $('startSub').textContent = want ? 'Um sonho de dois, numa fazenda em 2030. Bora jogar juntos, cada um no seu aparelho?' : (key && olAvailable() ? '🌐 Sítio online de vocês. Quem está jogando agora?' : 'Um sonho de dois, numa fazenda em 2030. Quem está jogando agora?');
  return want;
}
function startShareStep(key) {
  const link = sitioLink(key), box = $('olStart');
  box.innerHTML = `<small><b>Sítio online criado!</b> O progresso deste aparelho foi junto.<br>Agora mande o link pro seu amor e abra ele no aparelho dela.</small>
  <div class="row"><input id="osLink" readonly value="${esc(link)}"><button id="osCopy">📋 Copiar</button></div>
  ${navigator.share ? '<button id="osShare">📤 Mandar o link</button>' : ''}
  <button id="osGo" class="pri">Começar ▶</button>`;
  $('osCopy').onclick = () => { $('osLink').select(); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('Link copiado!')).catch(() => { try { document.execCommand('copy'); toast('Link copiado!'); } catch (e) { toast('Segure no link pra copiar.'); } }); };
  if ($('osShare')) $('osShare').onclick = () => navigator.share({ title: 'Sítio Sonho Nosso', text: 'Vem jogar comigo no nosso sítio 💞', url: link }).catch(() => { });
  $('osGo').onclick = () => { location.hash = 's=' + key; location.reload(); };
}
$('osNew').onclick = async () => {
  if (!worldIsReady) { toast('Só um instante, carregando o jogo…'); return; }
  const b = $('osNew'); if (b.disabled) return; b.disabled = true; b.textContent = 'Criando o sítio de vocês…';
  const key = await createSitioOnline(true);
  if (key) startShareStep(key); else { b.disabled = false; b.textContent = '🌐 Criar nosso sítio online'; }
};
$('osHave').onclick = () => { $('osJoinBox').hidden = false; if (!isTouch) $('osIn').focus(); };
$('osJoin').onclick = () => joinSitio($('osIn').value);
$('osIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') joinSitio($('osIn').value); });
$('osSolo').onclick = () => { lsSet('olSolo', 1); startOnlineStep(false); if (ME && worldIsReady && ART.ok) begin(); };
$('osBack').onclick = () => startOnlineStep(true);
