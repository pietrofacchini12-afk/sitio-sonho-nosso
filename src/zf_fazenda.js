// ===================== v14.2: fazenda pesa mais — culturas novas, receitas, safras que a história exige =====================
Object.assign(IT, {
  cenoura: { n: 'Cenoura', ic: 'fruit', c: '#ff8f00', p: 26 },
  mandioca: { n: 'Mandioca', ic: 'grain', c: '#d7b88a', p: 50 },
  cafe: { n: 'Café', ic: 'berry', c: '#6d2e1f', p: 95 },
  cana: { n: 'Cana-de-açúcar', ic: 'grain', c: '#9ccc65', p: 130 },
  bolocenoura: { n: 'Bolo de cenoura', ic: 'cake', c: '#ff9800', p: 140, food: 1, gift: 1 },
  cafezinho: { n: 'Cafezinho coado', ic: 'bottle', c: '#5d4037', p: 120, food: 1, gift: 1 },
  garapa: { n: 'Garapa', ic: 'bottle', c: '#c5e1a5', p: 160, food: 1, gift: 1 },
  tapiocao: { n: 'Tapioca da roça', ic: 'plate', c: '#fff8e1', p: 110, food: 1, gift: 1 },
  escondidinho: { n: 'Escondidinho', ic: 'plate', c: '#ffcc80', p: 190, food: 1, gift: 1 }
});
Object.assign(CROPS, {
  cenoura: { t: 330, lvl: 3, seed: 10, xp: 6, col: '#ff8f00' },
  mandioca: { t: 900, lvl: 5, seed: 22, xp: 12, col: '#a1887f' },
  cafe: { t: 1500, lvl: 7, seed: 32, xp: 19, col: '#6d2e1f' },
  cana: { t: 2100, lvl: 9, seed: 44, xp: 26, col: '#9ccc65' }
});
Object.assign(CROP_SPR, { cenoura: 'alface', mandioca: 'grass', cafe: 'tomate', cana: 'wheat' });
Object.assign(RECIPES, {
  bolocenoura: { need: { cenoura: 2, ovo: 2, trigo: 1, chocolate: 1 }, t: 200, xp: 18 },
  cafezinho: { need: { cafe: 1, leite: 1 }, t: 40, xp: 8 },
  garapa: { need: { cana: 1 }, t: 30, xp: 10 },
  tapiocao: { need: { mandioca: 1, queijo: 1 }, t: 60, xp: 10 },
  escondidinho: { need: { mandioca: 2, carne: 1, queijo: 1 }, t: 180, xp: 20 }
});
try { VISITORS.cida.want.push('cenoura', 'cafe'); VISITORS.ze.want.push('mandioca', 'cana'); VISITORS.padre.want.push('cafe'); VISITORS.tico.want.push('cenoura', 'cana'); VISITORS.arlindo.want.push('cafe'); } catch (e) { }
try { GIFT_PREF.padre.love.push('cafezinho'); GIFT_PREF.cida.love.push('bolocenoura'); GIFT_PREF.ze.love.push('escondidinho'); GIFT_PREF.tico.love.push('garapa'); } catch (e) { }

// ---------- safras: a história principal pede colheita de verdade ----------
const SAFRAS = [
  // [capítulo, id, missão que fica esperando a safra, cultura, quantidade, título, texto]
  [3, 'sf_3', 's_pi4', 'girassol', 5, 'Girassóis de paz', 'Buquê bonito é buquê do próprio sítio. Colham 5 girassóis.'],
  [30, 'sf_30', 'm30_4', 'milho', 8, 'Milho pra isca', 'O Seu Bené diz que peixe de lago fundo só vem com isca de milho. Colham 8 milhos.'],
  [7, 'sf_7', 't_2', 'cenoura', 6, 'Comida de emergência', 'Depois do trovão, a despensa precisa estar cheia. Colham 6 cenouras.'],
  [31, 'sf_31', 'm31_4', 'trigo', 8, 'Replantar o que caiu', 'A tempestade levou a lavoura de trigo. Replantem e colham 8 trigos.'],
  [8, 'sf_8', 'e_porta', 'mandioca', 5, 'Raiz forte', 'O Sr. Bigode disse: "quem tem raiz não se perde no sonho". Colham 5 mandiocas.'],
  [32, 'sf_32', 'm32_5', 'cafe', 4, 'Café de madrugada', 'Ligação longa pede café. Colham 4 cafés.'],
  [11, 'sf_11', 'v_5', 'rosa', 6, 'Rosas pra vila', 'A Dona Neide precisa de rosas do sítio pra contar a história certa. Colham 6 rosas.'],
  [12, 'sf_12', 'fa_5', 'uva', 6, 'Vigília do farol', 'Noite longa no píer pede uva fresquinha. Colham 6 uvas.']
];
for (const [ch, id, gate, crop, n, t, d] of SAFRAS) {
  const G = MISSIONS.find(m => m.id === gate); if (!G) continue;
  const M = { id, ch, who: 'any', t: '🌾 ' + t, d: d + ' (Semente na loja; a colheita de qualquer um dos dois conta.)', on: 'harvest', it: crop, n, lvl: Math.max(G.lvl || 1, CROPS[crop].lvl), xp: 60, $: 40, safra: 1,
    end: [['narr', 'Safra entregue! ' + n + 'x ' + IT[crop].n + ' do sítio de vocês. A história pode seguir.']] };
  if (G.pre) M.pre = G.pre; if (G.pres) M.pres = G.pres.filter(p => !/^sf_/.test(p)); if (G.cond) M.cond = G.cond; if (G.after) M.after = 1;
  MISSIONS.push(M); G.pres = (G.pres || []).concat(id);
}
// colheita: quem colhe também ganha um contador pra ver o sítio crescer
{ const _sh = statHook; statHook = function (on, d) { _sh(on, d); if (on === 'harvest' && d.it) try { patch({ hv: { [d.it]: ((W.hv || {})[d.it] || 0) + 1 } }); } catch (e) { } }; }
