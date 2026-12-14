// ===================== MISSÕES =====================
// who: any | pietro | ana | coop   on: evento   it: item/alvo   n: quantidade
// near: precisa do outro perto (coop)   month: mês (0-11)   hours: [ini,fim]   pre: missão anterior   after: só depois do salto de 5 anos
const MISSIONS = [
  // Capítulo 1 — Recém-casados
  { id: 'c1_planta', ch: 1, who: 'any', t: 'Primeiras sementes', d: 'Plante 5 sementes nos canteiros da horta.', on: 'plant', n: 5, lvl: 1, xp: 20, $: 30 },
  { id: 'c1_colhe', ch: 1, who: 'any', t: 'A primeira colheita', d: 'Colha 3 alfaces.', on: 'harvest', it: 'alface', n: 3, lvl: 1, xp: 25, $: 40, pre: 'c1_planta' },
  { id: 'c1_pacoca', ch: 1, who: 'any', t: 'Bom dia, Paçoca!', d: 'Faça carinho no Paçoca, o salsichinha malhado do sítio.', on: 'pet', n: 1, lvl: 1, xp: 15, $: 10 },
  { id: 'c1_cafe', ch: 1, who: 'pietro', t: 'Café da manhã na cama', d: 'Faça uma omelete (2 ovos do galinheiro) e dê pra Ana Julia.', on: 'gift', it: 'omelete', to: 'ana', n: 1, lvl: 1, xp: 40, $: 30 },
  { id: 'c1_ler', ch: 1, who: 'ana', t: 'Domingo de leitura', d: 'Leia um livro na estante da sala.', on: 'read', n: 1, lvl: 1, xp: 25, $: 20 },
  { id: 'c1_vende', ch: 1, who: 'any', t: 'Contas da casa', d: 'Venda 10 itens na caixa de vendas da fazenda.', on: 'sell', n: 10, lvl: 1, xp: 30, $: 50 },
  { id: 'c1_pinta', ch: 1, who: 'any', t: 'Arte na parede', d: 'Pinte um quadro no cavalete do ateliê. Ele vai pra parede da sala.', on: 'paint', n: 1, lvl: 1, xp: 30, $: 20 },
  { id: 'c1_pesca', ch: 1, who: 'pietro', t: 'Pescaria no lago', d: 'Pesque um peixe no píer do lago.', on: 'fish', n: 1, lvl: 2, xp: 30, $: 30 },
  { id: 'c1_lanche', ch: 1, who: 'pietro', t: 'O lanche preferido', d: 'Dê um Pão, carne e queijo pra Ana Julia (dá pra cozinhar ou comprar na Lanchonete do Zé).', on: 'gift', it: 'paocq', to: 'ana', n: 1, lvl: 2, xp: 50, $: 40 },
  { id: 'c1_igreja', ch: 1, who: 'coop', near: 1, t: 'Primeira missa de casados', d: 'Vão juntos à igreja da vila e entrem de mãos dadas.', on: 'church', n: 1, lvl: 2, xp: 80, $: 60,
    end: [['padre', 'Que alegria ver o Pietro e a Ana Julia aqui juntos! Deus abençoe esse lar.'], ['ana', 'Neco, segura minha mão na hora do abraço da paz.'], ['pietro', 'Sempre, Piquituxa.']] },
  { id: 'c1_ovos', ch: 1, who: 'any', t: 'Galinhas felizes', d: 'Colete ovos do galinheiro 3 vezes.', on: 'eggs', n: 3, lvl: 2, xp: 30, $: 30 },
  // Capítulo 2 — Vida na vila
  { id: 'c2_volei', ch: 2, who: 'ana', t: 'Rainha da quadra', d: 'Ganhe uma partida de vôlei na quadra da vila.', on: 'volley', n: 1, lvl: 3, xp: 50, $: 50 },
  { id: 'c2_bola', ch: 2, who: 'pietro', t: 'Pelada de quinta', d: 'Ganhe a disputa de pênaltis na quadra da vila.', on: 'soccer', n: 1, lvl: 3, xp: 50, $: 50 },
  { id: 'c2_sushi', ch: 2, who: 'any', t: 'Noite japonesa', d: 'Cozinhe sushi (peixe + arroz + alga).', on: 'cook', it: 'sushi', n: 1, lvl: 3, xp: 50, $: 40 },
  { id: 'c2_flores', ch: 2, who: 'pietro', t: 'Flores sem motivo', d: 'Deixe flores pra Ana Julia (girassol, rosa ou buquê) na caixa de correio ou na mão.', on: 'gift', it: ['girassol', 'rosa', 'buque'], to: 'ana', n: 1, lvl: 3, xp: 50, $: 30 },
  { id: 'c2_churras', ch: 2, who: 'ana', t: 'Churrasco pro Pietro', d: 'Prepare um churrasco e dê pro Pietro.', on: 'gift', it: 'churrasco', to: 'pietro', n: 1, lvl: 4, xp: 60, $: 40 },
  { id: 'c2_cinema', ch: 2, who: 'coop', near: 1, t: 'Sessão das sete', d: 'Vão juntos ao Cinema Estrela.', on: 'cinema', n: 1, lvl: 3, xp: 80, $: 50 },
  { id: 'c2_game', ch: 2, who: 'coop', near: 1, t: 'Revanche no videogame', d: 'Joguem videogame juntos na TV da sala.', on: 'tv', n: 1, lvl: 3, xp: 70, $: 30 },
  { id: 'c2_viagem', ch: 2, who: 'any', t: 'Pé na estrada', d: 'Faça a primeira viagem pela estação do sítio.', on: 'trip', n: 1, lvl: 2, xp: 60, $: 0 },
  { id: 'c2_trabalho', ch: 2, who: 'any', t: 'Home office', d: 'Trabalhe uma vez no escritório de casa (programar ou advogar).', on: 'job', n: 1, lvl: 2, xp: 30, $: 0 },
  { id: 'c2_lenha', ch: 2, who: 'any', t: 'Lenha pro fogão', d: 'Corte 3 árvores pelo sítio (elas viram toquinho e crescem de novo).', on: 'chop', n: 3, lvl: 2, xp: 40, $: 30 },
  { id: 'c2_mato', ch: 2, who: 'any', t: 'Sítio caprichado', d: 'Corte 6 matinhos que nascem pelo sítio todo dia.', on: 'weed', n: 6, lvl: 2, xp: 30, $: 30 },
  { id: 'c2_bancada', ch: 2, who: 'any', t: 'Mãos de marceneiro', d: 'Construa alguma coisa na bancada, do lado da casa (com madeira e fibra).', on: 'craft', n: 1, lvl: 2, xp: 60, $: 40, pre: 'c2_lenha' },
  { id: 'c2_pomar', ch: 2, who: 'coop', near: 1, t: 'Nosso pomar', d: 'Comprem uma muda no Mercado da Cida e plantem juntos no pomar.', on: 'tree', n: 1, lvl: 3, xp: 90, $: 40,
    end: [['ana', 'Neco, daqui a uns anos essa árvore vai fazer sombra pra gente.'], ['pietro', 'E a gente vai estar bem aqui, Piquituxa. Comendo fruta do nosso pé.']] },
  { id: 'c2_dog', ch: 2, who: 'any', t: 'Mais um au-au', d: 'Adote mais um cachorro no Pet Shop Patinhas.', on: 'adopt', n: 1, lvl: 3, xp: 60, $: 0 },
  // Capítulo 3 — "Pi?!"
  { id: 's_pi1', ch: 3, who: 'pietro', t: 'A moça nova da praça', d: 'Tem uma moça nova na praça da vila. Vá dar boas-vindas.', on: 'talk', it: 'vale', n: 1, lvl: 5, xp: 40, $: 0,
    end: [['vale', 'Oiii! Você é o Pietro, né? Vou te chamar de Pi! Pi, me ajuda a achar o mercado?'], ['pietro', 'É... é ali na frente. E eu sou casado, viu? Com a Ana Julia.'], ['narr', 'Do outro lado da praça, alguém de cabelo cacheado ouviu tudo.'], ['ana', '...Pi?!']] },
  { id: 's_pi2', ch: 3, who: 'ana', t: 'Tirar satisfação', d: 'Encontre a Valentina na praça. Hoje ela vai ver quem é a Ana Julia.', on: 'talk', it: 'vale', n: 1, lvl: 5, xp: 40, $: 0, pre: 's_pi1',
    end: [['ana', 'Valentina, né? Então... "Pi"?'], ['vale', 'Aaai, você é a esposa! Eu chamo todo mundo de apelido, juro! O padre eu chamo de Tonhão.'], ['ana', 'Hm. Resolve na quadra: uma partida de vôlei. Se eu ganhar, o apelido dele é só meu.'], ['vale', 'Fechado! Mas eu fui do time da escola, hein!']] },
  { id: 's_pi3', ch: 3, who: 'ana', t: 'Duelo na quadra', d: 'Vença a Valentina no vôlei (na quadra da vila).', on: 'volley', n: 1, lvl: 5, xp: 90, $: 60, pre: 's_pi2', hard: 1,
    end: [['vale', 'Tá bom, tá bom! Você joga demais. Prometo: nada de "Pi". Ele é o Pietro.'], ['ana', 'Pode chamar de Pietro mesmo. "Neco" é só meu.'], ['vale', 'Amigas? Eu trago bolo de fubá pra fazer as pazes!'], ['ana', 'Amigas. Mas o bolo tem que ser grande.']] },
  { id: 's_pi4', ch: 3, who: 'pietro', t: 'Buquê de paz', d: 'Mesmo sem ter feito nada, leve flores pra Ana Julia.', on: 'gift', it: ['buque', 'rosa', 'girassol'], to: 'ana', n: 1, lvl: 5, xp: 60, $: 30, pre: 's_pi3' },
  { id: 's_pi5', ch: 3, who: 'coop', near: 1, t: 'Pôr do sol no píer', d: 'Fiquem juntos no píer do lago entre 17h e 19h.', on: 'dock', hours: [17, 19], n: 1, lvl: 5, xp: 150, $: 80, pre: 's_pi4',
    end: [['pietro', 'Sabe que só existe uma Piquituxa no mundo, né?'], ['ana', 'Eu sei, Neco. Eu fiquei com ciúmes porque eu te amo demais.'], ['pietro', 'E eu amo esse seu ciúme de óculos tortos.'], ['ana', 'Não estão tortos! ...Estão?'], ['narr', 'O sol se pôs devagar, como se o sonho quisesse que aquele momento durasse mais.']] },
  // Capítulo 4 — Natal (dezembro)
  { id: 'n_arvore', ch: 4, who: 'any', t: 'Árvore de Natal', d: 'Compre a Árvore de Natal na Casa & Decor e monte em casa.', on: 'decor', it: 'arvore', n: 1, lvl: 1, month: 11, xp: 50, $: 0 },
  { id: 'n_luzes', ch: 4, who: 'pietro', t: 'Pisca-pisca', d: 'A Ana Julia ama o Natal. Coloque o pisca-pisca na casa (Casa & Decor).', on: 'decor', it: 'luzes', n: 1, lvl: 1, month: 11, xp: 60, $: 0 },
  { id: 'n_panetone', ch: 4, who: 'ana', t: 'Panetone caseiro', d: 'Asse um panetone (trigo, ovo, uva).', on: 'cook', it: 'panetone', n: 1, lvl: 1, month: 11, xp: 70, $: 40 },
  { id: 'n_boneco', ch: 4, who: 'any', t: 'Neve no Brasil?', d: 'Está nevando no sítio. Isso é estranho... Faça um boneco de neve perto da casa.', on: 'snowman', n: 1, lvl: 1, month: 11, xp: 40, $: 20,
    end: [['narr', 'Neve, calor de dezembro e um boneco de neve de chapéu de palha. Ninguém achou estranho. Quase ninguém.']] },
  { id: 'n_presenteP', ch: 4, who: 'pietro', t: 'Amigo secreto a dois (Pietro)', d: 'Dê um presente de Natal pra Ana Julia.', on: 'gift', to: 'ana', it: '*gift', n: 1, lvl: 1, month: 11, xp: 70, $: 0 },
  { id: 'n_presenteA', ch: 4, who: 'ana', t: 'Amigo secreto a dois (Ana Julia)', d: 'Dê um presente de Natal pro Pietro.', on: 'gift', to: 'pietro', it: '*gift', n: 1, lvl: 1, month: 11, xp: 70, $: 0 },
  { id: 'n_ceia', ch: 4, who: 'any', t: 'A ceia', d: 'Prepare a Ceia de Natal (peru, arroz, abóbora).', on: 'cook', it: 'ceia', n: 1, lvl: 2, month: 11, xp: 120, $: 80 },
  { id: 'n_missa', ch: 4, who: 'coop', near: 1, t: 'Missa do Galo', d: 'Vão juntos à igreja à noite (depois das 20h) em dezembro.', on: 'church', hours: [20, 24], n: 1, lvl: 1, month: 11, xp: 150, $: 60,
    end: [['padre', 'Feliz Natal, Pietro e Ana Julia! Que o menino Jesus abençoe vocês.'], ['ana', 'Neco, é o melhor Natal da minha vida.'], ['pietro', 'Você diz isso todo ano.'], ['ana', 'E todo ano é verdade!']] },
  // Capítulo 5 — Aniversário da Ana Julia (janeiro)
  { id: 'b_ana1', ch: 5, who: 'pietro', t: 'Operação surpresa', d: 'Combine a surpresa em segredo: converse com a Dona Cida, a Lúcia do salão e o Zé da lanchonete.', on: 'talk', it: ['cida', 'lucia', 'ze'], uniq: 1, n: 3, lvl: 1, month: 0, xp: 60, $: 0 },
  { id: 'b_ana2', ch: 5, who: 'pietro', t: 'Bolo de morango', d: 'Asse um bolo de aniversário.', on: 'cook', it: 'bolo', n: 1, lvl: 1, month: 0, xp: 80, $: 0, pre: 'b_ana1' },
  { id: 'b_ana3', ch: 5, who: 'pietro', t: 'Casa em festa', d: 'Compre Balões e faixa de festa na Casa & Decor.', on: 'decor', it: 'baloes', n: 1, lvl: 1, month: 0, xp: 50, $: 0, pre: 'b_ana2' },
  { id: 'b_ana4', ch: 5, who: 'coop', near: 1, t: 'A GRANDE SURPRESA', d: 'Levem a Ana Julia pra sala de casa. (Os dois juntos na sala.)', on: 'party', n: 1, lvl: 1, month: 0, xp: 250, $: 150, pre: 'b_ana3', cut: 'partyAna' },
  // Capítulo 6 — Aniversário do Pietro (junho)
  { id: 'b_pi1', ch: 6, who: 'ana', t: 'Churrasco de aniversário', d: 'Prepare um churrasco caprichado.', on: 'cook', it: 'churrasco', n: 1, lvl: 1, month: 5, xp: 70, $: 0 },
  { id: 'b_pi2', ch: 6, who: 'ana', t: 'Presente de piloto', d: 'Compre uma Camisa de F1 na Boutique e dê pro Pietro.', on: 'gift', it: 'camisaf1', to: 'pietro', n: 1, lvl: 1, month: 5, xp: 80, $: 0, pre: 'b_pi1' },
  { id: 'b_pi3', ch: 6, who: 'coop', near: 1, t: 'Festa do Pietro', d: 'Os dois juntos na sala de casa.', on: 'party', n: 1, lvl: 1, month: 5, xp: 250, $: 150, pre: 'b_pi2', cut: 'partyPi' },
  // Capítulo 7 — A tempestade (triste/suspense)
  { id: 't_1', ch: 7, who: 'any', t: 'Cadê o Paçoca?', d: 'Depois do trovão, o Paçoca sumiu! Procure pistas: fale com o Tico na vila.', on: 'talk', it: 'tico', n: 1, lvl: 7, xp: 40, $: 0,
    end: [['tico', 'Eu vi um salsichinha malhado correndo pro lado do lago! Ele tava com medo do trovão...'], ['narr', 'O céu escureceu. Ninguém no sítio conseguia sorrir direito.']] },
  { id: 't_2', ch: 7, who: 'any', t: 'Pegadas na lama', d: 'Procure pistas perto do lago e do galinheiro (3 lugares marcados).', on: 'clue', n: 3, uniq: 1, lvl: 7, xp: 60, $: 0, pre: 't_1' },
  { id: 't_3', ch: 7, who: 'coop', near: 1, t: 'Ninguém solta a mão de ninguém', d: 'Encontrem o Paçoca juntos: ele está escondido no galinheiro. Façam carinho nele.', on: 'pet', n: 1, lvl: 7, xp: 200, $: 50, pre: 't_2',
    end: [['ana', 'PAÇOCA! Seu bobo, a gente ficou desesperado!'], ['pietro', 'Ele tava protegendo os pintinhos da chuva, Piquituxa. Olha.'], ['ana', '...Ele é igual você. Faz drama, mas tem o coração enorme.'], ['narr', 'Naquela noite, os três dormiram amontoados no sofá.']] },
  // Capítulo 8 — Coisas estranhas
  { id: 'e_gato', ch: 8, who: 'any', t: 'O gato que fala', d: 'À noite, um gato aparece na cerca da horta. Vá falar com ele.', on: 'talk', it: 'gato', n: 1, lvl: 8, xp: 50, $: 0, hours: [19, 24],
    end: [['gato', 'Boa noite. Eu sou o Sr. Bigode. Não se assuste: gatos falam em sonhos.'], ['gato', 'Vocês nunca acharam estranho o tempo passar tão rápido? Meses que duram uma tarde?'], ['gato', 'Procurem o Peixe-Lua, o relógio que anda pra trás e a porta que não existia.']] },
  { id: 'e_peixe', ch: 8, who: 'pietro', t: 'O Peixe-Lua', d: 'Pesque à noite no lago até fisgar o Peixe-Lua.', on: 'fish', it: 'peixelua', n: 1, lvl: 8, xp: 120, $: 0, pre: 'e_gato' },
  { id: 'e_relogio', ch: 8, who: 'ana', t: 'O relógio da sala', d: 'O relógio da sala está andando pra trás. Vá olhar.', on: 'clock', n: 1, lvl: 8, xp: 80, $: 0, pre: 'e_gato',
    end: [['ana', 'Os ponteiros estão girando ao contrário... e no lugar dos números tem escrito "acorda".'], ['ana', 'Que sonho esquisito... sonho?']] },
  { id: 'e_porta', ch: 8, who: 'coop', near: 1, t: 'A porta que não existia', d: 'Uma porta nova apareceu no ateliê. Abram juntos.', on: 'door', n: 1, lvl: 9, xp: 200, $: 0, pre: 'e_relogio',
    end: [['narr', 'Atrás da porta: dois quartos. Um em cada lado de uma cidade. Em cada cama, um celular aceso: "Em ligação".'], ['pietro', 'Piquituxa... esse quarto é o meu. O de verdade.'], ['ana', 'E aquele é o meu. A gente... tá dormindo na ligação?'], ['gato', 'Quando estiverem prontos, durmam juntos no quarto do sítio. E acordem.']] },
  // Capítulo 9 — O despertar
  { id: 'f_fim', ch: 9, who: 'coop', near: 1, t: 'O despertar', d: 'Quando estiverem prontos: à noite (depois das 20h), deitem juntos na cama do quarto.', on: 'sleep', hours: [20, 24], n: 1, lvl: 12, xp: 500, $: 500, pre: 'e_porta', cut: 'ending' },
  // Depois do salto
  { id: 'a_novo', ch: 10, after: 1, who: 'any', t: 'O sítio, 5 anos depois', d: 'Conheça o gazebo novo no lago.', on: 'dock', n: 1, lvl: 1, xp: 80, $: 100 },
  { id: 'a_votos', ch: 10, after: 1, who: 'coop', near: 1, t: 'Renovação dos votos', d: 'Vão juntos à igreja renovar os votos.', on: 'church', n: 1, lvl: 1, xp: 300, $: 200, cut: 'vows' },
  { id: 'a_mundo', ch: 10, after: 1, who: 'any', t: 'Volta ao mundo', d: 'Viaje para 4 cidades diferentes.', on: 'trip', uniq: 1, n: 4, lvl: 1, xp: 300, $: 300 },
  { id: 'a_pintora', ch: 10, after: 1, who: 'any', t: 'Exposição do casal', d: 'Pinte mais 3 quadros e exponha na Galeria.', on: 'expo', n: 3, lvl: 1, xp: 200, $: 150 },
  // Capítulo 11 — A Vila Aurora (lore da vila)
  { id: 'v_1', ch: 11, who: 'any', t: 'As rosas da Dona Neide', d: 'A Neide da floricultura sempre fala de um tal de Bento. Vá conversar com ela na vila.', on: 'talk', it: 'neide', n: 1, lvl: 3, xp: 50, $: 30,
    end: [['neide', 'Você achou um papel brilhando por aí? Não? Então ainda vai achar.'], ['neide', 'Meu Bento dizia que essa vila foi sonhada. Que cada pedaço dela caiu de um caderno: o Diário do Sonho.'], ['neide', 'As páginas se espalharam pelo sítio, pela vila e até pela casa de vocês. Junta elas, meu bem. Elas contam de onde a gente veio.'], ['narr', 'Novo: páginas brilhantes do Diário do Sonho aparecem pelo mapa. Veja em Menu → Diário do Sonho.']] },
  { id: 'v_2', ch: 11, who: 'any', t: 'Páginas perdidas', d: 'Encontrem 3 páginas do Diário do Sonho (papéis brilhando pelo mapa).', chk: () => pagesN() >= 3, lvl: 3, xp: 70, $: 60, pre: 'v_1' },
  { id: 'v_3', ch: 11, who: 'any', t: 'Mãos que ajudam', d: 'Entreguem 3 pedidos no Quadro de pedidos da praça.', on: 'request', n: 3, lvl: 3, xp: 80, $: 80, pre: 'v_1' },
  { id: 'v_4', ch: 11, who: 'any', t: 'Rostos amigos', d: 'Cheguem a 2 corações com 2 moradores (conversem todo dia e deem presentes).', chk: () => FRIENDS.filter(f => hearts(f) >= 2).length >= 2, lvl: 3, xp: 80, $: 60, pre: 'v_1' },
  { id: 'v_5', ch: 11, who: 'coop', near: 1, t: 'A história da vila', d: 'Vão juntos conversar com o padre: ele sabe como a Vila Aurora começou.', on: 'talk', it: 'padre', n: 1, lvl: 3, xp: 200, $: 120, pres: ['v_2', 'v_3', 'v_4'],
    end: [['padre', 'Sentem aqui. Essa história eu só conto pra quem já ajudou a vila.'], ['padre', 'Muito tempo atrás, um casal dormia longe um do outro, em ligação. Cada um sonhava com o mesmo lugar: um sítio, uma igreja, uma praça.'], ['padre', 'Eles se chamavam de Sonhadores. Quando acordaram, o lugar ficou. Esperando o próximo casal que sonhasse junto.'], ['ana', 'O próximo casal... somos nós?'], ['padre', 'Olhem pro lago hoje à noite. O farol velho, que ninguém acende há anos... acho que ele acabou de acordar.'], ['narr', 'Novo: o Farol do lago acende à noite. Peixes novos aparecem perto dele.']] },
  // Capítulo 12 — O Farol do lago
  { id: 'fa_1', ch: 12, who: 'any', t: 'Luz no lago', d: 'À noite, vá até o píer ver o farol aceso.', on: 'farol', n: 1, lvl: 6, xp: 60, $: 40, pre: 'v_5',
    end: [['narr', 'O facho do farol passou devagar pela água. Por um segundo, o reflexo mostrou um quarto com a luz do celular acesa.'], [null, 'Você viu isso?!']] },
  { id: 'fa_2', ch: 12, who: 'pietro', t: 'A carpa dourada', d: 'Pesque uma Carpa dourada. Ela só aparece à noite, com o farol aceso.', on: 'fish', it: 'carpa', n: 1, lvl: 6, xp: 120, $: 80, pre: 'fa_1',
    end: [['pietro', 'Piquituxa, olha o tamanho! E ela brilha!'], ['narr', 'A Hana dizia: quando a carpa dourada aparece, alguém muito longe está pensando em você.']] },
  { id: 'fa_3', ch: 12, who: 'ana', t: 'O farol na tela', d: 'Pinte um quadro no cavalete (de preferência o farol, mas vale qualquer um).', on: 'paint', n: 1, lvl: 6, xp: 100, $: 60, pre: 'fa_1' },
  { id: 'fa_4', ch: 12, who: 'any', t: 'Meio diário', d: 'Encontrem 10 páginas do Diário do Sonho.', chk: () => pagesN() >= 10, lvl: 6, xp: 150, $: 120, pre: 'fa_1' },
  { id: 'fa_5', ch: 12, who: 'coop', near: 1, t: 'O guardião', d: 'À noite, fiquem juntos no píer olhando o farol.', on: 'farol', n: 1, lvl: 6, xp: 300, $: 200, pres: ['fa_2', 'fa_3', 'fa_4'],
    end: [['gato', 'Boa noite, Sonhadores. Sim, eu chamo vocês assim agora.'], ['gato', 'Eu sou o guardião desse sonho. Fui o gato de um casal antigo. Quando eles acordaram, eu fiquei, cuidando do farol.'], ['gato', 'O farol acende quando alguém do sonho se lembra do outro. Ele está aceso todas as noites desde que vocês chegaram.'], ['pietro', 'E o que acontece se a gente completar o Diário?'], ['gato', 'Aí o céu inteiro acende. Mas isso só depois que vocês acordarem. Um sonho completo precisa de gente acordada pra guardar.']] },
  // Capítulo 13 — Os Sonhadores (depois do despertar)
  { id: 'so_1', ch: 13, after: 1, who: 'any', t: 'Família escolhida', d: 'Cheguem a 6 corações com 3 moradores.', chk: () => FRIENDS.filter(f => hearts(f) >= 6).length >= 3, lvl: 1, xp: 250, $: 250 },
  { id: 'so_2', ch: 13, after: 1, who: 'any', t: 'Quase todo o Diário', d: 'Encontrem 20 páginas do Diário do Sonho.', chk: () => pagesN() >= 20, lvl: 1, xp: 300, $: 300 },
  { id: 'so_3', ch: 13, after: 1, who: 'any', t: 'Coração da vila', d: 'Entreguem 25 pedidos no Quadro de pedidos (no total).', chk: () => ((W.st && W.st.req) || 0) >= 25, lvl: 1, xp: 300, $: 300 },
  { id: 'so_4', ch: 13, after: 1, who: 'coop', near: 1, t: 'A aurora', d: 'À noite, os dois juntos no píer. A vila inteira vai estar lá.', on: 'farol', n: 1, lvl: 1, xp: 800, $: 1000, pres: ['so_1', 'so_2', 'so_3'], cut: 'aurora', fx: () => { patch({ flags: { aurora: 1 } }); givePage(24, true); } }
];
const CHAPTERS = { 1: 'Recém-casados', 2: 'Vida na vila', 3: 'Pi?!', 4: 'O Natal da Ana Julia', 5: 'Aniversário da Ana Julia', 6: 'Aniversário do Pietro', 7: 'A tempestade', 8: 'Coisas estranhas', 9: 'O despertar', 10: 'Isso é o agora', 11: 'A Vila Aurora', 12: 'O Farol do lago', 13: 'Os Sonhadores', 0: 'Missões do dia' };

// missões do dia (infinitas): sorteadas pelo número do dia
const DAILY = {
  pietro: [
    { t: 'Surpresa do dia', d: 'Dê qualquer presente pra Ana Julia.', on: 'gift', to: 'ana', n: 1 },
    { t: 'Comida japonesa pra ela', d: 'Dê sushi pra Ana Julia.', on: 'gift', it: 'sushi', to: 'ana', n: 1 },
    { t: 'Pescador', d: 'Pesque 3 peixes.', on: 'fish', n: 3 },
    { t: 'Engenheiro em casa', d: 'Trabalhe no computador do escritório.', on: 'job', n: 1 },
    { t: 'Flores no correio', d: 'Deixe uma flor pra Ana Julia.', on: 'gift', it: ['girassol', 'rosa', 'buque'], to: 'ana', n: 1 },
    { t: 'Futebol', d: 'Ganhe nos pênaltis.', on: 'soccer', n: 1 },
    { t: 'Bilhetinho', d: 'Escreva um bilhete de amor pra Ana Julia (caixa de correio).', on: 'gift', it: 'bilhete', to: 'ana', n: 1 }
  ],
  ana: [
    { t: 'Mimo pro Pietro', d: 'Dê qualquer presente pro Pietro.', on: 'gift', to: 'pietro', n: 1 },
    { t: 'Advogada do sítio', d: 'Resolva um caso no escritório.', on: 'job', n: 1 },
    { t: 'Vôlei', d: 'Ganhe uma partida de vôlei.', on: 'volley', n: 1 },
    { t: 'Leitura', d: 'Leia na estante da sala.', on: 'read', n: 1 },
    { t: 'Ateliê', d: 'Pinte um quadro.', on: 'paint', n: 1 },
    { t: 'Bilhetinho', d: 'Escreva um bilhete de amor pro Pietro (caixa de correio).', on: 'gift', it: 'bilhete', to: 'pietro', n: 1 },
    { t: 'Comidinha', d: 'Cozinhe 2 pratos.', on: 'cook', n: 2 }
  ],
  any: [
    { t: 'Horta em dia', d: 'Colha 8 itens da horta.', on: 'harvest', n: 8 },
    { t: 'Leiteira', d: 'Ordenhe a vaca Mimosa.', on: 'milk', n: 1 },
    { t: 'Feira', d: 'Venda 12 itens.', on: 'sell', n: 12 },
    { t: 'Au-au', d: 'Faça carinho nos cachorros 3 vezes.', on: 'pet', n: 3 },
    { t: 'Capina', d: 'Corte 5 matinhos pelo sítio.', on: 'weed', n: 5 },
    { t: 'Lenha', d: 'Corte 2 árvores (elas crescem de novo).', on: 'chop', n: 2 }
  ],
  coop: [
    { t: 'Missa de domingo', d: 'Vão juntos à igreja.', on: 'church', n: 1, near: 1 },
    { t: 'Pescaria a dois', d: 'Pesquem juntos (com o outro perto).', on: 'fish', n: 2, near: 1 },
    { t: 'Cineminha', d: 'Vão juntos ao cinema.', on: 'cinema', n: 1, near: 1 },
    { t: 'Fim de tarde no píer', d: 'Fiquem juntos no píer.', on: 'dock', n: 1, near: 1 },
    { t: 'Jogatina', d: 'Joguem videogame juntos.', on: 'tv', n: 1, near: 1 }
  ]
};
