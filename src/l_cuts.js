// ===================== ROTEIROS DAS CUTSCENES =====================
function wedLooks() {
  return {
    p: Object.assign(clone(LOOKS.pietro), { top: 'terno', topC: '#1f2937', pat: 'lisa', bot: 'calca', botC: '#1f2937', shoe: 'tenis', shoeC: '#111111', hat: '' }),
    a: Object.assign(clone(LOOKS.ana), { top: 'noiva', topC: '#ffffff', pat: 'lisa', hat: '' })
  };
}
function walkAnim(ch, t, on = 1) { const u = ch.userData; u.legs[0].rotation.x = Math.sin(t * 8) * .5 * on; u.legs[1].rotation.x = -Math.sin(t * 8) * .5 * on; u.arms[0].rotation.x = -Math.sin(t * 8) * .4 * on; u.arms[1].rotation.x = Math.sin(t * 8) * .4 * on; }
function idleAnim(ch, t) { const u = ch.userData; u.head.rotation.z = Math.sin(t * 1.3) * .04; u.arms[0].rotation.x = Math.sin(t * 1.5) * .05; u.arms[1].rotation.x = -Math.sin(t * 1.5) * .05; }
function camTo(cam, p, l, k = 1) { cam.position.lerp(new THREE.Vector3(...p), k); cam.userData.look = (cam.userData.look || new THREE.Vector3(...l)).lerp(new THREE.Vector3(...l), k); cam.lookAt(cam.userData.look); }
function fireworks(S) {
  const n = 600, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [];
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const P = new THREE.Points(geo, new THREE.PointsMaterial({ size: .14, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); S.add(P);
  let k = 0; const c = new THREE.Color();
  const boom = () => { const cx = (Math.random() - .5) * 14, cy = 6 + Math.random() * 4, cz = -8 - Math.random() * 6; c.set(pick(['#ff5c8a', '#ffcc33', '#4dd2ff', '#7bd65a', '#b794f4'])); for (let i = 0; i < 100; i++) { const j = (k++) % n; pos.set([cx, cy, cz], j * 3); col.set([c.r, c.g, c.b], j * 3); const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), sp = 2 + Math.random() * 2; vel[j] = [Math.sin(b) * Math.cos(a) * sp, Math.cos(b) * sp, Math.sin(b) * Math.sin(a) * sp, 1.6]; } };
  let tm = 0;
  P.userData.upd = (dt) => { tm -= dt; if (tm <= 0) { boom(); tm = .7 + Math.random() * .6; } for (let j = 0; j < n; j++) { const v = vel[j]; if (!v) continue; v[3] -= dt; v[1] -= dt * 2.2; pos[j * 3] += v[0] * dt; pos[j * 3 + 1] += v[1] * dt; pos[j * 3 + 2] += v[2] * dt; const f = Math.max(0, v[3] / 1.6); col[j * 3] *= .985; col[j * 3 + 1] *= .985; col[j * 3 + 2] *= .985; if (v[3] <= 0) pos[j * 3 + 1] = -99; } geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; };
  return P;
}
function confetti(S, at = [0, 3, 0]) {
  const n = 400, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), v = []; const c = new THREE.Color();
  for (let i = 0; i < n; i++) { pos.set(at, i * 3); c.set(pick(['#ff5c8a', '#ffcc33', '#4dd2ff', '#7bd65a', '#b794f4', '#ffffff'])); col.set([c.r, c.g, c.b], i * 3); v.push([(Math.random() - .5) * 6, 2 + Math.random() * 4, (Math.random() - .5) * 6]); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const P = new THREE.Points(geo, new THREE.PointsMaterial({ size: .08, vertexColors: true })); S.add(P);
  P.userData.upd = dt => { for (let i = 0; i < n; i++) { v[i][1] -= dt * 4; v[i][0] *= .99; v[i][2] *= .99; pos[i * 3] += v[i][0] * dt; pos[i * 3 + 1] = Math.max(.02, pos[i * 3 + 1] + v[i][1] * dt); pos[i * 3 + 2] += v[i][2] * dt; } geo.attributes.position.needsUpdate = true; };
  return P;
}
function useScene(S) { CS.scene = S; CS.fx = []; S.traverse(o => { if (o.userData && o.userData.upd) CS.fx.push(o); }); }
function fxUpd(dt, t) { if (!CS || !CS.fx) return; for (const o of CS.fx) o.userData.upd(dt, t); }
function newCam(p, l, fov = 45) { const c = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, .05, 200); c.position.set(...p); c.userData.look = new THREE.Vector3(...l); c.lookAt(c.userData.look); CS.cam = c; return c; }

const CUTS = {
  wedding() {
    const { p: pl, a: al } = wedLooks();
    const S = buildChurch3D(); const P = char3D(pl, HEIGHT.pietro), A = char3D(al, HEIGHT.ana), PR = char3D(Object.assign({}, DEFLOOK.pietro, NPCS.padre.look, { top: 'terno', topC: '#f4f1ea' }), 1.05);
    P.position.set(.55, .4, -8.7); A.position.set(0, 0, 11); A.rotation.y = Math.PI; PR.position.set(0, .4, -10.6); S.add(P, A, PR);
    const petals = petalSystem(S, 260, ['#ffffff', '#ffd1e8', '#ff9ecf'], [8, 7, 8]); petals.position.z = -6;
    let kissing = 0, conf = null;
    const base = (st, dt, t) => { fxUpd(dt, t); idleAnim(P, t); idleAnim(PR, t + 1); if (!A.userData.walking) idleAnim(A, t + 2); };
    const walkTo = (st, dt) => { const k = Math.min(1, st / 9); A.userData.walking = k < 1; A.position.z = lerp(11, -8.7, k); A.position.x = lerp(0, -.55, Math.max(0, (k - .85) / .15)); A.position.y = A.position.z < -7.9 ? .4 : 0; A.rotation.y = k < 1 ? Math.PI : lerp(A.rotation.y, 0, .1); walkAnim(A, st, k < 1 ? 1 : 0); if (k >= 1) { A.rotation.y = lerp(A.rotation.y, 0, .1); } };
    return [
      { enter: () => { useScene(S); newCam([0, 7, 16], [0, 1.5, 0]); }, big: '2030', auto: 3, upd: (st, dt, t) => { base(st, dt, t); camTo(CS.cam, [0, 5, 13], [0, 1.5, -4], .01); } },
      { sp: 'narr', txt: 'Vila Aurora, 2030. Uma igrejinha cheia de flores, e um noivo loiro e alto que não para de arrumar a gravata.', upd: (st, dt, t) => { base(st, dt, t); P.userData.arms[1].rotation.x = -1.2 + Math.sin(t * 6) * .2; camTo(CS.cam, [1.8, 2.1, -5.6], [.55, 1.6, -8.7], .02); } },
      { sp: 'narr', txt: 'As portas se abrem. Ana Julia entra, de óculos, cachos e véu. O Neco esquece como se respira.', minT: 1, upd: (st, dt, t) => { base(st, dt, t); P.userData.arms[1].rotation.x = lerp(P.userData.arms[1].rotation.x, 0, .05); walkTo(st, dt); const z = A.position.z; camTo(CS.cam, [2.2, 1.8, z - 3.4], [A.position.x, 1.2, z], .05); } },
      { sp: 'pietro', txt: '(baixinho) Piquituxa... você tá linda demais.', upd: (st, dt, t) => { base(st, dt, t); walkTo(9 + st, dt); camTo(CS.cam, [.9, 1.75, -6.6], [.55, 1.7, -8.7], .05); } },
      { sp: 'ana', txt: 'Para, Neco, senão eu choro antes da hora.', upd: (st, dt, t) => { base(st, dt, t); walkTo(10 + st, dt); camTo(CS.cam, [-.9, 1.5, -6.7], [-.55, 1.45, -8.7], .05); } },
      { sp: 'padre', txt: 'Pietro, você aceita a Ana Julia como sua esposa, na alegria e na tristeza, no churrasco e na comida japonesa?', upd: (st, dt, t) => { base(st, dt, t); camTo(CS.cam, [0, 2.2, -5], [0, 1.4, -9.8], .04); } },
      { sp: 'pietro', txt: 'Aceito. Prometo te fazer surpresa todo 8 de janeiro, dividir a última picanha e esperar você acordar, mesmo você dormindo mais que eu.', upd: (st, dt, t) => { base(st, dt, t); camTo(CS.cam, [1.2, 1.9, -6.9], [.3, 1.6, -8.7], .04); } },
      { sp: 'ana', txt: 'Aceito. Prometo assistir F1 com você mesmo sem entender as bandeiras, ir à missa de mãos dadas e te amar em todos os sonhos.', upd: (st, dt, t) => { base(st, dt, t); camTo(CS.cam, [-1.2, 1.7, -6.9], [-.3, 1.4, -8.7], .04); } },
      { sp: 'padre', txt: 'Então, pelo poder de Deus, eu vos declaro marido e mulher! Pode beijar a noiva!', upd: (st, dt, t) => { base(st, dt, t); camTo(CS.cam, [0, 2.4, -5.4], [0, 1.4, -9], .04); } },
      { big: 'Sim!', auto: 5, enter: () => { conf = confetti(S, [0, 4, -8.5]); CS.fx.push(conf); }, upd: (st, dt, t) => { fxUpd(dt, t); const k = Math.min(1, st / 1.5); P.rotation.y = lerp(0, -Math.PI / 2, k); A.rotation.y = lerp(0, Math.PI / 2, k); P.position.x = lerp(.55, .3, k); A.position.x = lerp(-.55, -.28, k); P.userData.head.rotation.x = A.userData.head.rotation.x = 0; P.userData.head.rotation.z = -.15 * k; A.userData.head.rotation.z = .12 * k; camTo(CS.cam, [0, 1.9, -6.3], [0, 1.55, -8.7], .05); } },
      { sp: 'narr', txt: 'Arroz, pétalas e muito aplauso. Até o Paçoca, de gravatinha, latiu na hora certa.', upd: (st, dt, t) => { fxUpd(dt, t); camTo(CS.cam, [0, 4, -2], [0, 1.2, -8.7], .02); } },
      { enter: () => { const F = buildFarm3D(false); const p2 = char3D(pl, HEIGHT.pietro), a2 = char3D(al, HEIGHT.ana), d = dog3D('caramelo'); p2.position.set(.4, 0, 1); a2.position.set(-.4, 0, 1); d.position.set(1.2, 0, 1.6); d.rotation.y = -Math.PI / 2; F.add(p2, a2, d); petalSystem(F, 200, ['#ffffff', '#ffd1e8', '#ffcc33'], [12, 8, 12]); useScene(F); CS.wP = p2; CS.wA = a2; CS.dog = d; newCam([0, 3, 9], [0, 1.2, 0]); }, big: 'Sítio Sonho Nosso', sp: 'narr', txt: 'E assim começou a vida dos dois no sítio. Será que foi um sonho? Só o tempo vai dizer.', upd: (st, dt, t) => { fxUpd(dt, t); idleAnim(CS.wP, t); idleAnim(CS.wA, t + 1); CS.dog.userData.tail.rotation.x = Math.sin(t * 14) * .6; const a = st * .12; camTo(CS.cam, [Math.sin(a) * 9, 3.4, Math.cos(a) * 9 + 1], [0, 1.2, 0], 1); } }
    ];
  },
  ending() {
    const SR = sceneBase('#0b1433'); SR.add(new THREE.HemisphereLight('#7a8ad0', '#1b1030', .5));
    const moonL = new THREE.DirectionalLight('#9fb4ff', .6); moonL.position.set(-3, 6, 4); moonL.castShadow = true; SR.add(moonL);
    const room = buildRoom3D('#f9c6d0', -1); SR.add(room);
    const lay = (L, h) => { const c = char3D(L, h); c.rotation.x = -Math.PI / 2; return c; };
    const P = lay(LOOKS.pietro, HEIGHT.pietro), A = lay(LOOKS.ana, HEIGHT.ana); P.position.set(-1.55, .72, -.3); A.position.set(-.85, .72, -.3); SR.add(P, A);
    // dois quartos reais
    const S2 = sceneBase('#05070f'); const hemi = new THREE.HemisphereLight('#7a8ad0', '#1b1030', .45); S2.add(hemi);
    const sun = new THREE.DirectionalLight('#9fb4ff', .5); sun.position.set(0, 8, 6); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); S2.add(sun);
    const rL = buildRoom3D('#cfe8f3', -1), rR = buildRoom3D('#fde2ec', 1); rL.position.x = -3.4; rR.position.x = 3.4; S2.add(rL, rR);
    const gap = new THREE.Mesh(new THREE.BoxGeometry(.6, 4.2, 6.4), mat('#1b2238')); gap.position.set(0, 2.1, 0); S2.add(gap);
    const city = new THREE.Mesh(new THREE.PlaneGeometry(.5, 1.6), new THREE.MeshBasicMaterial({ map: textTex(['···'], 64, 256, '#1b2238', '#ffcc33') })); city.position.set(0, 2.2, 3.25); S2.add(city);
    const P2 = lay(LOOKS.pietro, HEIGHT.pietro), A2 = lay(LOOKS.ana, HEIGHT.ana);
    P2.position.set(-3.4 - 1.2, .72, -.35); A2.position.set(3.4 + 1.2, .72, -.35); S2.add(P2, A2);
    const sunrise = (k) => { sun.color.set('#9fb4ff').lerp(new THREE.Color('#ffb36b'), k); sun.intensity = .5 + k * .9; hemi.intensity = .45 + k * .45; S2.background.set('#05070f').lerp(new THREE.Color('#2a1a3a'), k); for (const r of [rL, rR]) { r.userData.win.material.color.set('#1b2a5a').lerp(new THREE.Color('#ffc58a'), k); r.userData.moon.visible = k < .5; } };
    const sitUp = (k) => { P2.rotation.x = lerp(-Math.PI / 2, -.25, k); A2.rotation.x = lerp(-Math.PI / 2, -.25, k); P2.position.y = A2.position.y = lerp(.72, .62, k); P2.position.z = A2.position.z = lerp(-.35, -1.75, k); };
    // agora
    const { p: pl, a: al } = { p: clone(LOOKS.pietro), a: clone(LOOKS.ana) };
    let sun0 = 0, sit = 0;
    const white = sceneBase('#fffaf2');
    return [
      { enter: () => { useScene(SR); newCam([1.5, 2.6, 1.8], [-1.2, .8, -2.1]); }, sp: 'narr', txt: 'Naquela noite, os dois deitaram juntinhos na cama do sítio. O gato tinha razão: estava na hora.', upd: (st, dt, t) => { camTo(CS.cam, [.6, 2.6, 2.2], [-1.2, .8, -1.2], .01); room.userData.glow.intensity = .4 + Math.sin(t * 3) * .1; } },
      { sp: 'pietro', txt: 'Boa noite, Piquituxa.', upd: (st) => { camTo(CS.cam, [-.6, 1.9, .9], [-1.5, .85, -1.2], .03); } },
      { sp: 'ana', txt: 'Boa noite, Neco. Me acorda se você sumir.', upd: (st) => { camTo(CS.cam, [-.2, 1.9, .9], [-.9, .85, -1.2], .03); } },
      { big: '...', auto: 2.5, minT: 1, enter: () => { useScene(white); }, upd: () => { } },
      { enter: () => { useScene(S2); newCam([0, 6, 9], [0, 1, -1]); }, sp: 'narr', txt: 'Dois quartos. Duas casas. Uma chamada de vídeo que ficou aberta a noite inteira.', upd: (st, dt, t) => { camTo(CS.cam, [0, 4.5, 7.5], [0, 1, -1.2], .01); } },
      { sp: 'narr', txt: 'Em ligação: 7 horas e 42 minutos. Eles dormiram juntos, cada um no seu travesseiro.', upd: (st, dt, t) => { camTo(CS.cam, [-4.8, 1.3, -1.4], [-4.6, .56, -2], .03); rL.userData.glow.intensity = .5 + Math.sin(t * 4) * .2; } },
      { sp: 'narr', txt: 'E então, o sol.', auto: 4, upd: (st, dt) => { sun0 = Math.min(1, sun0 + dt * .3); sunrise(sun0); camTo(CS.cam, [0, 3.2, 6], [0, 1, -1.5], .02); } },
      { sp: 'pietro', txt: '...Piquituxa? Você tá aí?', upd: (st, dt) => { sun0 = Math.min(1, sun0 + dt * .3); sunrise(sun0); sit = Math.min(1, sit + dt * .7); P2.rotation.x = lerp(-Math.PI / 2, -Math.PI / 2 + .55, sit); camTo(CS.cam, [-3.4, 1.9, 1.2], [-4.6, 1.1, -1.2], .04); } },
      { sp: 'ana', txt: 'Tô... Neco, eu sonhei com a gente. Numa fazenda.', upd: (st, dt) => { sit = 1; const k = Math.min(1, st * .8); A2.rotation.x = lerp(-Math.PI / 2, -Math.PI / 2 + .55, k); camTo(CS.cam, [3.4, 1.8, 1.2], [4.6, 1.0, -1.2], .04); } },
      { sp: 'pietro', txt: 'Com um cachorro caramelo? E um gato que falava?', upd: () => { camTo(CS.cam, [-3.4, 1.9, 1.2], [-4.6, 1.1, -1.2], .04); } },
      { sp: 'ana', txt: 'E a gente se casando num altar cheio de flores... e você me chamando de Piquituxa no meio da missa.', upd: () => { camTo(CS.cam, [3.4, 1.8, 1.2], [4.6, 1.0, -1.2], .04); } },
      { sp: 'pietro', txt: 'A gente sonhou o mesmo sonho.', upd: () => { camTo(CS.cam, [0, 3, 6], [0, 1, -1.5], .03); } },
      { sp: 'ana', txt: 'Então não foi só um sonho. Foi um plano.', upd: () => { camTo(CS.cam, [0, 2.6, 4.5], [0, 1, -1.5], .02); } },
      { big: 'Isso é o agora.', auto: 5, minT: 2, enter: () => { useScene(white); $('csBig').style.color = '#3a2a4a'; $('csBig').style.textShadow = 'none'; } },
      { big: '5 anos depois...', auto: 3.5, minT: 1.5, enter: () => { $('csBig').style.color = ''; $('csBig').style.textShadow = ''; useScene(sceneBase('#0b0b14')); } },
      { enter: () => { const F = buildFarm3D(true); const p3 = char3D(pl, HEIGHT.pietro), a3 = char3D(al, HEIGHT.ana); p3.position.set(.4, 0, 1.5); a3.position.set(-.4, 0, 1.5); F.add(p3, a3); let i = 0; for (const k in W.dogs) { const d = dog3D(W.dogs[k].breed); d.position.set(1.3 + i * .7, 0, 2 + (i % 2) * .5); d.rotation.y = -Math.PI / 2 + .3; F.add(d); i++; if (i > 4) break; } fireworks(F); useScene(F); CS.wP = p3; CS.wA = a3; newCam([0, 3, 10], [0, 1.4, 0]); F.background.set('#1b1640'); }, sp: 'narr', txt: 'O sítio existe. E é ainda melhor do que no sonho.', upd: (st, dt, t) => { fxUpd(dt, t); idleAnim(CS.wP, t); idleAnim(CS.wA, t + 1); CS.scene.traverse(o => { if (o.userData && o.userData.tail) o.userData.tail.rotation.x = Math.sin(t * 14) * .6; }); const a = st * .1; camTo(CS.cam, [Math.sin(a) * 11, 4, Math.cos(a) * 11 + 1.5], [0, 1.4, 0], 1); } },
      { sp: 'narr', txt: 'Agora a vida no Sítio Sonho Nosso não tem fim: novas missões todo dia, novas viagens, novos sonhos. Continua...', upd: (st, dt, t) => { fxUpd(dt, t); idleAnim(CS.wP, t); idleAnim(CS.wA, t + 1); const a = -.6 + st * .06; camTo(CS.cam, [Math.sin(a) * 11, 4, Math.cos(a) * 11 + 1.5], [0, 1.4, 0], 1); } }
    ];
  },
  partyAna() { return partyShots('ana'); },
  partyPi() { return partyShots('pietro'); },
  vows() {
    const S = buildChurch3D(); S.background.set('#ff9a6b');
    const P = char3D(LOOKS.pietro, HEIGHT.pietro), A = char3D(LOOKS.ana, HEIGHT.ana), PR = char3D(Object.assign({}, DEFLOOK.pietro, NPCS.padre.look), 1.05);
    P.position.set(.5, .4, -8.7); A.position.set(-.5, .4, -8.7); PR.position.set(0, .4, -10.6); S.add(P, A, PR); petalSystem(S, 200, ['#ffffff', '#ffd1e8'], [6, 6, 6]).position.z = -8;
    const up = (st, dt, t) => { fxUpd(dt, t); idleAnim(P, t); idleAnim(A, t + 1); };
    return [
      { enter: () => { useScene(S); newCam([0, 2.2, -4.5], [0, 1.4, -9]); }, sp: 'padre', txt: 'Cinco anos depois, cá estão vocês de novo. Querem renovar os votos?', upd: up },
      { sp: 'pietro', txt: 'Quero. Eu escolheria você em qualquer sonho e em qualquer agora.', upd: (st, dt, t) => { up(st, dt, t); camTo(CS.cam, [1.1, 1.9, -6.9], [.3, 1.6, -8.7], .04); } },
      { sp: 'ana', txt: 'E eu escolheria você até acordada. Principalmente acordada.', upd: (st, dt, t) => { up(st, dt, t); camTo(CS.cam, [-1.1, 1.7, -6.9], [-.3, 1.4, -8.7], .04); } },
      { big: 'Para sempre.', auto: 4, enter: () => { CS.fx.push(confetti(S, [0, 4, -8.5])); }, upd: (st, dt, t) => { up(st, dt, t); camTo(CS.cam, [0, 2.5, -5], [0, 1.4, -8.7], .03); } }
    ];
  }
};
function partyShots(who) {
  const S = buildParty3D(who);
  const other = who === 'ana' ? 'pietro' : 'ana';
  const B = char3D(LOOKS[who], HEIGHT[who]), O = char3D(LOOKS[other], HEIGHT[other]);
  B.position.set(0, 0, 4); B.rotation.y = Math.PI; O.position.set(.9, 0, -.6);
  S.add(B, O);
  const gs = ['cida', 'lucia', 'ze', 'marcos', 'tico', 'vale'].map((k, i) => { const g = char3D(Object.assign({}, DEFLOOK.pietro, NPCS[k].look, { hat: 'gorro' }), NPCS[k].s); g.position.set(-3.5 + i * 1.4, 0, -2.4 + (i % 2) * .5); S.add(g); return g; });
  const bal = S.userData.balloons;
  const up = (st, dt, t) => { fxUpd(dt, t); idleAnim(O, t); gs.forEach((g, i) => idleAnim(g, t + i)); bal.forEach((b, i) => b.position.y += Math.sin(t * 1.5 + i) * .002); };
  const lines = who === 'ana' ? [
    ['narr', 'A Piquituxa entra na sala achando que é um dia comum...'],
    ['ana', 'NECO! Você fez isso tudo?!'],
    ['pietro', 'Combinei com a vila inteira. A Dona Cida guardou segredo, acredita?'],
    ['cida', 'Quase contei três vezes!'],
    ['ze', 'E tem Pão, carne e queijo pra todo mundo!'],
    ['pietro', 'Feliz aniversário, Piquituxa. Faz um pedido.'],
    ['ana', 'Eu já tenho tudo que eu pedi. Mas aceito o bolo.']
  ] : [
    ['narr', 'O Neco entra na sala sentindo cheiro de churrasco...'],
    ['pietro', 'Piquituxa... isso é um carro de F1 na nossa sala?!'],
    ['ana', 'De brinquedo, calma! Mas a camisa é oficial.'],
    ['marcos', 'Parabéns, Pietro! Depois tem pelada na quadra!'],
    ['ana', 'Feliz aniversário, meu engenheiro. Faz um pedido.'],
    ['pietro', 'Pedido feito: mais mil aniversários com você.']
  ];
  const shots = [
    { enter: () => { useScene(S); newCam([0, 2.4, 7.5], [0, 1.2, 2]); }, sp: lines[0][0], txt: lines[0][1], upd: (st, dt, t) => { up(st, dt, t); const k = Math.min(1, st / 4); B.position.z = lerp(4, 1.4, k); walkAnim(B, st, k < 1 ? 1 : 0); camTo(CS.cam, [0, 2.2, 6.5], [0, 1.2, B.position.z], .05); } },
    { big: 'SURPRESAAA!', auto: 3, enter: () => { CS.fx.push(confetti(S, [0, 3.5, 0])); B.position.z = 1.4; }, upd: (st, dt, t) => { up(st, dt, t); B.rotation.y = lerp(B.rotation.y, 0, .08); B.position.y = Math.abs(Math.sin(st * 6)) * .15 * Math.max(0, 1 - st / 2); gs.forEach((g, i) => { g.userData.arms[0].rotation.z = -2.6; g.userData.arms[1].rotation.z = 2.6; g.position.y = Math.abs(Math.sin(st * 8 + i)) * .12; }); camTo(CS.cam, [0, 2.8, 6.5], [0, 1.2, -.5], .05); } }
  ];
  for (let i = 1; i < lines.length; i++) shots.push({ sp: lines[i][0], txt: lines[i][1], upd: (st, dt, t) => { up(st, dt, t); B.rotation.y = lerp(B.rotation.y, 0, .1); const tgt = lines[i][0] === who ? B : lines[i][0] === other ? O : null; if (tgt) camTo(CS.cam, [tgt.position.x * .5, 1.8, tgt.position.z + 3], [tgt.position.x, 1.3, tgt.position.z], .05); else camTo(CS.cam, [0, 2.6, 6], [0, 1.2, -1.5], .04); } });
  shots.push({ big: 'Parabéns!', auto: 4, enter: () => { fireworks(S); useScene(S); }, upd: (st, dt, t) => { up(st, dt, t); camTo(CS.cam, [0, 2.4, 5], [0, 1.4, -1.5], .03); } });
  return shots;
}
const CUTS_TEXT = {
  wedding: [['narr', '', '2030'], ['narr', 'Vila Aurora, 2030. Uma igrejinha cheia de flores.'], ['pietro', 'Piquituxa... você tá linda demais.'], ['ana', 'Para, Neco, senão eu choro antes da hora.'], ['padre', 'Eu vos declaro marido e mulher!'], ['narr', 'E assim começou a vida no Sítio Sonho Nosso.']],
  ending: [['narr', 'Naquela noite, os dois dormiram juntos no sítio.'], ['narr', 'Dois quartos. Uma ligação aberta a noite inteira.'], ['pietro', '...Piquituxa? Você tá aí?'], ['ana', 'Tô. Eu sonhei com a gente numa fazenda.'], ['pietro', 'A gente sonhou o mesmo sonho.'], ['narr', '', 'Isso é o agora.'], ['narr', '', '5 anos depois...'], ['narr', 'O sítio existe. E é ainda melhor do que no sonho.']],
  partyAna: [['narr', '', 'SURPRESA!'], ['ana', 'NECO! Você fez isso tudo?!'], ['pietro', 'Feliz aniversário, Piquituxa.']],
  partyPi: [['narr', '', 'SURPRESA!'], ['pietro', 'Isso é um carro de F1 na sala?!'], ['ana', 'Feliz aniversário, meu engenheiro.']],
  vows: [['padre', 'Querem renovar os votos?'], ['pietro', 'Em qualquer sonho e em qualquer agora.'], ['ana', 'Principalmente acordada.']]
};
