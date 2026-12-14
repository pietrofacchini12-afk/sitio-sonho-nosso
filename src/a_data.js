// ===================== DADOS =====================
const TS = 32;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now();
const fmtT = s => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60), r = s % 60; return m ? `${m}m ${String(r).padStart(2, '0')}s` : `${r}s`; };

const CH = {
  pietro: { name: 'Pietro', nick: 'Neco', other: 'ana' },
  ana: { name: 'Ana Julia', nick: 'Piquituxa', other: 'pietro' }
};

// ---------- itens ----------
// ic: forma do ícone, c: cor, p: preço de venda, b: preço de compra
const IT = {
  alface: { n: 'Alface', ic: 'leaf', c: '#6cc04a', p: 6 },
  tomate: { n: 'Tomate', ic: 'fruit', c: '#e8452c', p: 14 },
  girassol: { n: 'Girassol', ic: 'flower', c: '#ffc31f', p: 22, flower: 1 },
  milho: { n: 'Milho', ic: 'corn', c: '#f5c542', p: 24 },
  arroz: { n: 'Arroz', ic: 'grain', c: '#f2ead0', p: 28 },
  trigo: { n: 'Trigo', ic: 'grain', c: '#d9b35a', p: 30 },
  morango: { n: 'Morango', ic: 'berry', c: '#e83a5a', p: 40 },
  rosa: { n: 'Rosa', ic: 'flower', c: '#e0245e', p: 55, flower: 1 },
  abobora: { n: 'Abóbora', ic: 'fruit', c: '#f08a24', p: 85 },
  uva: { n: 'Uva', ic: 'grape', c: '#7b3fa0', p: 110 },
  melancia: { n: 'Melancia', ic: 'fruit', c: '#3e9a3a', p: 180 },
  ovo: { n: 'Ovo', ic: 'egg', c: '#fff4e0', p: 10 },
  leite: { n: 'Leite', ic: 'bottle', c: '#ffffff', p: 18 },
  peixe: { n: 'Tilápia', ic: 'fish', c: '#7fb3d9', p: 25 },
  dourado: { n: 'Dourado', ic: 'fish', c: '#f2b02c', p: 90 },
  peixelua: { n: 'Peixe-Lua', ic: 'fish', c: '#c9e9ff', p: 500 },
  lambari: { n: 'Lambari', ic: 'fish', c: '#b9d3e0', p: 14 },
  pacu: { n: 'Pacu', ic: 'fish', c: '#6b7f8f', p: 45 },
  traira: { n: 'Traíra', ic: 'fish', c: '#5b6b3a', p: 70 },
  bagre: { n: 'Bagre', ic: 'fish', c: '#8a7a6a', p: 55 },
  carpa: { n: 'Carpa dourada', ic: 'fish', c: '#ffb020', p: 260 },
  carne: { n: 'Carne', ic: 'meat', c: '#c0392b', p: 25, b: 35 },
  pao: { n: 'Pão', ic: 'bread', c: '#d79a4a', p: 6, b: 8 },
  alga: { n: 'Alga nori', ic: 'leaf', c: '#1f4d3a', p: 5, b: 7 },
  peru: { n: 'Peru de Natal', ic: 'meat', c: '#b5651d', p: 90, b: 120 },
  chocolate: { n: 'Chocolate', ic: 'box', c: '#5a3220', p: 15, b: 25, gift: 1 },
  queijo: { n: 'Queijo', ic: 'cheese', c: '#ffd54a', p: 45 },
  omelete: { n: 'Omelete', ic: 'plate', c: '#ffe07a', p: 30, food: 1 },
  salada: { n: 'Salada', ic: 'plate', c: '#7ccf5a', p: 30, food: 1 },
  paocq: { n: 'Pão, carne e queijo', ic: 'sandwich', c: '#d79a4a', p: 90, food: 1, b: 45 },
  melt: { n: 'Lanche Melt', ic: 'sandwich', c: '#ffcf5a', p: 60, food: 1, b: 38 },
  sushi: { n: 'Sushi', ic: 'sushi', c: '#ff8a65', p: 110, food: 1, b: 70 },
  churrasco: { n: 'Churrasco', ic: 'meat', c: '#8a3b1d', p: 140, food: 1 },
  torta: { n: 'Torta de morango', ic: 'cake', c: '#ff7aa2', p: 160, food: 1 },
  bolo: { n: 'Bolo de aniversário', ic: 'cake', c: '#ffd1e8', p: 220, food: 1 },
  moqueca: { n: 'Moqueca', ic: 'plate', c: '#e8752c', p: 190, food: 1 },
  peixeassado: { n: 'Peixe assado', ic: 'plate', c: '#c98d5f', p: 130, food: 1 },
  brigadeiro: { n: 'Brigadeiro', ic: 'box', c: '#4a2a1a', p: 60, food: 1, gift: 1 },
  pamonha: { n: 'Pamonha', ic: 'corn', c: '#e9d27a', p: 85, food: 1 },
  onigiri: { n: 'Onigiri', ic: 'sushi', c: '#f5f5f0', p: 75, food: 1 },
  fuba: { n: 'Bolo de fubá', ic: 'cake', c: '#f2c94c', p: 95, food: 1 },
  tortaab: { n: 'Torta de abóbora', ic: 'cake', c: '#f08a24', p: 210, food: 1 },
  pipoca: { n: 'Pipoca', ic: 'box', c: '#fff1a8', p: 35, food: 1 },
  panetone: { n: 'Panetone', ic: 'cake', c: '#e0a95a', p: 180, food: 1 },
  ceia: { n: 'Ceia de Natal', ic: 'plate', c: '#b5651d', p: 400, food: 1 },
  buque: { n: 'Buquê de flores', ic: 'flower', c: '#ff5c8a', p: 40, b: 80, flower: 1, gift: 1 },
  livro: { n: 'Livro de romance', ic: 'book', c: '#8b5cf6', p: 20, b: 50, gift: 1 },
  livrodir: { n: 'Livro de Direito', ic: 'book', c: '#1e3a8a', p: 30, b: 70, gift: 1 },
  perfume: { n: 'Perfume', ic: 'bottle', c: '#ff9ecf', p: 50, b: 150, gift: 1 },
  maquiagem: { n: 'Kit de maquiagem', ic: 'box', c: '#ff5c8a', p: 50, b: 130, gift: 1 },
  camisaf1: { n: 'Camisa de F1', ic: 'shirt', c: '#e10600', p: 60, b: 160, gift: 1 },
  controle: { n: 'Controle de videogame', ic: 'pad', c: '#333a44', p: 60, b: 180, gift: 1 },
  bola: { n: 'Bola de futebol', ic: 'ball', c: '#ffffff', p: 30, b: 90, gift: 1 },
  bolavolei: { n: 'Bola de vôlei', ic: 'ball', c: '#ffd54a', p: 30, b: 90, gift: 1 },
  petisco: { n: 'Petisco de cachorro', ic: 'bone', c: '#e9c79a', p: 5, b: 12 },
  bilhete: { n: 'Bilhete de amor', ic: 'note', c: '#ffe4ec', p: 0, gift: 1 }
};
const LOVES = {
  ana: ['buque', 'rosa', 'girassol', 'sushi', 'paocq', 'melt', 'livro', 'livrodir', 'maquiagem', 'perfume', 'chocolate', 'torta', 'bolavolei', 'bilhete', 'bolo'],
  pietro: ['churrasco', 'camisaf1', 'controle', 'bola', 'dourado', 'peixelua', 'paocq', 'torta', 'bolo', 'pipoca', 'bilhete', 'chocolate', 'omelete']
};

// ---------- plantações (t em segundos reais) ----------
const CROPS = {
  alface: { t: 60, lvl: 1, seed: 2, xp: 2, col: '#6cc04a' },
  tomate: { t: 150, lvl: 1, seed: 5, xp: 4, col: '#e8452c' },
  girassol: { t: 200, lvl: 2, seed: 8, xp: 5, col: '#ffc31f' },
  milho: { t: 300, lvl: 2, seed: 9, xp: 6, col: '#f5c542' },
  arroz: { t: 420, lvl: 3, seed: 10, xp: 7, col: '#e9e2b8' },
  trigo: { t: 360, lvl: 4, seed: 11, xp: 7, col: '#d9b35a' },
  morango: { t: 600, lvl: 4, seed: 14, xp: 9, col: '#e83a5a' },
  rosa: { t: 780, lvl: 5, seed: 20, xp: 11, col: '#e0245e' },
  abobora: { t: 1200, lvl: 6, seed: 28, xp: 16, col: '#f08a24' },
  uva: { t: 1800, lvl: 8, seed: 36, xp: 22, col: '#7b3fa0' },
  melancia: { t: 2400, lvl: 10, seed: 55, xp: 30, col: '#3e9a3a' }
};

// ---------- receitas ----------
const RECIPES = {
  omelete: { need: { ovo: 2 }, t: 30, xp: 4 },
  salada: { need: { alface: 1, tomate: 1 }, t: 30, xp: 4 },
  pipoca: { need: { milho: 1 }, t: 20, xp: 3 },
  queijo: { need: { leite: 2 }, t: 90, xp: 6 },
  paocq: { need: { pao: 1, carne: 1, queijo: 1 }, t: 60, xp: 9 },
  sushi: { need: { peixe: 1, arroz: 1, alga: 1 }, t: 120, xp: 12 },
  churrasco: { need: { carne: 2, milho: 1 }, t: 150, xp: 14 },
  torta: { need: { morango: 3, ovo: 1, leite: 1 }, t: 180, xp: 16 },
  bolo: { need: { ovo: 2, leite: 1, morango: 2, trigo: 1 }, t: 240, xp: 22 },
  panetone: { need: { trigo: 2, ovo: 1, uva: 1 }, t: 200, xp: 20, month: 11 },
  ceia: { need: { peru: 1, arroz: 2, abobora: 1 }, t: 300, xp: 35, month: 11 },
  brigadeiro: { need: { chocolate: 1, leite: 1 }, t: 45, xp: 5 },
  pamonha: { need: { milho: 2, leite: 1 }, t: 90, xp: 8 },
  peixeassado: { need: { pacu: 1, milho: 1 }, t: 100, xp: 10 },
  moqueca: { need: { traira: 1, tomate: 2, arroz: 1 }, t: 160, xp: 16 },
  fuba: { need: { milho: 2, ovo: 1, leite: 1 }, t: 120, xp: 12, unlock: 'fuba' },
  melt: { need: { pao: 1, queijo: 1 }, t: 50, xp: 7, unlock: 'melt' },
  onigiri: { need: { arroz: 1, alga: 1 }, t: 60, xp: 8, unlock: 'onigiri' },
  tortaab: { need: { abobora: 1, ovo: 1, leite: 1 }, t: 200, xp: 18, unlock: 'tortaab' }
};

// ---------- cidades para viajar ----------
const CITIES = [
  { id: 'rio', n: 'Rio de Janeiro', lvl: 2, cost: 150, sky: ['#ffb36b', '#ff7a8a'], land: '#2f855a', acts: [['Praia e água de coco', 60, 25], ['Pôr do sol no morro', 90, 35, 1], ['Show de samba', 120, 40]], souv: 'Miniatura do bondinho' },
  { id: 'gramado', n: 'Gramado', lvl: 3, cost: 220, sky: ['#1b2a4a', '#3b4f8a'], land: '#e8f1ff', acts: [['Natal Luz', 100, 45], ['Fondue a dois', 140, 50, 1], ['Chocolate artesanal', 80, 30]], souv: 'Casinha de chocolate', snow: 1 },
  { id: 'barretos', n: 'Barretos', lvl: 4, cost: 260, sky: ['#ff9a3c', '#ffd36b'], land: '#c28a4a', acts: [['Show sertanejo', 150, 60], ['Dançar juntinhos', 120, 50, 1], ['Rodeio (só assistir)', 70, 25]], souv: 'Chapéu de caubói' },
  { id: 'toquio', n: 'Tóquio', lvl: 6, cost: 600, sky: ['#2a1b4a', '#ff6b9a'], land: '#3a3a4a', acts: [['Rodízio de sushi', 220, 80], ['Templo e cerejeiras', 160, 70, 1], ['Fliperama gigante', 140, 60]], souv: 'Gatinho da sorte' },
  { id: 'lisboa', n: 'Lisboa', lvl: 7, cost: 520, sky: ['#ffd1a3', '#8ec5ff'], land: '#e8b98a', acts: [['Pastel de nata', 90, 40], ['Elétrico amarelo', 110, 45], ['Fado à luz de vela', 160, 70, 1]], souv: 'Azulejo pintado' },
  { id: 'paris', n: 'Paris', lvl: 8, cost: 700, sky: ['#ffb6c1', '#a1c4fd'], land: '#9aa7b8', acts: [['Torre ao anoitecer', 200, 90, 1], ['Museu de arte', 150, 70], ['Boutiques de moda', 300, 60]], souv: 'Torre em miniatura' },
  { id: 'monaco', n: 'Mônaco', lvl: 10, cost: 900, sky: ['#7fd3ff', '#ffffff'], land: '#d9d4c7', acts: [['Grande Prêmio de F1', 350, 120], ['Iate no porto', 260, 90, 1], ['Volta de kart', 180, 70]], souv: 'Capacete de F1 autografado' },
  { id: 'novayork', n: 'Nova York', lvl: 12, cost: 1000, sky: ['#ff9966', '#5b4b9a'], land: '#4a4a55', acts: [['Patinação no gelo', 180, 80, 1], ['Musical na Broadway', 260, 100], ['Compras na Quinta Avenida', 400, 90]], souv: 'Globo de neve' }
];

// ---------- cachorros ----------
const BREEDS = [
  { id: 'caramelo', n: 'Vira-lata caramelo', c: '#d4954a', c2: '#f3d3a3', lvl: 1, cost: 0 },
  { id: 'golden', n: 'Golden', c: '#e8b45a', c2: '#f7dca0', lvl: 3, cost: 300 },
  { id: 'pug', n: 'Pug', c: '#e9d3a8', c2: '#3a2a20', lvl: 4, cost: 350, short: 1 },
  { id: 'husky', n: 'Husky', c: '#8a96a8', c2: '#ffffff', lvl: 6, cost: 500 },
  { id: 'salsicha', n: 'Salsicha', c: '#7a3b1d', c2: '#c27a4a', lvl: 5, cost: 400, long: 1 },
  { id: 'poodle', n: 'Poodle', c: '#ffffff', c2: '#f2e6e6', lvl: 7, cost: 550, fluffy: 1 },
  { id: 'border', n: 'Border collie', c: '#1f1f24', c2: '#ffffff', lvl: 9, cost: 650 }
];

// ---------- decoração da casa ----------
const DECOR = [
  { id: 'sofa2', n: 'Sofá novo de veludo', cost: 250, lvl: 2 },
  { id: 'tapete', n: 'Tapete redondo', cost: 120, lvl: 1 },
  { id: 'tvg', n: 'TV gigante', cost: 600, lvl: 5 },
  { id: 'aquario', n: 'Aquário', cost: 400, lvl: 4 },
  { id: 'plantas', n: 'Plantas pela casa', cost: 90, lvl: 1 },
  { id: 'piano', n: 'Piano', cost: 900, lvl: 8 },
  { id: 'vitrola', n: 'Vitrola de sertanejo', cost: 350, lvl: 3 },
  { id: 'trofeus', n: 'Estante de troféus', cost: 300, lvl: 5 },
  { id: 'camaking', n: 'Cama king size', cost: 700, lvl: 6 },
  { id: 'arvore', n: 'Árvore de Natal', cost: 150, lvl: 1, month: 11 },
  { id: 'luzes', n: 'Pisca-pisca na casa', cost: 100, lvl: 1, month: 11 },
  { id: 'baloes', n: 'Balões e faixa de festa', cost: 80, lvl: 1 },
  { id: 'churrasqueira', n: 'Churrasqueira no quintal', cost: 450, lvl: 4 },
  { id: 'balanco', n: 'Balanço no ipê', cost: 200, lvl: 3 },
  { id: 'gazebo', n: 'Gazebo no lago', cost: 1200, lvl: 9 }
];

// ---------- guarda-roupa ----------
const HAIR = [
  { id: 'curto', n: 'Curto' }, { id: 'topete', n: 'Topete' }, { id: 'raspado', n: 'Raspado' }, { id: 'franja', n: 'Franja' },
  { id: 'cacheado', n: 'Cacheado' }, { id: 'cacheadolongo', n: 'Cachos longos' }, { id: 'liso', n: 'Liso longo' },
  { id: 'rabo', n: 'Rabo de cavalo' }, { id: 'coque', n: 'Coque' }, { id: 'blackpower', n: 'Black power' }, { id: 'tranca', n: 'Tranças' },
  { id: 'chanel', n: 'Chanel' }, { id: 'joaozinho', n: 'Joãozinho' }, { id: 'ondulado', n: 'Ondulado' }, { id: 'baguncado', n: 'Bagunçado' }, { id: 'espetado', n: 'Espetado' },
  { id: 'cachinho', n: 'Cachinhos curtos' }, { id: 'franjao', n: 'Franjão' }, { id: 'redemoinho', n: 'Redemoinho' }
];
const TOPS = [
  { id: 'camiseta', n: 'Camiseta', c: 0 }, { id: 'regata', n: 'Regata', c: 40 }, { id: 'social', n: 'Camisa social', c: 90 },
  { id: 'moletom', n: 'Moletom', c: 80 }, { id: 'cropped', n: 'Cropped', c: 60 }, { id: 'vestido', n: 'Vestido', c: 120 },
  { id: 'f1', n: 'Camisa de equipe F1', c: 150 }, { id: 'futebol', n: 'Camisa de time', c: 100 }, { id: 'jaqueta', n: 'Jaqueta jeans', c: 140 },
  { id: 'natal', n: 'Suéter de Natal', c: 70 }, { id: 'terno', n: 'Terno', c: 300 }, { id: 'noiva', n: 'Vestido de festa', c: 300 },
  { id: 'macacao', n: 'Macacão de fazenda', c: 110 }
];
const BOTS = [
  { id: 'calca', n: 'Calça', c: 0 }, { id: 'bermuda', n: 'Bermuda', c: 40 }, { id: 'saia', n: 'Saia', c: 50 },
  { id: 'short', n: 'Short', c: 40 }, { id: 'saialonga', n: 'Saia longa', c: 80 }, { id: 'legging', n: 'Legging', c: 50 }
];
const BEARDS = [{ id: '', n: 'Sem barba' }, { id: 'sombra', n: 'Barba por fazer' }, { id: 'barba', n: 'Barba aparada' }, { id: 'bigode', n: 'Bigode' }];
const SHOES = [{ id: 'tenis', n: 'Tênis', c: 0 }, { id: 'bota', n: 'Bota', c: 80 }, { id: 'sandalia', n: 'Sandália', c: 40 }, { id: 'salto', n: 'Salto', c: 110 }, { id: 'chuteira', n: 'Chuteira', c: 90 }];
const PATS = [{ id: 'lisa', n: 'Lisa' }, { id: 'listras', n: 'Listras' }, { id: 'xadrez', n: 'Xadrez' }, { id: 'bolinhas', n: 'Bolinhas' }, { id: 'estrelas', n: 'Estrelas' }, { id: 'flores', n: 'Florzinhas' }];
const HATS = [{ id: '', n: 'Nenhum' }, { id: 'bone', n: 'Boné', c: 40 }, { id: 'gorro', n: 'Gorro de Natal', c: 30 }, { id: 'chapeu', n: 'Chapéu de palha', c: 50 }, { id: 'laco', n: 'Laço', c: 30 }, { id: 'tiara', n: 'Tiara', c: 45 }, { id: 'coroa', n: 'Coroa de flores', c: 60 }];
const GLASSES = [{ id: '', n: 'Sem óculos' }, { id: 'redondo', n: 'Redondo' }, { id: 'quadrado', n: 'Quadrado' }, { id: 'gatinho', n: 'Gatinho' }, { id: 'sol', n: 'De sol' }];
const HAIRCOL = ['#f3d27a', '#9a7448', '#e8c15a', '#c9973f', '#8a5a2b', '#5a3a22', '#2b1d16', '#111111', '#b33a2a', '#ff6fa8', '#8b5cf6', '#3b82f6', '#22c1a1', '#e5e5e5', '#ff9a3c'];
const CLOTHCOL = ['#ffffff', '#111827', '#7a1f2b', '#c8a27a', '#e10600', '#ff6b6b', '#ff9ecf', '#ffcc33', '#7bd65a', '#22c1a1', '#3b82f6', '#1e3a8a', '#8b5cf6', '#a16207', '#6b7280', '#0f766e', '#f97316', '#d4a5ff'];
const SKINS = ['#ffe0c7', '#f6cfa8', '#e9b48a', '#c98d5f', '#a26a42', '#6e4428'];
const LIPS = ['', '#d6455d', '#b0234a', '#ff7aa2', '#c2185b', '#8d3b3b', '#ff9e7a'];

const DEFLOOK = {
  pietro: { body: 'm', beard: 'sombra', skin: '#f6d2b4', hair: 'redemoinho', hairC: '#9a7448', hairC2: '', len: 0.3, top: 'camiseta', topC: '#16181d', pat: 'lisa', patC: '#ffffff', bot: 'calca', botC: '#1e3a8a', shoe: 'tenis', shoeC: '#ffffff', hat: '', hatC: '#e10600', gl: '', glC: '#222222', lips: '', blush: 0, earr: 0, lv: 2 },
  ana: { body: 'f', skin: '#e9b48a', hair: 'cacheadolongo', hairC: '#3a2418', hairC2: '', len: 0.6, top: 'camiseta', topC: '#7a1f2b', pat: 'lisa', patC: '#ffffff', bot: 'calca', botC: '#1e3a8a', shoe: 'tenis', shoeC: '#ffffff', hat: '', hatC: '#ff5c8a', gl: '', glC: '#2b1d16', lips: '#d6455d', blush: 1, earr: 1, lv: 2 }
};
const HEIGHT = { pietro: 1.18, ana: 0.9 };
// visual baseado nas fotos do casal: aplica uma vez sobre visuais salvos antigos
const LOOK_V = 2, PHOTO_LOOK = { pietro: { skin: '#f6d2b4', hair: 'redemoinho', hairC: '#9a7448', topC: '#16181d' }, ana: { skin: '#e9b48a', hair: 'cacheadolongo', hairC: '#3a2418', hairC2: '', top: 'camiseta', topC: '#7a1f2b', gl: '' } };
function migrateLook(c, l) { if (!l || l.lv === LOOK_V) return l; return Object.assign(l, PHOTO_LOOK[c], { lv: LOOK_V }); }

// ---------- calendário ----------
// 1 segundo real = 1 minuto no jogo (24 min reais = 1 dia). Cada mês tem 7 dias.
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DAYS_PER_MONTH = 7;
const DAYNUMS = [1, 5, 10, 15, 20, 25, 30];
const START_MONTH = 10, START_DAYIDX = 3; // começa em 15 de novembro de 2030, 7h
const WEEK = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function xpForLevel(l) { return Math.round(60 * Math.pow(l, 1.55)); }
function levelFromXp(xp) { let l = 1; while (xp >= xpForLevel(l)) { xp -= xpForLevel(l); l++; } return { l, rest: xp, need: xpForLevel(l) }; }
