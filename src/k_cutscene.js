// ===================== CUTSCENES 3D (Three.js) =====================
let csOn = false, CS = null, R3 = null, threeP = null;
function loadThree() {
  if (window.THREE) { if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; return Promise.resolve(true); }
  if (threeP) return threeP;
  threeP = new Promise(res => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js'; s.onload = () => { if (window.THREE && THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; res(!!window.THREE); }; s.onerror = () => res(false); document.head.appendChild(s); setTimeout(() => res(!!window.THREE), 15000); });
  return threeP;
}
function mat(c, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75, metalness: 0 }, o)); }
function textTex(lines, w = 1024, h = 256, bg = null, col = '#fff', font = 'Fredoka') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = [].concat(lines);
  L.forEach((s, i) => { g.font = `700 ${Math.floor(h / (L.length + .6))}px ${font}, sans-serif`; g.fillText(s, w / 2, h / (L.length + 1) * (i + 1)); });
  const t = new THREE.CanvasTexture(c); return t;
}
// ---------- personagem 3D ----------
function char3D(L, hgt = 1) {
  const G = new THREE.Group(), h = hgt;
  const skin = mat(L.skin || '#f6cfa8'), topM = mat(L.topC || '#3b82f6'), botM = mat(L.botC || '#1e3a8a'), shoeM = mat(L.shoeC || '#fff'), hairM = mat(L.hairC || '#3a2418', { roughness: .55 });
  const dress = L.top === 'vestido' || L.top === 'noiva', bride = L.top === 'noiva', suit = L.top === 'terno';
  const add = (geo, m, x, y, z, parent = G) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; parent.add(me); return me; };
  const hip = .62 * h;
  const legM = (L.bot === 'calca' || L.bot === 'legging') && !dress ? botM : skin;
  const legs = [];
  for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * .11, hip, 0); G.add(lg); add(new THREE.CylinderGeometry(.085, .075, hip, 12), legM, 0, -hip / 2, 0, lg); add(new THREE.BoxGeometry(.15, .08, .24), shoeM, 0, -hip + .04, .04, lg); legs.push(lg); }
  if (!dress && (L.bot === 'saia' || L.bot === 'saialonga')) add(new THREE.CylinderGeometry(.21, .34, L.bot === 'saia' ? .3 : .5, 20, 1, true), new THREE.MeshStandardMaterial({ color: L.botC, side: THREE.DoubleSide }), 0, hip - (L.bot === 'saia' ? .12 : .22), 0);
  if (!dress && (L.bot === 'bermuda' || L.bot === 'short')) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.1, .1, L.bot === 'short' ? .14 : .26, 12), botM, s * .11, hip - (L.bot === 'short' ? .07 : .13), 0);
  if (dress) { const dl = bride ? hip + .02 : hip * .7; add(new THREE.CylinderGeometry(.2, bride ? .55 : .36, dl, 28, 1, true), new THREE.MeshStandardMaterial({ color: L.topC, side: THREE.DoubleSide, roughness: .5 }), 0, hip - dl / 2 + .02, 0); if (bride) add(new THREE.CircleGeometry(.55, 28), mat(L.topC), 0, .01, 0).rotation.x = -Math.PI / 2; }
  const tH = .5 * h;
  add(new THREE.CylinderGeometry(.2, .21, tH, 18), topM, 0, hip + tH / 2, 0);
  add(new THREE.SphereGeometry(.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), topM, 0, hip + tH, 0).scale.set(1.05, .5, 1);
  if (suit) { add(new THREE.BoxGeometry(.12, .24, .02), mat('#ffffff'), 0, hip + tH - .13, .2); add(new THREE.BoxGeometry(.05, .2, .02), mat('#b91c1c'), 0, hip + tH - .15, .215); add(new THREE.SphereGeometry(.035, 8, 8), mat('#ff5c8a'), -.12, hip + tH - .08, .2); }
  if (L.top === 'f1') add(new THREE.BoxGeometry(.43, .04, .43), mat('#fff'), 0, hip + tH * .7, 0);
  const arms = [];
  const armM = ['camiseta', 'regata', 'cropped', 'vestido', 'noiva', 'f1', 'futebol'].includes(L.top) ? skin : topM;
  for (const s of [-1, 1]) { const ag = new THREE.Group(); ag.position.set(s * .27, hip + tH - .04, 0); G.add(ag); add(new THREE.CylinderGeometry(.06, .05, .46 * h, 10), armM, 0, -.23 * h, 0, ag); add(new THREE.SphereGeometry(.06, 10, 10), skin, 0, -.47 * h, 0, ag); if (armM === skin && L.top !== 'regata') add(new THREE.CylinderGeometry(.075, .07, .14, 10), topM, 0, -.05, 0, ag); ag.rotation.z = s * .12; arms.push(ag); }
  // cabeça
  const head = new THREE.Group(); head.position.set(0, hip + tH + .3, 0); G.add(head);
  add(new THREE.CylinderGeometry(.07, .07, .12, 10), skin, 0, -.24, 0, head);
  add(new THREE.SphereGeometry(.28, 28, 20), skin, 0, 0, 0, head);
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(.045, 12, 10), mat('#2b1d16', { roughness: .2 }), s * .1, .02, .24, head).scale.set(1, 1.25, .6); add(new THREE.SphereGeometry(.014, 8, 8), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .5 }), s * .1 + .015, .045, .27, head); add(new THREE.SphereGeometry(.05, 10, 8), mat('#ff8fa3', { transparent: true, opacity: L.blush ? .55 : .25 }), s * .16, -.07, .21, head).scale.set(1, .6, .4); add(new THREE.SphereGeometry(.05, 10, 8), skin, s * .28, 0, 0, head); }
  const mouth = add(new THREE.TorusGeometry(.05, .012, 8, 16, Math.PI), mat(L.lips || '#8d4b3b'), 0, -.1, .25, head); mouth.rotation.z = Math.PI;
  // cabelo
  const st = L.hair, len = L.len ?? .5;
  const cap = (s = 1.07) => { const m = add(new THREE.SphereGeometry(.28 * s, 28, 16, 0, Math.PI * 2, 0, Math.PI * .55), hairM, 0, .01, 0, head); m.rotation.x = -.25; return m; };
  if (st === 'cacheado' || st === 'cacheadolongo' || st === 'blackpower') {
    const vol = st === 'blackpower' ? 1.5 : st === 'cacheadolongo' ? 1.25 : 1.15, down = st === 'cacheadolongo' ? .25 + len * .45 : st === 'blackpower' ? 0 : .08 + len * .2;
    const geo = new THREE.SphereGeometry(.085, 10, 8);
    for (let i = 0; i < 140; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * .62; let x = Math.sin(ph) * Math.cos(th) * .28 * vol, y = Math.cos(ph) * .28 * vol + .03, z = Math.sin(ph) * Math.sin(th) * .28 * vol; if (z > .16 && y < .12) continue; add(geo, hairM, x, y, z - .02, head).scale.setScalar(.8 + Math.random() * .6); }
    for (let i = 0; i < 70 * (down > 0 ? 1 : 0); i++) { const th = Math.PI * (.85 + Math.random() * 1.3), r = .27 * vol; add(geo, hairM, Math.cos(th) * r * (.9 + Math.random() * .2), -Math.random() * down, Math.sin(th) * r * .8 - .05, head).scale.setScalar(.8 + Math.random() * .5); }
  } else if (st === 'liso' || st === 'rabo' || st === 'tranca' || st === 'coque') {
    cap(1.08);
    if (st === 'liso') add(new THREE.BoxGeometry(.56, .35 + len * .6, .22), hairM, 0, -.1 - len * .3, -.12, head);
    if (st === 'rabo') add(new THREE.CylinderGeometry(.06, .03, .3 + len * .4, 10), hairM, 0, -.12 - len * .2, -.3, head).rotation.x = .35;
    if (st === 'coque') add(new THREE.SphereGeometry(.12, 14, 12), hairM, 0, .28, -.1, head);
    if (st === 'tranca') for (const s of [-1, 1]) for (let k = 0; k < 6; k++) add(new THREE.SphereGeometry(.055, 8, 8), hairM, s * .25, -.1 - k * .08, -.05, head);
  } else {
    cap(st === 'raspado' ? 1.01 : 1.07);
    if (st === 'topete') { const q = add(new THREE.SphereGeometry(.2, 18, 12), hairM, .02, .22, .1, head); q.scale.set(1.25, .55, .95); q.rotation.z = -.2; }
    if (st === 'franja') { const f = add(new THREE.BoxGeometry(.48, .12, .08), hairM, 0, .13, .22, head); f.rotation.x = -.3; }
  }
  if (L.hairC2) for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(.02, .2, .02), mat(L.hairC2), -.15 + i * .06, .17, .19, head).rotation.x = -.6;
  if (L.gl) { const gm = mat(L.glC || '#222', { metalness: .4, roughness: .3 }); for (const s of [-1, 1]) add(new THREE.TorusGeometry(.075, .012, 8, 20), gm, s * .1, .02, .27, head); add(new THREE.BoxGeometry(.06, .012, .012), gm, 0, .03, .28, head); if (L.gl === 'sol') for (const s of [-1, 1]) add(new THREE.CircleGeometry(.07, 16), mat('#111', { transparent: true, opacity: .85 }), s * .1, .02, .275, head); }
  if (L.earr) for (const s of [-1, 1]) add(new THREE.SphereGeometry(.025, 8, 8), mat('#ffd54a', { metalness: .8, roughness: .2 }), s * .29, -.08, .02, head);
  if (bride) { const v = add(new THREE.ConeGeometry(.42, 1.1 * h, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .35, side: THREE.DoubleSide }), 0, -.35, -.12, head); v.rotation.x = .12; for (let i = 0; i < 8; i++) add(new THREE.SphereGeometry(.035, 8, 8), mat(['#ffffff', '#ffd1e8'][i % 2]), Math.cos(i / 8 * Math.PI * 2) * .2, .24, Math.sin(i / 8 * Math.PI * 2) * .2 - .02, head); }
  if (L.hat === 'gorro') { add(new THREE.ConeGeometry(.27, .45, 18), mat('#d32f2f'), 0, .32, 0, head); add(new THREE.TorusGeometry(.26, .05, 8, 20), mat('#fff'), 0, .14, 0, head).rotation.x = Math.PI / 2; }
  G.userData = { arms, legs, head, h }; G.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return G;
}
function dog3D(br) {
  const B = BREEDS.find(b => b.id === br) || BREEDS[0], G = new THREE.Group(), m = mat(B.c), m2 = mat(B.c2);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.14, B.long ? .4 : .22, 6, 12), m); body.rotation.z = Math.PI / 2; body.position.y = .3; G.add(body);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 12), m); hd.position.set(.28, .44, 0); G.add(hd);
  const sn = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), m2); sn.position.set(.4, .4, 0); G.add(sn);
  const ns = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 8), mat('#111')); ns.position.set(.47, .42, 0); G.add(ns);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), m); e.scale.set(.5, 1.2, .8); e.position.set(.24, .5, s * .12); G.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 8), mat('#111')); ey.position.set(.38, .48, s * .06); G.add(ey); for (const fx of [-.15, .15]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .22, 8), m); l.position.set(fx, .11, s * .08); G.add(l); } }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.025, .015, .22, 8), m); tail.position.set(-.3, .42, 0); tail.rotation.z = .9; G.add(tail); G.userData.tail = tail;
  G.traverse(o => { if (o.isMesh) o.castShadow = true; }); return G;
}
// ---------- cenários ----------
function sceneBase(bg, fogC) {
  const S = new THREE.Scene(); S.background = new THREE.Color(bg); if (fogC) S.fog = new THREE.Fog(fogC, 10, 40);
  return S;
}
function petalSystem(S, n, colors, area = [10, 8, 10]) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * area[0]; pos[i * 3 + 1] = Math.random() * area[1]; pos[i * 3 + 2] = (Math.random() - .5) * area[2]; c.set(pick(colors)); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const P = new THREE.Points(geo, new THREE.PointsMaterial({ size: .09, vertexColors: true, transparent: true, opacity: .95 })); S.add(P);
  P.userData.upd = (dt, t) => { const a = geo.attributes.position.array; for (let i = 0; i < n; i++) { a[i * 3 + 1] -= dt * (.4 + (i % 5) * .1); a[i * 3] += Math.sin(t + i) * dt * .3; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = area[1]; } geo.attributes.position.needsUpdate = true; };
  return P;
}
function buildChurch3D() {
  const S = sceneBase('#2a1d3a', '#2a1d3a');
  S.add(new THREE.HemisphereLight('#ffe9d0', '#40304a', .55));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.1); sun.position.set(6, 10, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); S.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 26), mat('#d8c8b0', { roughness: .4 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 22), mat('#b3123b')); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, .01, 1); carpet.receiveShadow = true; S.add(carpet);
  const wallM = mat('#f4efe6'); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(.3, 8, 26), wallM); w.position.set(s * 7, 4, 0); w.receiveShadow = true; S.add(w); }
  const back = new THREE.Mesh(new THREE.BoxGeometry(14, 8, .3), wallM); back.position.set(0, 4, -12); S.add(back);
  const roofM = mat('#6b4f7a'); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(8.5, .3, 26), roofM); r.position.set(s * 3.6, 9.5, 0); r.rotation.z = s * -.5; S.add(r); }
  // vitrais
  const vc = ['#ff6b6b', '#ffd84d', '#4dd2ff', '#8b5cf6', '#7bd65a'];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const tex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = pick(vc); g.fillRect(x * 16, y * 16, 15, 15); } return new THREE.CanvasTexture(c); })(); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6), new THREE.MeshBasicMaterial({ map: tex })); w.position.set(s * 6.84, 4.5, -9 + i * 4.2); w.rotation.y = -s * Math.PI / 2; S.add(w); const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color: pick(vc), transparent: true, opacity: .025, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(s * 4.2, 3, -9 + i * 4.2); beam.rotation.z = s * 1.0; S.add(beam); }
  // rosácea
  const ros = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 12; i++) { g.fillStyle = vc[i % 5]; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 64, i / 12 * Math.PI * 2, (i + 1) / 12 * Math.PI * 2); g.fill(); } g.fillStyle = '#fff8d0'; g.beginPath(); g.arc(64, 64, 18, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })() })); ros.position.set(0, 6, -11.8); S.add(ros);
  // altar e arco de flores
  const alt = new THREE.Mesh(new THREE.BoxGeometry(5, .4, 3), mat('#efe6d6')); alt.position.set(0, .2, -9.5); alt.receiveShadow = true; S.add(alt);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.9, .12, 10, 40, Math.PI), mat('#f4efe6')); arch.position.set(0, .4, -9.6); S.add(arch);
  for (let i = 0; i < 60; i++) { const a = i / 59 * Math.PI, f = new THREE.Mesh(new THREE.SphereGeometry(.12 + Math.random() * .06, 10, 8), mat(pick(['#ffffff', '#ffd1e8', '#ff9ecf', '#fff1a8']))); f.position.set(Math.cos(a) * 1.9 + (Math.random() - .5) * .15, .4 + Math.sin(a) * 1.9 + (Math.random() - .5) * .15, -9.6 + (Math.random() - .5) * .2); S.add(f); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const cnd = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .5 + k * .15, 10), mat('#fffaf0')); cnd.position.set(s * (1.6 + k * .3), .65 + k * .07, -10.5); S.add(cnd); const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffcf6b' })); fl.position.set(s * (1.6 + k * .3), .95 + k * .15, -10.5); S.add(fl); }
  for (const s of [-1, 1]) { const pl = new THREE.PointLight('#ffb36b', .9, 8); pl.position.set(s * 2, 1.5, -10); S.add(pl); }
  // bancos e convidados
  const pewM = mat('#7a4a2a');
  const guests = [NPCS.cida, NPCS.marcos, NPCS.lucia, NPCS.ze, NPCS.hana, NPCS.tico, NPCS.neide, NPCS.vale];
  let gi = 0;
  for (let r = 0; r < 6; r++) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(4, .5, .5), pewM); p.position.set(s * 3.4, .45, -5 + r * 2.2); p.castShadow = true; S.add(p); const bk = new THREE.Mesh(new THREE.BoxGeometry(4, .9, .12), pewM); bk.position.set(s * 3.4, .9, -4.7 + r * 2.2); S.add(bk); if (r < 4 && Math.random() < .85) { const N = guests[gi++ % guests.length]; const gch = char3D(Object.assign({}, DEFLOOK.pietro, N.look), (N.s || 1) * .95); gch.position.set(s * (2.6 + Math.random() * 1.6), 0, -5.2 + r * 2.2); gch.rotation.y = s * -.15; gch.scale.setScalar(.85); S.add(gch); } }
  // flores nas laterais do corredor
  for (let z = -6; z < 10; z += 2.2) for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(.12, .09, .5, 12), mat('#fff')); v.position.set(s * 1.2, .25, z); S.add(v); for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 8), mat(pick(['#ff9ecf', '#ffffff', '#ffd84d']))); f.position.set(s * 1.2 + (Math.random() - .5) * .25, .6 + Math.random() * .15, z + (Math.random() - .5) * .25); S.add(f); } }
  return S;
}
function buildRoom3D(wallC, side) {
  const G = new THREE.Group();
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), mat('#c8955c')); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; G.add(fl);
  const bw = new THREE.Mesh(new THREE.BoxGeometry(6, 4, .2), mat(wallC)); bw.position.set(0, 2, -3); bw.receiveShadow = true; G.add(bw);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(.2, 4, 6), mat(wallC)); sw.position.set(side * 3, 2, 0); G.add(sw);
  // janela com lua
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ color: '#1b2a5a' })); win.position.set(-side * 1.2, 2.4, -2.88); G.add(win); G.userData.win = win;
  const fr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, .05), mat('#ffffff')); fr.position.set(-side * 1.2, 2.4, -2.9); G.add(fr);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(.18, 20), new THREE.MeshBasicMaterial({ color: '#fff6cc' })); moon.position.set(-side * 1.2 + .35, 2.65, -2.86); G.add(moon); G.userData.moon = moon;
  // cama
  const bed = new THREE.Group(); bed.position.set(side * 1.2, 0, -1.2); G.add(bed);
  const bf = new THREE.Mesh(new THREE.BoxGeometry(1.5, .45, 2.3), mat('#7a4a2a')); bf.position.y = .22; bed.add(bf);
  const mt = new THREE.Mesh(new THREE.BoxGeometry(1.4, .2, 2.2), mat('#ffffff')); mt.position.y = .52; bed.add(mt);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(1.45, .12, 1.4), mat(side < 0 ? '#3b82f6' : '#ff9ecf')); bl.position.set(0, .64, .4); bed.add(bl);
  const pw = new THREE.Mesh(new THREE.BoxGeometry(.8, .15, .4), mat('#fff')); pw.position.set(0, .68, -.85); bed.add(pw);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, .12), mat('#7a4a2a')); hb.position.set(0, .7, -1.12); bed.add(hb);
  // criado-mudo e celular
  const ns = new THREE.Mesh(new THREE.BoxGeometry(.5, .55, .5), mat('#9c6b43')); ns.position.set(side * 1.2 - side * 1.1, .27, -2); G.add(ns);
  const phoneTex = textTex(['Em ligação', '7:42:13'], 256, 512, '#111827', '#7bd65a');
  const ph = new THREE.Mesh(new THREE.BoxGeometry(.14, .02, .26), new THREE.MeshBasicMaterial({ map: phoneTex })); ph.position.set(side * 1.2 - side * 1.1, .56, -2); ph.rotation.y = .3; G.add(ph); G.userData.phone = ph;
  const glow = new THREE.PointLight('#7bd65a', .5, 2.2); glow.position.set(side * 1.2 - side * 1.1, .8, -2); G.add(glow); G.userData.glow = glow;
  G.userData.bed = bed;
  return G;
}
function buildFarm3D(after) {
  const S = sceneBase(after ? '#8ec5ff' : '#ffb36b', after ? '#cfe8ff' : '#ffb36b');
  S.add(new THREE.HemisphereLight('#fff6e0', '#4a7a3a', .7));
  const sun = new THREE.DirectionalLight('#fff1d6', 1.1); sun.position.set(-6, 10, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); S.add(sun);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(30, 48), mat('#6fbf4a')); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; S.add(gr);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 14), mat('#dcb27c')); path.rotation.x = -Math.PI / 2; path.position.set(0, .01, 4); S.add(path);
  // casa
  const hw = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 4), mat(after ? '#fff3e6' : '#f6e3c8')); hw.position.set(0, 1.5, -4); hw.castShadow = hw.receiveShadow = true; S.add(hw);
  if (after) { const hw2 = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 3), mat('#fff3e6')); hw2.position.set(3.8, 1.1, -4); hw2.castShadow = true; S.add(hw2); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4), mat(after ? '#3f6fb5' : '#c8553d')); roof.position.set(0, 4.1, -4); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .75); roof.castShadow = true; S.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.6, .1), mat('#7a4a2a')); door.position.set(0, .8, -1.96); S.add(door);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, .8), new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffcf6b', emissiveIntensity: .6 })); w.position.set(s * 1.8, 1.8, -1.94); S.add(w); }
  // árvores
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 11 + Math.random() * 5; const t = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .25, 1.4, 8), mat('#7a5134')); tr.position.y = .7; t.add(tr); const cols = i % 4 === 0 ? '#f2c230' : i % 5 === 0 ? '#e86aa6' : '#3f9b4b'; for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.9 - k * .15, 14, 10), mat(cols)); c.position.set((Math.random() - .5) * .6, 1.8 + k * .45, (Math.random() - .5) * .6); t.add(c); } t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 2); t.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(t); }
  // lago
  const lake = new THREE.Mesh(new THREE.CircleGeometry(3, 32), mat('#3a9ad9', { roughness: .1, metalness: .2 })); lake.rotation.x = -Math.PI / 2; lake.position.set(7, .02, 3); S.add(lake);
  if (after) { const gz = new THREE.Group(); for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 2, 8), mat('#fff')); const a = k / 6 * Math.PI * 2; p.position.set(Math.cos(a) * 1.1, 1, Math.sin(a) * 1.1); gz.add(p); } const rf = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1, 6), mat('#3f6fb5')); rf.position.y = 2.4; gz.add(rf); gz.position.set(7, 0, 0.2); S.add(gz); }
  // horta
  for (let x = -6; x <= -3; x++) for (let z = 1; z <= 4; z++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.8, .1, .8), mat('#7a4f2e')); s.position.set(x, .05, z); S.add(s); const p = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 8), mat(pick(['#e8452c', '#f5c542', '#6cc04a', '#e83a5a']))); p.position.set(x, .25, z); S.add(p); }
  return S;
}
function buildParty3D(forWho) {
  const S = sceneBase('#2b1d3a');
  S.add(new THREE.HemisphereLight('#fff0f5', '#40304a', .7));
  const L1 = new THREE.PointLight('#ffcf6b', 1.2, 14); L1.position.set(0, 3.5, 1); L1.castShadow = true; S.add(L1);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), mat('#c8955c')); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; S.add(fl);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 5, .2), mat('#d9f0c8')); wall.position.set(0, 2.5, -4); S.add(wall);
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1), new THREE.MeshBasicMaterial({ map: textTex(forWho === 'ana' ? 'Feliz aniversário, Piquituxa!' : 'Parabéns, Neco! Bandeirada de 9 de junho!', 1024, 170, forWho === 'ana' ? '#ff5c8a' : '#e10600'), transparent: true })); ban.position.set(0, 3.3, -3.88); S.add(ban);
  const balloons = [];
  for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), mat(pick(['#ff5c8a', '#ffcc33', '#3b82f6', '#8b5cf6', '#7bd65a', '#ffffff']), { roughness: .25 })); b.scale.y = 1.2; b.position.set((Math.random() - .5) * 10, 2.4 + Math.random() * 1.6, -3.6 + Math.random() * 2); S.add(b); balloons.push(b); }
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .1, 24), mat('#ffffff')); tb.position.set(0, .9, -1.5); S.add(tb); const tl = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .9, 8), mat('#7a4a2a')); tl.position.set(0, .45, -1.5); S.add(tl);
  const cake = new THREE.Group(); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.45 - k * .12, .45 - k * .12, .25, 24), mat(k % 2 ? '#ffd1e8' : '#ffffff')); c.position.y = .12 + k * .25; cake.add(c); } for (let k = 0; k < 6; k++) { const cd = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .16, 6), mat(pick(['#ff5c8a', '#3b82f6', '#ffcc33']))); const a = k / 6 * Math.PI * 2; cd.position.set(Math.cos(a) * .12, .86, Math.sin(a) * .12); cake.add(cd); const fl2 = new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 6), new THREE.MeshBasicMaterial({ color: '#ffcf6b' })); fl2.position.set(Math.cos(a) * .12, .96, Math.sin(a) * .12); cake.add(fl2); } cake.position.set(0, .95, -1.5); S.add(cake);
  if (forWho === 'pietro') { const car = new THREE.Group(); const bd = new THREE.Mesh(new THREE.BoxGeometry(1.2, .2, .45), mat('#e10600', { roughness: .3 })); bd.position.y = .2; car.add(bd); for (const [x, z] of [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .1, 14), mat('#111')); w.rotation.x = Math.PI / 2; w.position.set(x, .13, z); car.add(w); } const wing = new THREE.Mesh(new THREE.BoxGeometry(.1, .25, .6), mat('#111')); wing.position.set(-.6, .35, 0); car.add(wing); car.position.set(3, 0, -2.5); S.add(car); }
  S.userData.balloons = balloons; return S;
}
// ---------- motor de cutscene ----------
function csSetText(sp, txt) { const el = $('csText'); el.innerHTML = ''; if (!txt) { el.style.display = 'none'; return; } el.style.display = 'block'; const nm = sp ? speakerName(sp) : ''; if (nm) { const b = document.createElement('b'); b.textContent = nm + ': '; el.appendChild(b); } el.appendChild(document.createTextNode(txt)); }
function csBig(s) { const el = $('csBig'); if (!s) { el.style.opacity = 0; return; } el.textContent = s; el.style.opacity = 1; }
async function playCutscene(id, replay) {
  if (csOn) return;
  csOn = true; paused = true; $('cs').style.display = 'block'; csSetText(null, 'Carregando cena…'); csBig('');
  const ok = await loadThree();
  let shots;
  try { shots = ok ? CUTS[id]() : fallbackShots(id); }
  catch (e) { console.warn(e); shots = fallbackShots(id); }
  CS = { shots, i: -1, t: 0, id, replay, ok, st: 0 };
  if (ok) {
    if (!R3) { R3 = new THREE.WebGLRenderer({ canvas: $('cs3'), antialias: true }); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; R3.outputEncoding = THREE.sRGBEncoding; R3.toneMapping = THREE.ACESFilmicToneMapping; }
    R3.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R3.setSize(innerWidth, innerHeight, false);
  }
  csNext();
  let last = performance.now();
  const loop = (t) => {
    if (!csOn || !CS) return; const dt = Math.min(.05, (t - last) / 1000); last = t; CS.t += dt; CS.st += dt;
    const sh = CS.shots[CS.i]; if (sh) { if (sh.upd) sh.upd(CS.st, dt, CS.t); if (sh.auto && CS.st > sh.auto) csNext(); }
    if (CS && CS.ok && CS.scene && CS.cam) { const asp = innerWidth / innerHeight; CS.cam.aspect = asp; CS.cam.fov = asp < 1 ? Math.min(90, 45 / asp * .75) : 45; CS.cam.updateProjectionMatrix(); R3.setSize(innerWidth, innerHeight, false); R3.render(CS.scene, CS.cam); }
    else if (CS && !CS.ok) drawFallback(CS);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
function csNext() {
  if (!CS) return; const prev = CS.shots[CS.i]; if (prev && prev.minT && CS.st < prev.minT) return;
  CS.i++; CS.st = 0; const sh = CS.shots[CS.i];
  if (!sh) { endCutscene(); return; }
  if (sh.enter) sh.enter();
  csSetText(sh.sp || null, sh.txt || ''); csBig(sh.big || '');
}
$('cs').addEventListener('click', e => { if (e.target.id === 'csSkip') return; csNext(); });
$('csSkip').onclick = e => { e.stopPropagation(); endCutscene(); };
function endCutscene() {
  if (!CS) return; const c = CS; CS = null; csOn = false; $('cs').style.display = 'none'; csBig(''); paused = dlgOpen() || $('modal').style.display === 'flex';
  if (c.scene) c.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
  if (c.id === 'ending' && !c.replay && !W.after) {
    const c0 = gameClock();
    patch({ after: 1, yearOff: (W.yearOff || 0) + 5, deco: { gazebo: 1, sofa2: 1, tapete: 1, churrasqueira: 1, balanco: 1, plantas: 1 } });
    earn(1000); toast('5 anos depois... o sítio está ainda mais lindo. O sonho continua, infinito.', 6000);
    MAPS.farm && (staticCache.farm = null); goMap('farm', 22, 11, 0);
  }
  if (c.id === 'wedding') { lsSet('seenWedding_' + ME, 1); }
  sendPresence(true);
}
// fallback 2D quando o Three.js não carrega
function fallbackShots(id) { const s = CUTS_TEXT[id] || [['narr', '...']]; return s.map(([sp, txt, big]) => ({ sp, txt, big })); }
function drawFallback(c) {
  const cvs = $('cs3'); if (!cvs.__g) { cvs.__g = cvs.getContext('2d'); } const g = cvs.__g; if (!g) return; cvs.width = innerWidth; cvs.height = innerHeight;
  const gr = g.createLinearGradient(0, 0, 0, cvs.height); gr.addColorStop(0, '#5b4b9a'); gr.addColorStop(1, '#ff7a8a'); g.fillStyle = gr; g.fillRect(0, 0, cvs.width, cvs.height);
  g.save(); g.translate(cvs.width / 2, cvs.height * .7); g.scale(5, 5); drawChar(g, -14, 0, LOOKS.pietro, 0, c.t, false, HEIGHT.pietro); drawChar(g, 14, 0, LOOKS.ana, 0, c.t, false, HEIGHT.ana); g.restore();
}
