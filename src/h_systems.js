// ===================== SISTEMAS DO JOGO =====================
function itemBtn(key, n, extra = '') { return `<div class="it"><div class="top"><canvas data-ic="${key}"></canvas><div><b>${esc(IT[key].n)}</b><br><small>${n !== undefined ? 'Você tem ' + n : ''}</small></div></div>${extra}</div>`; }
function paintIcons(root) { root.querySelectorAll('canvas[data-ic]').forEach(c => { const k = c.dataset.ic, src = iconCanvas(k, 40); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); }); }

// ---------- horta ----------
function plotAct(i) {
  const p = W.plots['p' + i];
  if (i >= plotsUnlocked()) { toast('Esse canteiro libera no nível ' + plotLevel(i) + '.'); return; }
  if (p && p.c) {
    const C = CROPS[p.c], left = C.t * cropSpeed() - (now() - p.t) / 1000;
    if (left > 0) { toast(IT[p.c].n + ': pronto em ' + fmtT(left)); return; }
    const crop = p.c, n = 1 + (hash(i, Math.floor(p.t / 1000)) < .25 ? 1 : 0) + (W.after ? 1 : 0);
    const gold = hash(i, Math.floor(p.t / 1000), 9) < .08; const nn = n + (gold ? 2 : 0);
    patch({ plots: { ['p' + i]: { c: '', t: 0 } } }); invAdd(crop, nn); addXp(C.xp + (gold ? 10 : 0)); sfx(gold ? 'win' : 'harvest');
    if (gold) { floatText('★ Colheita de ouro! +' + nn + ' ' + IT[crop].n, '#ffd54f'); burst(tc(5 + i % 9), tc(14 + Math.floor(i / 9)) - 10, 'conf', 22); stat('gold'); } else
    floatText('+' + n + ' ' + IT[crop].n, '#b5f5a0'); burst(tc(5 + i % 9), tc(14 + Math.floor(i / 9)), 'spark', 6);
    for (let k = 0; k < n; k++) ev('harvest', { it: crop });
    return;
  }
  // escolher semente
  const opts = Object.keys(CROPS).filter(k => CROPS[k].lvl <= level());
  const have = opts.filter(k => seedN(k) > 0);
  if (!have.length) { toast('Sem sementes! Compre no Mercado da Cida, na vila.'); return; }
  const b = openModal('Plantar no canteiro', `<p style="margin-top:0">Escolha a semente. Dica: segure o botão "Plantar em todos" pra encher os canteiros vazios.</p><div class="grid">${have.map(k => itemBtn(k, seedN(k) + ' sementes', `<small>Cresce em ${fmtT(CROPS[k].t)}</small><div class="row"><button class="pri" data-p="${k}">Plantar</button><button data-all="${k}">Plantar em todos</button></div>`)).join('')}</div>`);
  paintIcons(b);
  b.querySelectorAll('[data-p]').forEach(x => x.onclick = () => { plant(i, x.dataset.p); closeModal(); });
  b.querySelectorAll('[data-all]').forEach(x => x.onclick = () => { const k = x.dataset.all; let c = 0; for (let j = 0; j < plotsUnlocked() && seedN(k) > 0; j++) { const q = W.plots['p' + j]; if (!q || !q.c) { plant(j, k, true); c++; } } toast('Plantou ' + c + ' de ' + IT[k].n); closeModal(); });
}
function plant(i, k, quiet) { seedAdd(k, -1); patch({ plots: { ['p' + i]: { c: k, t: now(), by: ME } } }); if (!quiet) sfx('plant'); ev('plant', { it: k }); }

// ---------- animais ----------
const ANIM = { chick: { t: 240, it: 'ovo', n: 3, ev: 'eggs', label: 'ovos' }, cow: { t: 420, it: 'leite', n: 2, ev: 'milk', label: 'leite' } };
function animalReady(k) { return W && now() - (W.animals[k].t || 0) >= ANIM[k].t * animSpeed() * 1000; }
function collectAnimal(k) {
  if (k === 'chick' && W.done.t_2 && !W.done.t_3) { ev('pet', {}); if (W.done.t_3) placeDogs(); else toast('O Paçoca está aqui, tremendo! Chame ' + CH[CH[ME].other].name + ' pra encontrarem ele juntos.'); return; }
  const A = ANIM[k];
  if (!animalReady(k)) { toast('Volte em ' + fmtT(A.t * animSpeed() - (now() - W.animals[k].t) / 1000) + ' pra pegar ' + A.label + '.'); return; }
  const n = A.n + (level() >= 6 ? 1 : 0) + (W.after ? 2 : 0);
  patch({ animals: { [k]: { t: now() } } }); invAdd(A.it, n); addXp(3); sfx('harvest'); floatText('+' + n + ' ' + IT[A.it].n, '#fff'); ev(A.ev, {});
}

// ---------- mochila ----------
function openInventory() {
  tutEv('inv');
  const inv = W.inv[ME] || {}, keys = Object.keys(inv).filter(k => inv[k] > 0 && IT[k]);
  const seeds = Object.keys(W.seeds[ME] || {}).filter(k => seedN(k) > 0);
  let h = keys.length ? `<div class="grid">${keys.map(k => itemBtn(k, inv[k], `<div class="row"><button data-g="${k}">Dar pra ${CH[CH[ME].other].name}</button>${IT[k].food ? `<button data-e="${k}">Comer</button>` : ''}</div>`)).join('')}</div>` : '<p>Mochila vazia. Colha, pesque, cozinhe ou compre na vila.</p>';
  h += `<h3>Sementes</h3>` + (seeds.length ? `<div class="grid">${seeds.map(k => itemBtn(k, seedN(k) + ' sementes')).join('')}</div>` : '<p>Nenhuma semente.</p>');
  const souv = Object.keys(W.souv || {}); if (souv.length) h += `<h3>Lembranças de viagem</h3><p>${souv.map(esc).join(' · ')}</p>`;
  const b = openModal('Mochila de ' + CH[ME].name, h); paintIcons(b);
  b.querySelectorAll('[data-g]').forEach(x => x.onclick = () => giftFlow(x.dataset.g));
  b.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { invAdd(x.dataset.e, -1); addXp(2); toast('Hmm, que delícia!'); closeModal(); });
}
// ---------- presentes ----------
function giftFlow(k) {
  const o = CH[ME].other;
  const b = openModal('Presente pra ' + CH[o].name, `<div class="row">${itemBtn(k, invN(k))}</div><p>Escreva um bilhete (opcional):</p><input id="gnote" maxlength="140" style="width:100%" placeholder="Pra minha ${esc(CH[o].name)}..."><div class="row" style="margin-top:10px"><button class="pri" id="gsend">${partnerNear(3) ? 'Entregar na mão' : 'Deixar na caixa de correio'}</button></div>`);
  paintIcons(b);
  $('gsend').onclick = async () => {
    const note = $('gnote').value.trim().slice(0, 140);
    if (invN(k) <= 0) return;
    invAdd(k, -1);
    const ok = await sendGift({ from: ME, to: o, item: k, note, t: now(), opened: 0 });
    if (!ok) { invAdd(k, 1); return; }
    const love = LOVES[o].includes(k); addXp(love ? 15 : 6); sfx('gift'); burst(player.x, player.y - 40, 'heart', love ? 14 : 6);
    toast(love ? CH[o].name + ' vai amar isso!' : 'Presente enviado!');
    ev('gift', { it: k, to: o }); closeModal();
  };
}
function writeNote() {
  const o = CH[ME].other;
  openModal('Bilhete de amor', `<p>Escreva um bilhete pra ${esc(CH[o].name)}. Ele chega na caixa de correio.</p><textarea id="bn" maxlength="200" rows="4" style="width:100%;font:inherit;font-size:16px;border-radius:10px;padding:8px"></textarea><div class="row" style="margin-top:8px"><button class="pri" id="bsend">Enviar</button></div>`);
  $('bsend').onclick = async () => { const note = $('bn').value.trim().slice(0, 200); if (!note) return; const ok = await sendGift({ from: ME, to: o, item: 'bilhete', note, t: now(), opened: 0 }); if (ok) { addXp(8); sfx('gift'); toast('Bilhete enviado!'); ev('gift', { it: 'bilhete', to: o }); closeModal(); } };
}
function openMailbox() {
  const mine = GIFTS.filter(g => g.to === ME).slice(0, 30);
  let h = `<div class="row"><button class="pri" id="mbNote">Escrever bilhete pra ${esc(CH[CH[ME].other].name)}</button></div>`;
  h += mine.length ? mine.map(g => `<div class="ms ${g.opened ? 'done' : ''}"><div class="row"><canvas data-ic="${IT[g.item] ? g.item : 'bilhete'}"></canvas><div><b>${esc(IT[g.item] ? IT[g.item].n : 'Presente')}</b> de ${esc(CH[g.from] ? CH[g.from].name : '?')}<br>${g.note ? '<i>"' + esc(g.note) + '"</i>' : ''}</div></div>${g.opened ? '' : `<button data-o="${esc(g.id)}" style="margin-top:6px">Abrir</button>`}</div>`).join('') : '<p>Nada na caixa ainda.</p>';
  const b = openModal('Caixa de correio', h); paintIcons(b);
  $('mbNote').onclick = writeNote;
  b.querySelectorAll('[data-o]').forEach(x => x.onclick = async () => { const g = GIFTS.find(q => q.id === x.dataset.o); if (!g || g.opened) return; await openGift(g); if (g.item !== 'bilhete' && IT[g.item]) invAdd(g.item, 1); addXp(LOVES[ME].includes(g.item) ? 10 : 4); sfx('gift'); burst(player.x, player.y - 40, 'heart', 12); say([[ME, g.item === 'bilhete' ? 'Um bilhete do ' + (ME === 'ana' ? 'Neco' : 'da Piquituxa') + '... "' + (g.note || '') + '"' : (LOVES[ME].includes(g.item) ? 'AAAH, ' + IT[g.item].n + '! Eu amo!' : 'Que fofo, ' + IT[g.item].n + '!') + (g.note ? ' E tem bilhete: "' + g.note + '"' : '')]]); closeModal(); });
}

// ---------- vendas ----------
function openSell() {
  const inv = W.inv[ME] || {}, keys = Object.keys(inv).filter(k => inv[k] > 0 && IT[k] && IT[k].p > 0);
  const b = openModal('Caixa de vendas', keys.length ? `<p style="margin-top:0">O caminhão passa e paga na hora.</p><div class="grid">${keys.map(k => itemBtn(k, inv[k], `<small>R$ ${IT[k].p} cada</small><div class="row"><button data-s1="${k}">Vender 1</button><button class="pri" data-sa="${k}">Vender tudo</button></div>`)).join('')}</div>` : '<p>Nada pra vender agora.</p>');
  paintIcons(b);
  const sell = (k, n) => { n = Math.min(n, invN(k)); if (!n) return; invAdd(k, -n); earn(IT[k].p * n); addXp(Math.ceil(n / 2)); sfx('coin'); for (let i = 0; i < n; i++) ev('sell', { it: k }); openSell(); };
  b.querySelectorAll('[data-s1]').forEach(x => x.onclick = () => sell(x.dataset.s1, 1));
  b.querySelectorAll('[data-sa]').forEach(x => x.onclick = () => sell(x.dataset.sa, 999));
}

// ---------- lojas ----------
function shopList(id) {
  const c = gameClock(), L = level();
  const seed = k => ({ k, n: 'Semente de ' + IT[k].n, price: CROPS[k].seed, lvl: CROPS[k].lvl, buy: () => seedAdd(k, 1), ic: k, bulk: 1 });
  const item = (k, lvl = 1) => ({ k, n: IT[k].n, price: IT[k].b, lvl, buy: () => invAdd(k, 1), ic: k, bulk: 1 });
  switch (id) {
    case 'mercado': return [...Object.keys(CROPS).filter(k => k !== 'rosa' && k !== 'girassol').map(seed), item('carne'), item('pao'), item('alga'), item('chocolate'), ...(c.m === 11 ? [item('peru')] : []), item('petisco'), item('muda_laranja', 2), item('muda_manga', 4), item('muda_jabuticaba', 6)];
    case 'flores': return [seed('girassol'), seed('rosa'), item('buque')];
    case 'lanche': return [item('paocq'), item('melt'), item('pipoca' in IT && IT.pipoca.b ? 'pipoca' : 'melt')].filter((v, i, a) => a.findIndex(x => x.k === v.k) === i);
    case 'sushi': return [item('sushi')];
    case 'boutique': return [item('camisaf1'), item('perfume'), item('livro'), item('livrodir'), item('controle'), item('bola'), item('bolavolei'),
      ...TOPS.filter(x => x.c).map(x => ({ k: 'top_' + x.id, n: x.n, price: x.c, lvl: 1, own: 'top_' + x.id })),
      ...BOTS.filter(x => x.c).map(x => ({ k: 'bot_' + x.id, n: x.n, price: x.c, lvl: 1, own: 'bot_' + x.id })),
      ...SHOES.filter(x => x.c).map(x => ({ k: 'shoe_' + x.id, n: x.n, price: x.c, lvl: 1, own: 'shoe_' + x.id })),
      ...HATS.filter(x => x.c).map(x => ({ k: 'hat_' + x.id, n: x.n, price: x.c, lvl: 1, own: 'hat_' + x.id }))];
    case 'salao': return [item('maquiagem')];
    case 'decor': return DECOR.filter(d => d.month === undefined || d.month === c.m || d.month === (c.m + 11) % 12).map(d => ({ k: 'deco_' + d.id, n: d.n, price: d.cost, lvl: d.lvl, deco: d.id }));
    case 'pet': return BREEDS.filter(b => b.cost).map(b => ({ k: 'dog_' + b.id, n: 'Adotar: ' + b.n, price: b.cost, lvl: b.lvl, dog: b.id })).concat([item('petisco')]);
    case 'cinema': return [];
    case 'galeria': return [];
  }
  return [];
}
const SHOPTALK = { mercado: ['cida', 'Bom dia! Sementes fresquinhas e tudo pra cozinha.'], flores: ['neide', 'Flor é a forma mais bonita de dizer "pensei em você".'], lanche: ['ze', 'O Pão, carne e queijo tá saindo quentinho!'], sushi: ['hana', 'Irasshaimase! Sushi fresco do dia.'], boutique: ['lucia', 'Roupa nova, vida nova! Tudo que comprar fica no guarda-roupa.'], salao: ['lucia', 'Senta aqui que hoje a gente arrasa no visual!'], decor: ['cida', 'Deixa a casa com a cara de vocês.'], pet: ['tico', 'Eles estão loucos por uma família!'] };
function openShop(id) {
  if (id === 'cinema') return cinemaAct();
  if (id === 'galeria') return openGallery();
  if (id === 'salao') return openSalon();
  if (id === 'academia') return gymAct();
  const s = SHOPS.find(x => x.id === id), list = shopList(id), L = level();
  const owned = OWNED[ME] || {};
  let h = SHOPTALK[id] ? `<p style="margin-top:0"><b>${esc(NPCS[SHOPTALK[id][0]].n)}:</b> ${esc(SHOPTALK[id][1])}</p>` : '';
  h += `<p>Saldo do casal: <b style="color:var(--acc)">R$ ${money()}</b></p><div class="grid">`;
  list.forEach((it, i) => {
    const locked = it.lvl > L, has = (it.own && owned[it.own]) || (it.deco && W.deco[it.deco]);
    h += `<div class="it"><div class="top">${it.ic ? `<canvas data-ic="${it.ic}"></canvas>` : ''}<div><b>${esc(it.n)}</b><br><small>${locked ? 'Libera no nível ' + it.lvl : has ? 'Já tem' : 'R$ ' + it.price}</small></div></div><div class="row">${locked || has ? '' : `<button class="pri" data-b="${i}">Comprar</button>${it.bulk ? `<button data-b5="${i}">x5</button>` : ''}`}</div></div>`;
  });
  h += '</div>';
  const b = openModal(s.n, h); paintIcons(b);
  const buy = (i, n) => {
    const it = list[i]; if (!spend(it.price * n)) return; sfx('coin');
    if (it.buy) for (let k = 0; k < n; k++) it.buy();
    if (it.own) { OWNED[ME][it.own] = 1; saveLook(); toast('Foi pro guarda-roupa!'); }
    if (it.deco) { patch({ deco: { [it.deco]: 1 } }); toast('Entregue em casa!'); ev('decor', { it: it.deco }); }
    if (it.dog) { adoptDog(it.dog); }
    ev('buy', { it: it.k }); openShop(id);
  };
  b.querySelectorAll('[data-b]').forEach(x => x.onclick = () => buy(+x.dataset.b, 1));
  b.querySelectorAll('[data-b5]').forEach(x => x.onclick = () => buy(+x.dataset.b5, 5));
}
function adoptDog(breed, free) {
  const B = BREEDS.find(b => b.id === breed);
  const b = openModal('Adoção: ' + B.n, `<p>Qual vai ser o nome?</p><input id="dn" maxlength="16" style="width:100%" value="${esc(pick(['Bolinha', 'Mel', 'Thor', 'Pipoca', 'Luna', 'Biscoito', 'Fred', 'Nina', 'Amora', 'Zeca']))}"><div class="row" style="margin-top:10px"><button class="pri" id="dok">Levar pra casa</button></div>`);
  $('dok').onclick = () => { const name = ($('dn').value.trim() || 'Bolinha').slice(0, 16); const id = 'd' + now().toString(36); patch({ dogs: { [id]: { name, breed } } }); toast(name + ' chegou no sítio!'); addXp(20); sfx('gift'); ev('adopt', {}); closeModal(); placeDogs(); };
}
function openDogs() {
  const ds = Object.entries(W.dogs);
  const b = openModal('Cachorros do sítio', `<p style="margin-top:0">Eles seguem vocês pela fazenda e pela casa. Carinho todo dia dá XP.</p><div class="grid">${ds.map(([k, d]) => `<div class="it"><canvas data-dog="${esc(d.breed)}" width="80" height="60" style="width:80px;height:60px"></canvas><b>${esc(d.name)}</b><small>${esc((BREEDS.find(x => x.id === d.breed) || {}).n || '')}</small>${invN('petisco') ? `<button data-pt="${esc(k)}">Dar petisco</button>` : ''}</div>`).join('')}</div><p>Mais cachorros no Pet Shop Patinhas, na vila.</p>`);
  b.querySelectorAll('canvas[data-dog]').forEach(c => { const g = c.getContext('2d'); g.scale(2, 2); drawDog(g, 20, 26, c.dataset.dog, 0, gtime, false, true); });
  b.querySelectorAll('[data-pt]').forEach(x => x.onclick = () => { invAdd('petisco', -1); addXp(5); sfx('gift'); toast('Au au! ' + W.dogs[x.dataset.pt].name + ' amou o petisco.'); ev('pet', {}); closeModal(); });
}
function petDog(d) {
  const key = 'pet_' + d.id + '_' + gameClock().dayN;
  burst(d.x, d.y - 20, 'heart', 5); sfx('tap');
  if (!W.hob[ME][key]) { patch({ hob: { [ME]: { [key]: 1 } } }); addXp(4); }
  ev('pet', { it: d.id });
  toast(pick(['Au au!', d.name + ' abanou o rabo!', d.name + ' deitou de barriga pra cima.', d.name + ' lambeu sua mão.']), 1600);
}

// ---------- cozinha ----------
function openCook() {
  const c = gameClock(); let h = '<div class="grid">';
  for (const k of [0, 1]) {
    const s = W.stove['s' + k];
    if (s && s.r) { const left = RECIPES[s.r].t - (now() - s.t) / 1000; h += `<div class="it"><div class="top"><canvas data-ic="${s.r}"></canvas><div><b>Boca ${k + 1}: ${esc(IT[s.r].n)}</b><br><small>${left > 0 ? 'Pronto em ' + fmtT(left) : 'Pronto!'}</small></div></div>${left <= 0 ? `<button class="pri" data-col="${k}">Pegar</button>` : ''}</div>`; }
    else h += `<div class="it"><b>Boca ${k + 1}</b><small>Livre</small></div>`;
  }
  h += '</div><h3>Receitas</h3><div class="grid">';
  const free = [0, 1].find(k => !(W.stove['s' + k] && W.stove['s' + k].r));
  for (const [r, R] of Object.entries(RECIPES)) {
    if (R.month !== undefined && c.m !== R.month && !W.after) continue;
    if (R.unlock && !W.flags['rec_' + R.unlock]) continue;
    const can = Object.entries(R.need).every(([k, n]) => invN(k) >= n);
    h += `<div class="it"><div class="top"><canvas data-ic="${r}"></canvas><div><b>${esc(IT[r].n)}</b><br><small>${fmtT(R.t)}</small></div></div><small>${Object.entries(R.need).map(([k, n]) => `${esc(IT[k].n)} ${invN(k)}/${n}`).join(' · ')}</small><button class="pri" data-ck="${r}" ${can && free !== undefined ? '' : 'disabled'}>Cozinhar</button></div>`;
  }
  h += '</div>';
  const b = openModal('Fogão', h); paintIcons(b);
  b.querySelectorAll('[data-col]').forEach(x => x.onclick = () => { const k = x.dataset.col, r = W.stove['s' + k].r; patch({ stove: { ['s' + k]: { r: '', t: 0 } } }); invAdd(r, 1); addXp(RECIPES[r].xp); sfx('harvest'); ev('cook', { it: r }); openCook(); });
  b.querySelectorAll('[data-ck]').forEach(x => x.onclick = () => { const r = x.dataset.ck, R = RECIPES[r]; for (const [k, n] of Object.entries(R.need)) invAdd(k, -n); patch({ stove: { ['s' + free]: { r, t: now(), by: ME } } }); sfx('plant'); toast('No fogo: ' + IT[r].n); openCook(); });
}

// ---------- NPCs: conversa ----------
const NPC_LINES = {
  cida: ['Bom dia, {name}! Plantou alface hoje?', 'Dizem que quem planta com amor colhe em dobro. É verdade, viu?', 'Vocês dois são o casal mais fofo da Vila Aurora.'],
  padre: ['Que a paz esteja com você, {name}.', 'Domingo tem missa! Tragam os cachorros pra benção, se quiserem.', 'Casamento bom é aquele que se escolhe todo dia.'],
  vale: ['Oi, {name}! A praça hoje tá linda, né?', 'Fiz bolo de fubá, depois passa lá!'],
  marcos: ['E aí, {name}! Bora uma pelada na quadra?', 'Ontem eu perdi três pênaltis seguidos. Não conta pra ninguém.'],
  ze: ['Fala, {name}! Pão, carne e queijo no capricho, já sabe.', 'Segredo do meu lanche? Queijo derretendo até escorrer.'],
  hana: ['Konnichiwa, {name}! Arroz bem temperado é metade do sushi.'],
  lucia: ['{name}, que cabelo! Quer dar um tapa no visual?', 'Cachos são uma coroa, viu? Cuida bem!'],
  tico: ['Moço! Moça! Vocês viram meu pião?', 'Quando eu crescer eu vou ser piloto de F1 igual você queria, {name}!'],
  neide: ['As rosas desse ano estão de outro mundo. De outro mundo mesmo, parece sonho.']
};
function talkNPC(id, n) {
  if (id === 'gato') { if (!W.done.e_gato && missionVisible(MISSIONS.find(m => m.id === 'e_gato'))) { ev('talk', { it: 'gato' }); return; } say([['gato', pick(['Miau. Quer dizer: tudo isso é real enquanto vocês estiverem juntos.', 'Vocês sonham na mesma frequência. Raro, muito raro.', 'Já pensou se acordasse agora? Ia sentir saudade de mim.'])]]); return; }
  if (n) { n.talking = true; n.dir = player.y < n.y ? 3 : 0; }
  const before = Object.keys(W.done).length;
  ev('talk', { it: id });
  if (Object.keys(W.done).length > before) { if (n) setTimeout(() => n.talking = false, 3000); return; }
  const name = CH[ME].name;
  let lines = (NPC_LINES[id] || ['Olá, {name}!']).map(s => s.replace('{name}', name));
  let extra = [];
  if (id === 'vale' && W.done.s_pi3) lines = ['{name}! Amiga/o! Tá vendo? Nada de apelido, prometi!'.replace('{name}', name), 'O bolo de fubá tá guardado pra vocês dois.'];
  if (gameClock().m === 11) extra.push('Feliz Natal, ' + name + '! A vila fica linda com as luzinhas.');
  if (specialDay().startsWith('Aniversário da') && ME === 'ana') extra.push('Feliz aniversário, Ana Julia! Que dia lindo!');
  if (specialDay().startsWith('Aniversário do') && ME === 'pietro') extra.push('Parabéns, Pietro! Hoje é seu dia!');
  if (W.after) extra.push('Cinco anos, hein, ' + name + '? O sítio tá cada vez mais bonito.');
  const L = pick(extra.length && Math.random() < .6 ? extra : lines);
  const k = 'talk_' + id + '_' + gameClock().dayN; if (!W.hob[ME][k]) { patch({ hob: { [ME]: { [k]: 1 } } }); addXp(2); }
  if (FRIENDS.includes(id)) { npcMenu(id, n, L); return; }
  say([[id, L]], () => { if (n) n.talking = false; });
}

// ---------- atividades e hobbies ----------
function hobby(k, txt, xp) {
  const key = k + '_' + gameClock().dayN, first = !W.hob[ME][key];
  burst(player.x, player.y - 40, 'heart', 4);
  if (first) { patch({ hob: { [ME]: { [key]: 1 } } }); addXp(xp); }
  toast(txt + (first ? '' : ' (o XP desse hobby volta amanhã)'));
}
function readAct() { hobby('ler', ME === 'ana' ? 'Ana Julia leu mais um capítulo do romance (e um de Direito Civil).' : 'Pietro leu sobre motores de F1 e cochilou na página 3.', 6); ev('read', {}); }
function tvAct() {
  say([[ME, 'O que vamos fazer na TV?', [
    ['Jogar videogame', () => { hobby('tv', ME === 'pietro' ? 'Pietro zerou mais uma fase!' : 'Ana Julia ganhou do Pietro de novo!', 6); ev('tv', { k: 'game' }); }],
    ['Assistir F1', () => { hobby('f1', 'Largada! Que corrida!', 5); ev('tv', { k: 'f1' }); }],
    ['Ver um filme', () => { hobby('filme', 'Filme de romance com pipoca.', 5); ev('tv', { k: 'filme' }); if (invN('pipoca')) { invAdd('pipoca', -1); addXp(4); } }],
    ['Nada', () => { }]]]]);
}
function clockAct() { if (W.done.e_gato && !W.done.e_relogio) { ev('clock', {}); return; } toast('São ' + dateStr().split('·')[1].trim() + '.'); }
function doorAct() { ev('door', {}); if (!W.done.e_porta) say([['narr', 'A maçaneta só gira quando os dois seguram juntos.']]); }
function clueAct(i) { const t = ['Pegadas de patinha na lama, indo pro lado do galinheiro...', 'Um tufo de pelo pretinho e prateado preso na cerca.', 'Uma coleira com plaquinha "Paçoca". Ele passou por aqui!'][i]; say([['narr', t]], () => ev('clue', { it: i })); }
function snowmanAct() { const k = 'snow' + gameClock().year; if (W.flags[k]) { toast('Que boneco lindo. Até de chapéu de palha!'); return; } patch({ flags: { [k]: 1 } }); addXp(8); burst(player.x, player.y - 30, 'spark', 10); ev('snowman', {}); }
function swingAct() { hobby('balanco', 'Balançando debaixo do ipê...', 4); if (partnerNear(3)) { burst(player.x, player.y - 40, 'heart', 10); toast('Balançando juntinhos!'); } }
function dockAct() { ev('dock', {}); if (isNight()) ev('farol', {}); if (partnerNear(3)) { burst(player.x, player.y - 40, 'heart', 8); } else hobby('pier', 'Que vista bonita do píer.', 3); }
function fountainAct() { if (!spend(1)) return; burst(player.x, player.y - 30, 'spark', 8); say([[ME, ME === 'ana' ? 'Desejo... que o Neco me faça surpresa no meu aniversário. Ops, falei alto.' : 'Desejo... que a Piquituxa ganhe todas as causas. E que eu ganhe no videogame.']]); hobby('fonte', '', 2); }
function tableAct() { if (partnerNear(3)) { const food = Object.keys(W.inv[ME]).find(k => IT[k] && IT[k].food && invN(k) > 0); if (food) { invAdd(food, -1); addXp(15); burst(player.x, player.y - 40, 'heart', 10); say([[ME, 'Jantarzinho a dois: ' + IT[food].n + '!'], [CH[ME].other, 'Ficou uma delícia!']]); ev('cook', { it: 'jantar' }); return; } } toast('Sentem juntos com alguma comida na mochila pra um jantar a dois.'); }
function partnerAct() {
  const o = CH[ME].other;
  say([[ME, 'Oi, ' + CH[o].name + '!', [
    ['Dar um abraço', () => { burst(player.x, player.y - 40, 'heart', 14); sfx('gift'); netEmit('fx', { c: ME, k: 'hug' }); hobby('abraco', 'Abraço apertado!', 5); }],
    ['Dar um beijo', () => { burst(player.x, player.y - 44, 'heart', 18); sfx('gift'); netEmit('fx', { c: ME, k: 'kiss' }); BUB[ME] = { emo: '😘', t: now() }; hobby('beijo', 'Beijinho!', 4); }],
    ['Dar um presente', () => openInventory()],
    ['Elogiar', () => { const L = ME === 'pietro' ? ['Você tá linda hoje, Piquituxa.', 'Seus cachos tão perfeitos.', 'Adoro esses óculos.'] : ['Você é o homem mais lindo do sítio, Neco.', 'Que topete, hein!', 'Eu amo você, sabia?']; say([[ME, pick(L)]]); hobby('elogio', '', 3); }],
    ['Nada', () => { }]]]]);
}
function churchAct() {
  const before = Object.keys(W.done).length;
  ev('church', {});
  if (Object.keys(W.done).length === before) { hobby('igreja', 'Um momento de paz e agradecimento na igreja.', 6); if (!partnerNear(7)) toast('Missas a dois dão mais XP: venham juntos!'); }
}
function cinemaAct() {
  say([['narr', 'Cinema Estrela: sessão de hoje custa R$ 30 por pessoa.', [['Assistir (R$ 30)', () => { if (!spend(30)) return; hobby('cinema', 'Que filme! Ana Julia chorou no final, Pietro disse que foi cisco.', 10); ev('cinema', {}); }], ['Agora não', () => { }]]]]);
}
function bedAct() {
  const before = Object.keys(W.done).length; ev('sleep', {});
  if (Object.keys(W.done).length === before) { hobby('cochilo', isNight() ? 'Boa noite... (o tempo do sonho continua passando)' : 'Um cochilinho da tarde.', 4); }
}
function courtAct() {
  say([['marcos', 'Quadra livre! Vai de quê?', [['Vôlei', () => startVolley()], ['Pênaltis', () => startSoccer()], ['Agora não', () => { }]]]]);
}
function jobAct(who) {
  if (who !== ME) { toast(who === 'pietro' ? 'Esse é o computador do Pietro (engenheiro). Ele que programa aqui!' : 'Essa é a mesa da Ana Julia (advogada). Os processos são dela!'); return; }
  const left = 150 - (now() - (W.jobs[ME].t || 0)) / 1000;
  if (left > 0) { toast('Descansa um pouco! Próximo trabalho em ' + fmtT(left)); return; }
  if (ME === 'pietro') startCodeGame(); else startLawGame();
}
function jobPay(ok) {
  patch({ jobs: { [ME]: { t: now() } } });
  if (ok) { const pay = 60 + level() * 15; earn(pay); addXp(10); sfx('coin'); ev('job', {}); } else toast('Não foi dessa vez. Tenta de novo daqui a pouco.');
}

// ---------- galeria ----------
function openGallery() {
  const ex = PAINTINGS.filter(p => p.expo);
  let h = `<p style="margin-top:0">Quadros pintados no ateliê do sítio. Expor um quadro dá XP e um cachê.</p><div class="grid">`;
  for (const p of PAINTINGS.slice(0, 24)) h += `<div class="it"><canvas data-pt="${esc(p.id)}" width="96" height="64" style="width:100%;height:auto;image-rendering:pixelated;border:4px solid #c99a2e;border-radius:4px"></canvas><b>${esc(p.title || 'Sem título')}</b><small>por ${esc(CH[p.by] ? CH[p.by].name : '?')}</small>${p.expo ? '<span class="tag d">Exposto</span>' : `<button data-ex="${esc(p.id)}">Expor (+R$ 40)</button>`}</div>`;
  h += '</div>' + (PAINTINGS.length ? '' : '<p>Nenhum quadro ainda. Pinte no cavalete do ateliê!</p>');
  const b = openModal('Galeria do Sítio', h);
  b.querySelectorAll('canvas[data-pt]').forEach(c => { const p = PAINTINGS.find(x => x.id === c.dataset.pt); if (p) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(paintingCanvas(p), 0, 0, 96, 64); } });
  b.querySelectorAll('[data-ex]').forEach(x => x.onclick = async () => { await updPainting(x.dataset.ex, { expo: 1 }); earn(40); addXp(15); ev('expo', {}); openGallery(); });
}
function showSouvenirs() { const s = Object.keys(W.souv || {}); openModal('Lembranças', s.length ? '<p>' + s.map(esc).join('<br>') + '</p>' : '<p>Viajem pra trazer lembranças!</p>'); }

// ---------- relógio do mundo ----------
let lastDay = -1, lastSpecial = '';
function tickWorld() {
  const c = gameClock();
  if (lastDay !== -1 && c.dayN !== lastDay) { toast('Novo dia: ' + c.dn + ' de ' + MONTHS[c.m] + '. Missões do dia renovadas!', 4000); }
  lastDay = c.dayN;
  const sp = specialDay(); if (sp && sp !== lastSpecial) { toast(sp, 5000); if (sp.startsWith('Natal')) burst(player.x, player.y - 40, 'conf', 30); }
  lastSpecial = sp;
  if (c.m === 0 && c.di === 1 && ME === 'ana' && !W.flags['bday_a_' + c.year]) { patch({ flags: { ['bday_a_' + c.year]: 1 } }); say([['narr', 'Hoje é 8 de janeiro: aniversário da Ana Julia! Será que o Pietro preparou alguma coisa?']]); }
  if (c.m === 5 && c.di === 2 && ME === 'pietro' && !W.flags['bday_p_' + c.year]) { patch({ flags: { ['bday_p_' + c.year]: 1 } }); say([['narr', 'Hoje é 9 de junho: aniversário do Pietro! Cheiro de churrasco no ar...']]); }
  // festa dos aniversários: dispara quando os dois estão na sala
  checkChkMissions(); checkAchievements(); tutTick(); savePos(); if (!TUT && tutDone()) checkStreak();
  if (curMap && curMap.id === 'house' && player.y > 9 * TS && player.x < 14 * TS && partnerNear(8)) ev('party', {});
}
