// ===================== ESTADO E SALVAMENTO =====================
let ME = null;            // 'pietro' | 'ana'
let W = null;             // mundo compartilhado
let LOOKS = { pietro: clone(DEFLOOK.pietro), ana: clone(DEFLOOK.ana) };
let OWNED = { pietro: {}, ana: {} };
let PAINTINGS = [];       // {id,by,title,data,t,expo}
let GIFTS = [];           // {id,from,to,item,note,t,opened}
let DB = null, ROOM = null, ONLINE = false, FBROOM = null;
let PARTNER = null;       // presença do outro {c,m,x,y,d,mv,t}
const LS = (() => { try { const k = '__t'; localStorage.setItem(k, 1); localStorage.removeItem(k); return localStorage; } catch (e) { return null; } })();
// mundos (estilo Minecraft): cada mundo guarda o próprio progresso. O mundo 'main' é o jogo salvo de antes (chaves sem prefixo).
let CUR_WORLD = null;
const WORLD_KEYS = /^(world|world_bak|paintings|gifts|giftsOpened|chatlog|meLock)$|^(owned_|seenWedding_|tutg_|pos_|chatSeen_|olSeen_)/;
function lsKey(k) { return CUR_WORLD && CUR_WORLD !== 'main' && WORLD_KEYS.test(k) ? 'ssn_w' + CUR_WORLD + '_' + k : 'ssn_' + k; }
function lsGet(k, d) { try { const v = LS && LS.getItem(lsKey(k)); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { LS && LS.setItem(lsKey(k), JSON.stringify(v)); } catch (e) { } }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }
function deepMerge(a, b) { for (const k in b) { if (isObj(b[k]) && isObj(a[k])) deepMerge(a[k], b[k]); else a[k] = isObj(b[k]) ? clone(b[k]) : b[k]; } return a; }

function newWorld() {
  const plots = {}; for (let i = 0; i < 54; i++) plots['p' + i] = { c: '' };
  return {
    v: 1, startedAt: now(), yearOff: 0, after: 0,
    plots, animals: { chick: { t: 0 }, cow: { t: 0 } },
    eco: { pietro: { earn: 120, spend: 0, xp: 0 }, ana: { earn: 120, spend: 0, xp: 0 } },
    inv: { pietro: { alface: 0 }, ana: { alface: 0 } },
    seeds: { pietro: { alface: 6, tomate: 3 }, ana: { alface: 6, tomate: 3 } },
    done: {}, prog: {}, flags: {}, deco: {}, stove: {},
    dogs: { d0: { name: 'Paçoca', breed: 'salsicha' } },
    jobs: { pietro: { t: 0 }, ana: { t: 0 } }, hob: { pietro: {}, ana: {} },
    trips: {}, souv: {}, daily: {}, fr: {}, pages: {}, st: {}, req: {}, streak: {}, nat: {}, col: {}, love: 0, moments: {}
  };
}

// ---------- dinheiro, xp, nível ----------
function money() { if (!W) return 0; let m = 0; for (const c of ['pietro', 'ana']) { const e = W.eco[c] || {}; m += (e.earn || 0) - (e.spend || 0); } return Math.floor(m); }
function totalXp() { if (!W) return 0; return (W.eco.pietro.xp || 0) + (W.eco.ana.xp || 0); }
function level() { return levelFromXp(totalXp()).l; }
function earn(n) { if (!n) return; patch({ eco: { [ME]: { earn: (W.eco[ME].earn || 0) + n } } }); floatText('+R$ ' + n, '#ffcc33'); }
function spend(n) { if (money() < n) { toast('Dinheiro insuficiente. Faltam R$ ' + (n - money())); return false; } patch({ eco: { [ME]: { spend: (W.eco[ME].spend || 0) + n } } }); return true; }
function addXp(n) {
  if (!n) return; const before = level();
  patch({ eco: { [ME]: { xp: (W.eco[ME].xp || 0) + n } } }); floatText('+' + n + ' XP', '#9be7ff');
  const after = level(); if (after > before) { sfx('level'); toast('Nível ' + after + ' do casal! Coisas novas liberadas.'); celebrate(); levelUpInfo(after); }
}
function invN(k, who = ME) { return (W.inv[who] && W.inv[who][k]) || 0; }
function invAdd(k, n = 1) { patch({ inv: { [ME]: { [k]: Math.max(0, invN(k) + n) } } }); if (n > 0 && IT[k] && !(W.col && W.col[k])) { patch({ col: { [k]: 1 } }); try { colNew(k); } catch (e) { } } }
function seedN(k) { return (W.seeds[ME] && W.seeds[ME][k]) || 0; }
function seedAdd(k, n) { patch({ seeds: { [ME]: { [k]: Math.max(0, seedN(k) + n) } } }); }

// ---------- relógio do jogo ----------
function gameClock() {
  const gm = (now() - (W ? W.startedAt : now())) / 1000 + 7 * 60;
  const dayN = Math.floor(gm / 1440), minOfDay = gm - dayN * 1440;
  const tot = START_MONTH * DAYS_PER_MONTH + START_DAYIDX + dayN;
  const m = Math.floor(tot / DAYS_PER_MONTH) % 12, di = tot % DAYS_PER_MONTH;
  const year = 2030 + Math.floor(tot / (DAYS_PER_MONTH * 12)) + (W ? W.yearOff : 0);
  let dn = DAYNUMS[di]; if (m === 0 && di === 1) dn = 8; if (m === 5 && di === 2) dn = 9; if (m === 11 && di === 5) dn = 25;
  const hour = minOfDay / 60;
  return { dayN, hour, m, di, dn, year, wd: WEEK[dayN % 7], minOfDay };
}
function dateStr() { const c = gameClock(); const h = Math.floor(c.hour), mi = Math.floor((c.hour - h) * 60 / 10) * 10; return `${c.wd}, ${c.dn} de ${MONTHS[c.m]} de ${c.year} · ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`; }
function specialDay() { const c = gameClock(); if (c.m === 0 && c.di === 1) return 'Aniversário da Ana Julia!'; if (c.m === 5 && c.di === 2) return 'Aniversário do Pietro!'; if (c.m === 11 && c.di === 5) return 'Natal!'; if (c.m === 11 && c.di === 6) return 'Véspera de Ano Novo'; return ''; }
function isNight() { const h = gameClock().hour; return h >= 19 || h < 5.5; }
function snowing() { if (typeof curMap !== 'undefined' && curMap && curMap.abroad) return !!curMap.snow; const c = gameClock(); return c.m === 11 || (c.m === 0 && c.di < 3); }
function raining() { const c = gameClock(); if (W && W.done.t_1 && !W.done.t_3) return true; return !snowing() && hash(c.dayN, 7, 3) < 0.18 && c.hour > 13 && c.hour < 18; }

// ---------- gravação (coalescida) ----------
let pending = null, writing = false, wTimer = 0;
function patch(p) {
  deepMerge(W, p);
  pending = pending ? deepMerge(pending, p) : clone(p);
  clearTimeout(wTimer); wTimer = setTimeout(flush, 350);
  if (!DB) lsSet('world', W);
  refreshHud();
}
async function flush() {
  if (!pending) return; if (!DB) { pending = null; lsSet('world', W); showSaved(true); return; }
  if (writing) { wTimer = setTimeout(flush, 300); return; }
  const p = pending; pending = null; writing = true;
  try { await DB.doc('game/world').update(p); showSaved(true); lsSet('world_bak', W); }
  catch (e) { showSaved(false); if (e && e.code === 'unavailable') { pending = pending ? deepMerge(p, pending) : p; setTimeout(flush, 1500 + Math.random() * 1000); } else { console.warn('save', e); pending = pending ? deepMerge(p, pending) : p; setTimeout(flush, 4000); } }
  writing = false;
}
let lookTimer = 0;
function saveLook() {
  lsSet('look_' + ME, LOOKS[ME]); lsSet('owned_' + ME, OWNED[ME]);
  if (!DB) return; clearTimeout(lookTimer);
  lookTimer = setTimeout(() => DB.doc('chars/' + ME).set({ look: LOOKS[ME], owned: OWNED[ME] }).catch(e => console.warn(e)), 600);
  sendPresence(true);
}

// ---------- conexão com o banco compartilhado ----------
async function connect() {
  let resolved = false;
  const fallback = () => {
    if (resolved) return; resolved = true;
    W = lsGet('world', null) || newWorld(); normalizeWorld();
    PAINTINGS = lsGet('paintings', []); GIFTS = lsGet('gifts', []);
    for (const c of ['pietro', 'ana']) { LOOKS[c] = Object.assign(clone(DEFLOOK[c]), migrateLook(c, lsGet('look_' + c, {}))); OWNED[c] = lsGet('owned_' + c, {}); }
    $('partner').textContent = (typeof FB_CFG !== 'undefined' && FB_CFG && sitioKey()) ? 'Sem conexão com o sítio online (salvando aqui por enquanto)' : 'Modo sozinho (salvo neste navegador)';
    worldReady();
  };
  const timer = setTimeout(fallback, FB_CFG && sitioKey() ? 20000 : 12000);
  try {
    const sk = typeof sitioKey === 'function' ? sitioKey() : null;
    let db = null;
    if (FB_CFG && sk) { const F = await fbInit(); db = fbDb(F.fs, sk); if (F.rt) FBROOM = fbRoom(F.rt, sk); }
    else {
      for (let k = 0; k < 40 && !(window.claude && window.claude.use); k++) await new Promise(r => setTimeout(r, 100));
      if (!window.claude || !window.claude.use) throw 0;
      db = await window.claude.use('db');
    }
    if (!db) throw 0;
    const ref = db.doc('game/world');
    let gotReal = false;
    ref.onSnapshot(snap => {
      if (snap.exists) {
        const d = clone(snap.data());
        if (pending) deepMerge(d, pending);
        const first = !W; W = d; normalizeWorld();
        if (!resolved) { resolved = true; clearTimeout(timer); DB = db; ONLINE = true; worldReady(); }
        else if (!first) { refreshHud(); onRemoteWorld(); }
      } else if (!snap.metadata.fromCache && !gotReal) {
        gotReal = true;
        if (!resolved) {
          const w = newWorld();
          ref.set(w).then(() => { }).catch(e => { console.warn(e); });
          W = w; resolved = true; clearTimeout(timer); DB = db; ONLINE = true; worldReady();
        }
      }
    }, err => { console.warn('db', err); if (!resolved) { clearTimeout(timer); fallback(); } });
    for (const c of ['pietro', 'ana']) {
      db.doc('chars/' + c).onSnapshot(s => {
        if (s.exists) { const d = s.data(); if (c !== ME || !LOOKS._loaded) { LOOKS[c] = Object.assign(clone(DEFLOOK[c]), migrateLook(c, d.look || {})); OWNED[c] = clone(d.owned || {}); } }
        if (c === ME) LOOKS._loaded = 1;
      }, () => { });
    }
    netBindDb(db);
    db.collection('paintings').onSnapshot(s => { PAINTINGS = s.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => b.t - a.t); paintCache.clear(); }, () => { });
    db.collection('gifts').onSnapshot(s => {
      const before = new Set(GIFTS.map(g => g.id));
      GIFTS = s.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => b.t - a.t);
      if (ME && before.size) for (const g of GIFTS) if (!before.has(g.id) && g.to === ME && !g.opened) { toast('Chegou um presente de ' + CH[g.from].name + ' na caixa de correio!'); sfx('gift'); }
    }, () => { });
  } catch (e) { clearTimeout(timer); fallback(); return; }
  // sala ao vivo (posição do outro jogador)
  try {
    const room = FBROOM || (window.claude && window.claude.use ? await window.claude.use('room') : null);
    if (room) {
      ROOM = room; netReady(room); if (ME && player) claimChar();
      room.onPeers(change => {
        let best = null;
        for (const p of (change && change.peers) || []) { if (p.sameTab || p.kind === 'agent') continue; const s = p.presence || {}; if (s.c && s.c !== ME && (CH[s.c]) && (!best || (s.t || 0) > (best.t || 0))) best = s; }
        if (best) { if (!PARTNER) { toast(CH[best.c].name + ' entrou no sonho!'); sfx('gift'); } PARTNER = Object.assign(PARTNER || {}, best, { seen: now() }); if (PARTNER.rx === undefined) { PARTNER.rx = best.x; PARTNER.ry = best.y; } }
        else { if (PARTNER) toast(CH[PARTNER.c].name + ' saiu do sonho.'); PARTNER = null; }
        refreshHud();
      });
    }
  } catch (e) { console.warn('room', e); }
}
function normalizeWorld() {
  const n = newWorld();
  for (const k in n) if (W[k] === undefined) W[k] = n[k];
  for (const c of ['pietro', 'ana']) for (const k of ['eco', 'inv', 'seeds', 'jobs', 'hob']) if (!W[k][c]) W[k][c] = clone(n[k][c]);
}
let lastPres = 0, lastPresStr = '';
function sendPresence(force) {
  if (!ROOM || !ME || !player) return;
  const t = now(); if (!force && t - lastPres < 110) return;
  const s = { c: ME, m: curMap.id, x: Math.round(player.x * 10) / 10, y: Math.round(player.y * 10) / 10, d: player.dir, mv: player.moving ? 1 : 0, t };
  const str = s.c + s.m + s.x + s.y + s.d + s.mv;
  if (!force && str === lastPresStr && t - lastPres < 4000) return;
  lastPres = t; lastPresStr = str;
  try { ROOM.presence(s); } catch (e) { }
}
setInterval(() => { try { sendPresence(true); } catch (e) { } }, 10000); // batimento, mesmo com o jogo pausado
// um aparelho por vez pra cada personagem: quem abre por último fica, o outro sai
let KICKED = false, OWN_T = 0;
function claimChar() {
  if (!ROOM || !ROOM.claim || !ME || claimChar.c === ME) return; claimChar.c = ME; OWN_T = ROOM.claim(ME); const c = ME;
  ROOM.onOwner(c, v => { if (KICKED || ME !== c || !v || v.sid === ROOM.sid || (v.t || 0) <= OWN_T) return; kickedHere(); });
}
function kickedHere() {
  KICKED = true; paused = true; try { ROOM.leave(); } catch (e) { } try { flush(); } catch (e) { }
  const d = document.createElement('div'); d.id = 'kicked';
  d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,15,30,.92);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:600 18px Fredoka,sans-serif';
  d.innerHTML = '<div style="font-size:44px">📱💻</div><div>' + esc(CH[ME].name) + ' foi aberto em outro aparelho.<br><small style="opacity:.8;font-weight:400">Dá pra jogar em um aparelho por vez. O jogo continua de onde parou lá.</small></div><button class="pri" style="font-size:18px;padding:12px 20px">Jogar aqui de novo</button>';
  d.querySelector('button').onclick = () => { try { sessionStorage.setItem('ssn_resume', CUR_WORLD || ''); } catch (e) { } location.reload(); }; document.body.append(d);
}
function partnerOnline() { return !!PARTNER; }
function partnerNear(r = 6) { return partnerOnline() && PARTNER.m === curMap.id && Math.hypot(PARTNER.x - player.x, PARTNER.y - player.y) <= r * TS; }

async function savePainting(p) {
  if (DB) { try { await DB.collection('paintings').doc(p.id).set(p); } catch (e) { toast('Não deu pra salvar o quadro agora.'); } }
  else { PAINTINGS.unshift(p); lsSet('paintings', PAINTINGS); }
  paintCache.clear();
}
async function updPainting(id, d) { const p = PAINTINGS.find(x => x.id === id); if (p) Object.assign(p, d); if (DB) { try { await DB.collection('paintings').doc(id).update(d); } catch (e) { } } else lsSet('paintings', PAINTINGS); }
async function sendGift(g) {
  g.id = 'g' + now().toString(36) + Math.floor(Math.random() * 1e4);
  if (DB) { try { await DB.collection('gifts').doc(g.id).set(g); } catch (e) { toast('O correio falhou, tente de novo.'); return false; } }
  else { GIFTS.unshift(g); lsSet('gifts', GIFTS); }
  return true;
}
function giftUnread(g) { return g.to === ME && !g.opened && !(lsGet('giftsOpened', {})[g.id]); }
async function openGift(g) {
  g.opened = 1; { const o = lsGet('giftsOpened', {}); o[g.id] = 1; lsSet('giftsOpened', o); }
  if (DB) { try { await DB.collection('gifts').doc(g.id).update({ opened: 1 }); } catch (e) { } } else lsSet('gifts', GIFTS);
}
