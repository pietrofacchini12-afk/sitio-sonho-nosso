// ===================== v14.2: as missões principais viram cutscenes LONGAS =====================
const FARM_HOUSE = [tc(22), tc(11)], PIER = [tc(28), tc(23)], COOP = [tc(33), tc(8)], SOFA = [tc(8), tc(13)], CHURCH = [tc(8), tc(12)];
const LONG = {
  c1_igreja: [
    { map: 'town', at: CHURCH, npcs: ['padre'], big: 'Primeira missa de casados', lines: [
      ['narr', 'Domingo de manhã. O sino da Igreja Nossa Senhora do Sonho tocou três vezes.'], ['ana', 'Neco, arruma essa gola. Todo mundo vai olhar pra gente.'], ['pietro', 'Ninguém vai olhar pra minha gola, Piquituxa.'], ['ana', 'A Dona Cida vai. Ela olha tudo.'],
      ['padre', 'Ora, ora! O casal novo do sítio! Entrem, entrem.'], ['padre', 'Que alegria ver o Pietro e a Ana Julia aqui juntos! Deus abençoe esse lar.'], ['narr', 'Na hora do abraço da paz, metade da igreja se virou pra cumprimentar os recém-casados.']] },
    { map: 'town', at: CHURCH, npcs: ['padre'], z: 2.8, lines: [
      ['ana', 'Neco, segura minha mão na hora do abraço da paz.'], ['pietro', 'Sempre, Piquituxa.'], ['ana', 'Sabe o que eu pedi na oração?'], ['pietro', 'O quê?'], ['ana', 'Que essa casa seja leve. Que a gente brigue pouco e ria muito.'],
      ['pietro', 'Eu pedi pra você nunca descobrir que eu como o chocolate escondido do armário.'], ['ana', 'NECO.'], ['pietro', 'Brincadeira! (Não é.)'], ['padre', 'Ide em paz. E sem brigar por chocolate, por favor.']] }],
  c2_pomar: [
    { map: 'farm', at: [tc(17), tc(15)], big: 'Nosso pomar', lines: [
      ['narr', 'Uma muda pequena, um buraco na terra e dois pares de mãos sujas.'], ['pietro', 'Calculei a profundidade: 40 centímetros. Nem mais, nem menos.'], ['ana', 'Neco, é uma árvore. Ela não lê planilha.'], ['pietro', 'Ela vai crescer certinha. Engenharia de raiz.'],
      ['ana', 'Sabe quanto tempo uma árvore dessas leva pra dar fruto?'], ['pietro', 'Uns três anos.'], ['ana', 'Então daqui a três anos a gente vai estar aqui, comendo fruta da nossa árvore.'], ['pietro', 'E daqui a trinta, sentado na sombra dela.'],
      ['ana', 'Promete que a gente vai estar aqui pra ver?'], ['pietro', 'Prometo. Eu e você, e o Paçoca velhinho.'], ['narr', 'O Paçoca cavou do lado e enterrou um osso. Pra árvore, disse ele, em latido.']] }],
  s_pi1: [
    { map: 'town', spot: /^Fonte da praça/, npcs: ['vale'], big: 'A moça nova da praça', lines: [
      ['narr', 'Uma moça ruiva, com uma mala enorme e um mapa de cabeça pra baixo, parada no meio da praça.'], ['pietro', 'Oi! Bem-vinda à Vila Aurora. Tá perdida?'], ['vale', 'Oiii! Totalmente! Você é o Pietro, né? O engenheiro do sítio? Todo mundo fala de você!'],
      ['pietro', 'Falam? Bem, eu espero.'], ['vale', 'Vou te chamar de Pi! Pi, me ajuda a achar o mercado?'], ['pietro', 'É... é ali na frente. E eu sou casado, viu? Com a Ana Julia.'], ['vale', 'Ah, que fofo! Valeu, Pi!']] },
    { map: 'town', spot: /^Fonte da praça/, z: 2.8, lines: [
      ['narr', 'Do outro lado da praça, segurando duas sacolas de mercado, alguém de cabelo cacheado ouviu tudo.'], ['ana', '...Pi?!'], ['ana', '(Pi. PI. Quem chama meu marido de PI?)'], ['ana', '(Calma, Ana Julia. Você é advogada. Você analisa as provas antes de julgar.)'], ['ana', '(Prova número um: ela chamou ele de Pi. Prova número dois: ela sorriu. Culpada.)'], ['narr', 'O Pietro, inocente, acenou de longe. Não fazia ideia da tempestade que vinha.']] }],
  s_pi2: [
    { map: 'town', spot: /^Fonte da praça/, npcs: ['vale'], big: 'Tirar satisfação', lines: [
      ['narr', 'A Ana Julia atravessou a praça com passos firmes. Os pombos saíram da frente.'], ['ana', 'Valentina, né? Então... "Pi"?'], ['vale', 'Aaai, você é a esposa! Que linda! Seu cabelo é muito lindo!'], ['ana', '(Ela tá tentando me desarmar com elogio. Conheço essa tática.)'],
      ['ana', 'Obrigada. Mas voltando: "Pi"?'], ['vale', 'Eu chamo todo mundo de apelido, juro! O padre eu chamo de Tonhão. O Seu Zé eu chamo de Zezinho.'], ['ana', 'O padre deixa você chamar ele de Tonhão?'], ['vale', 'Ele ainda não sabe.']] },
    { map: 'town', spot: /^Fonte da praça/, npcs: ['vale'], z: 2.8, lines: [
      ['ana', 'Hm. Vamos resolver como pessoas civilizadas. Na quadra.'], ['vale', 'Na quadra?'], ['ana', 'Uma partida de vôlei. Se eu ganhar, o apelido dele é só meu.'], ['vale', 'Fechado! Mas aviso: eu fui do time da escola, hein!'],
      ['ana', 'E eu fui do time da faculdade. E do time do condomínio. E do time da praia.'], ['vale', '...eu tô começando a ficar com medo.'], ['narr', 'Lá do mercado, o Pietro olhava as duas sem entender por que a esposa estava alongando o braço.']] }],
  s_pi3: [
    { map: 'town', spot: /^Quadra/, npcs: ['vale'], big: 'Depois do duelo', lines: [
      ['narr', 'Cinco a três. A última cortada da Ana Julia quase derrubou a rede.'], ['vale', 'Tá bom, tá bom! Você joga demais! Eu me rendo!'], ['ana', '(ofegante) Eu... avisei.'],
      ['vale', 'Prometo: nada de "Pi". Ele é o Pietro. Só Pietro. Pietro com P maiúsculo.'], ['ana', 'Pode chamar de Pietro mesmo. "Neco" é só meu.'], ['vale', 'Neco! Que coisa mais fofa! Por que Neco?'], ['ana', 'Isso é segredo de casal.']] },
    { map: 'town', spot: /^Quadra/, npcs: ['vale'], z: 2.7, lines: [
      ['vale', 'Sabe... eu cheguei na vila sem conhecer ninguém. Fiquei nervosa e saí chamando todo mundo de apelido.'], ['ana', '...sério?'], ['vale', 'Sério. É meu jeito de fazer amizade rápido. Às vezes dá errado.'], ['ana', 'Deu um pouquinho errado.'], ['vale', 'Deu muito errado.'],
      ['narr', 'As duas riram ao mesmo tempo.'], ['vale', 'Amigas? Eu trago bolo de fubá pra fazer as pazes!'], ['ana', 'Amigas. Mas o bolo tem que ser grande.'], ['vale', 'Gigante. E eu te ensino meu saque se você me ensinar essa cortada.']] }],
  s_pi4: [
    { map: 'house', at: SOFA, sit: 1, big: 'Buquê de paz', lines: [
      ['narr', 'O Pietro entrou em casa escondendo alguma coisa nas costas. Muito mal escondida.'], ['ana', 'Neco, tô vendo as flores.'], ['pietro', 'Que flores?'], ['ana', 'As flores. Atrás de você. Que tão aparecendo pelos dois lados.'],
      ['pietro', 'Ah, essas. São pra você.'], ['ana', 'Por quê? Você não fez nada.'], ['pietro', 'Exatamente. Eu não fiz nada, mas você ficou triste. E quando você fica triste, eu levo flor. É a regra.'],
      ['ana', 'Quem fez essa regra?'], ['pietro', 'Eu. Agora. Mas vale pra sempre.'], ['ana', '...você é muito bobo, sabia?'], ['pietro', 'Sabia. Mas sou o seu bobo.'], ['narr', 'Ela colocou as flores na mesa da sala. E sorriu pra elas a noite inteira.']] }],
  s_pi5: [
    { map: 'farm', at: PIER, sit: 1, dir: 3, big: 'Pôr do sol no píer', lines: [
      ['narr', 'O céu ficou laranja, depois rosa, depois roxo.'], ['pietro', 'Sabe que só existe uma Piquituxa no mundo, né?'], ['ana', 'Eu sei, Neco.'], ['ana', 'Desculpa pelo ciúme da Valentina. Eu fiz uma tempestade num copo d\'água.'],
      ['pietro', 'Não pede desculpa.'], ['ana', 'Eu fiquei com ciúmes porque eu te amo demais.'], ['pietro', 'E eu amo seu ciúme.'], ['ana', 'Ama?'], ['pietro', 'Amo. Quer dizer que você ainda acha que eu sou disputado. Faz bem pro ego.'], ['ana', 'Bobo.']] },
    { map: 'farm', at: PIER, sit: 1, dir: 3, z: 2.9, lines: [
      ['pietro', 'Mas fica tranquila. A vaga tá preenchida desde 2025.'], ['ana', 'Contrato vitalício?'], ['pietro', 'Com cláusula de multa altíssima. Você que redigiu.'], ['ana', 'Eu redijo bem.'],
      ['pietro', 'A gente ficou um ano inteiro longe, Piquituxa. Ninguém chegou nem perto de abalar a gente. Não vai ser um "Pi" que vai.'], ['ana', 'Um ano inteiro. E eu achando que ia morrer de saudade.'], ['pietro', 'E aqui estamos. No mesmo píer.'],
      ['narr', 'O sol se pôs devagar, como se o sonho quisesse que aquele momento durasse mais.']] }],
  n_boneco: [
    { map: 'farm', at: FARM_HOUSE, big: 'Neve no Brasil?', lines: [
      ['narr', 'Dezembro, calor de trinta graus... e neve caindo no quintal.'], ['ana', 'Neco. Tá nevando.'], ['pietro', 'Tá. E tá trinta graus.'], ['ana', 'Isso faz algum sentido pra você?'], ['pietro', 'Nenhum. Mas a física pode tirar férias no Natal.'],
      ['narr', 'Os dois fizeram um boneco de neve. Chapéu de palha, nariz de cenoura e um cachecol que a Ana Julia nem lembrava de ter.'], ['ana', 'Ele parece com você.'], ['pietro', 'Com cara de palhaço?'], ['ana', 'Com cara de quem tá feliz.'],
      ['narr', 'Ninguém achou estranho. Quase ninguém. Lá na cerca, dois olhos amarelos observavam tudo.']] }],
  n_missa: [
    { map: 'town', at: CHURCH, npcs: ['padre', 'cida'], big: '🎄 Missa do Galo', lines: [
      ['narr', 'Meia-noite. Velas acesas, cheiro de panetone vindo da casa da Dona Cida, a vila inteira na igreja.'], ['padre', 'Feliz Natal, Pietro e Ana Julia! Que o menino Jesus abençoe vocês.'], ['cida', 'Ai, olha eles! O primeiro Natal casados! Eu trouxe rabanada!'],
      ['ana', 'Neco, é o melhor Natal da minha vida.'], ['pietro', 'Você diz isso todo ano.'], ['ana', 'E todo ano é verdade!']] },
    { map: 'town', at: CHURCH, z: 2.9, lines: [
      ['ana', 'Sabe do que eu mais lembro do Natal que a gente passou longe?'], ['pietro', 'Da chamada de vídeo que travou bem na hora da meia-noite?'], ['ana', 'Isso! A gente se desejou feliz Natal com a cara congelada.'], ['pietro', 'Você ficou congelada de boca aberta por um minuto inteiro.'],
      ['ana', 'E você esperou. Não desligou.'], ['pietro', 'Eu nunca desligo, Piquituxa.'], ['ana', 'Esse ano não precisa de ligação.'], ['pietro', 'Esse ano eu posso te dar um abraço de verdade. Feliz Natal.'], ['narr', 'Lá fora, começou a nevar de novo. Em pleno verão. Ninguém reclamou.']] }],
  b_ana1: [
    { map: 'town', spot: /^Fonte da praça/, npcs: ['cida', 'lucia', 'ze'], big: '🤫 Operação surpresa', lines: [
      ['pietro', 'Pessoal, reunião secreta. Ninguém pode contar pra Ana Julia.'], ['cida', 'Eu sou um túmulo, meu filho.'], ['lucia', 'A Cida contou pra vila inteira que o Zé pintou o cabelo.'], ['ze', 'E eu nem pintei!'],
      ['pietro', 'O plano: bolo de morango, balões, a sala toda enfeitada. Ela chega e... surpresa.'], ['lucia', 'E ela vai estar com o cabelo pronto. Eu dou um jeito de chamar ela pro salão.'], ['ze', 'E eu faço os salgadinhos. Coxinha de frango e bolinho de queijo.'],
      ['cida', 'E eu... eu vou ficar quieta. Muito quieta.'], ['pietro', 'Dona Cida, é o mais importante.'], ['cida', 'Eu sei, meu filho. É o mais difícil também.'], ['narr', 'Três dias depois, ninguém tinha contado nada. Um milagre na Vila Aurora.']] }],
  t_1: [
    { map: 'farm', at: FARM_HOUSE, big: '⛈ A tempestade', lines: [
      ['narr', 'O céu ficou preto no meio da tarde. Um trovão sacudiu as janelas do sítio.'], ['ana', 'Neco! Cadê o Paçoca?!'], ['pietro', 'Ele tava aqui agora mesmo, no tapete...'], ['ana', 'A porta tá aberta. Ele saiu correndo com o trovão!'],
      ['pietro', 'Calma. Calma. Ele não vai longe. Eu vou procurar.'], ['ana', 'A gente vai procurar. Junto.']] },
    { map: 'town', spot: /^Fonte da praça/, npcs: ['tico'], z: 2.7, lines: [
      ['tico', 'Eu vi! Eu vi um salsichinha malhado correndo pro lado do lago!'], ['tico', 'Ele tava com medo do trovão. As orelhinhas tavam pra trás.'], ['ana', 'Obrigada, Tico. Você foi muito corajoso de ficar olhando na chuva.'],
      ['tico', 'Acha ele, tá? Ele sempre me dá a patinha.'], ['pietro', 'A gente vai achar. Prometo.'], ['narr', 'O céu escureceu mais. Ninguém no sítio conseguia sorrir direito.']] }],
  t_3: [
    { map: 'farm', at: COOP, big: 'Ninguém solta a mão de ninguém', lines: [
      ['narr', 'Dentro do galinheiro, encolhido, molhado e tremendo: o Paçoca.'], ['ana', 'PAÇOCA! Seu bobo, a gente ficou desesperado!'], ['pietro', 'Espera, Piquituxa. Olha embaixo dele.'],
      ['narr', 'Debaixo da barriguinha do Paçoca, quatro pintinhos secos e quentinhos.'], ['pietro', 'Ele tava protegendo os pintinhos da chuva.'], ['ana', '...Ele é igual você. Faz drama, mas tem o coração enorme.'], ['pietro', 'Eu não faço drama.'], ['ana', 'Você chorou no final de Toy Story 3. Duas vezes.']] },
    { map: 'house', at: SOFA, sit: 1, z: 2.6, lines: [
      ['narr', 'Naquela noite, depois de um banho e muito cafuné, os três dormiram amontoados no sofá.'], ['ana', 'Neco... quando eu achei que tinha perdido ele, eu pensei em você.'], ['pietro', 'Em mim?'], ['ana', 'Na época da distância. Toda vez que a ligação caía, eu sentia isso. Esse aperto.'],
      ['pietro', 'E toda vez eu ligava de volta.'], ['ana', 'Toda vez.'], ['pietro', 'Ninguém solta a mão de ninguém. Nem do Paçoca.'], ['narr', 'O Paçoca roncou alto. Os dois riram baixinho pra não acordar ele.']] }],
  e_gato: [
    { map: 'farm', at: [tc(14), tc(15)], big: '🐈 O gato que fala', lines: [
      ['narr', 'Noite de lua cheia. Em cima da cerca da horta, um gato preto e branco, de bigode comprido, olhando fixo.'], [null, 'Psiu. Gatinho. Vem cá.'], ['gato', 'Boa noite.'], [null, '...'], [null, 'O GATO FALOU.'],
      ['gato', 'Eu sou o Sr. Bigode. Não se assuste: gatos falam em sonhos.'], [null, 'Em... sonhos?'], ['gato', 'Vocês nunca acharam estranho o tempo passar tão rápido? Meses que duram uma tarde?'], ['gato', 'Neve em dezembro, no calor? Uma vila que não está em mapa nenhum?']] },
    { map: 'farm', at: [tc(14), tc(15)], z: 2.9, lines: [
      [null, 'Eu sempre achei que era... sorte.'], ['gato', 'E é. Muita sorte. A maior que existe: sonhar junto com quem se ama.'], ['gato', 'Mas sonho tem fim. E vocês precisam estar prontos.'],
      ['gato', 'Procurem o Peixe-Lua, o relógio que anda pra trás e a porta que não existia.'], [null, 'E se a gente não quiser procurar?'], ['gato', 'Aí vocês ficam aqui. Felizes. Mas dormindo.'], ['gato', 'E o mundo lá fora esperando vocês acordarem juntos.'], ['narr', 'O gato pulou da cerca e sumiu no escuro. Ficou só o barulho dos grilos.']] }],
  e_relogio: [
    { map: 'house', at: [tc(10), tc(12)], big: '🕰 O relógio da sala', lines: [
      ['narr', 'Tic... tac... tac... tic. O relógio da sala fazia um barulho estranho.'], ['ana', 'Os ponteiros estão girando ao contrário...'], ['ana', 'E no lugar dos números... tem uma palavra escrita. Doze vezes.'], ['ana', '"Acorda."'],
      ['ana', 'Neco? Neco, vem ver isso!'], ['narr', 'O Pietro não estava em casa. Estava no lago, pescando o Peixe-Lua.'], ['ana', '(Calma. Calma. Advogada. Analisa as provas.)'], ['ana', '(Prova um: um gato que fala. Prova dois: um relógio que manda acordar. Prova três...)'],
      ['ana', '(Prova três: eu não lembro de como cheguei nesse sítio. Lembro do casamento. Depois... daqui.)'], ['ana', 'Que sonho esquisito...'], ['ana', '...sonho?'], ['narr', 'O relógio parou. E, por um segundo, a Ana Julia ouviu ao fundo uma respiração conhecida. Como numa ligação.']] }],
  e_porta: [
    { map: 'house', at: [tc(12), tc(8)], big: '🚪 A porta que não existia', lines: [
      ['narr', 'No ateliê, onde sempre houve uma parede, agora havia uma porta de madeira azul.'], ['pietro', 'Isso não tava aqui ontem.'], ['ana', 'Não tava aqui hoje de manhã.'], ['pietro', 'A maçaneta não gira.'], ['ana', 'Segura comigo.'],
      ['narr', 'As duas mãos na maçaneta. Ela girou.'], ['narr', 'Atrás da porta: dois quartos. Um em cada lado de uma cidade. Em cada cama, alguém dormindo. Em cada cama, um celular aceso: "Em ligação".']] },
    { map: 'house', at: [tc(12), tc(8)], z: 3, lines: [
      ['pietro', 'Piquituxa... esse quarto é o meu. O de verdade. Olha a camiseta na cadeira.'], ['ana', 'E aquele é o meu. Meu carregador no chão... meu travesseiro de unicórnio...'], ['ana', 'A gente... tá dormindo na ligação?'], ['pietro', 'Todo esse tempo. Cada um na sua cama, longe. E aqui, juntos.'],
      ['ana', 'Neco, eu tô com medo. E se a gente acordar e tudo isso sumir?'], ['pietro', 'O sítio pode sumir. A gente não.'], ['gato', 'Ele tem razão.'], ['ana', 'Sr. Bigode!'],
      ['gato', 'Quando estiverem prontos, durmam juntos no quarto do sítio. E acordem.'], ['gato', 'Sem pressa. O sonho espera. Mas a vida lá fora também.'], ['narr', 'A porta se fechou sozinha. Devagar. Como quem respeita uma decisão difícil.']] }],
  v_1: [
    { map: 'town', spot: /^Floricultura/, npcs: ['neide'], big: '🌹 As rosas da Dona Neide', lines: [
      ['neide', 'Entrem, meus queridos. Cuidado com o espinho, essa rosa é brava.'], ['ana', 'Dona Neide, quem é o Bento? A senhora sempre fala dele.'], ['neide', 'Meu marido. O homem mais teimoso e mais doce que já pisou nessa vila.'],
      ['neide', 'Ele plantava uma rosa pra mim em cada noite que a gente sonhava junto.'], ['pietro', 'Sonhava junto?'], ['neide', 'Você achou um papel brilhando por aí? Não? Então ainda vai achar.']] },
    { map: 'town', spot: /^Floricultura/, npcs: ['neide'], z: 2.8, lines: [
      ['neide', 'Meu Bento dizia que essa vila foi sonhada. Que cada pedaço dela caiu de um caderno: o Diário do Sonho.'], ['neide', 'As páginas se espalharam pelo sítio, pela vila e até pela casa de vocês.'], ['neide', 'Junta elas, meu bem. Elas contam de onde a gente veio.'],
      ['ana', 'A gente vai juntar todas, Dona Neide.'], ['neide', 'Eu sei. Vocês têm o mesmo olhar que eu e o Bento tínhamos. De quem encontrou o lugar certo.'], ['narr', 'Novo: páginas brilhantes do Diário do Sonho aparecem pelo mapa. Veja em Menu → Diário do Sonho.']] }],
  v_5: [
    { map: 'town', at: CHURCH, npcs: ['padre'], big: '⛪ A história da vila', lines: [
      ['padre', 'Sentem aqui. Essa história eu só conto pra quem já ajudou a vila.'], ['padre', 'Muito tempo atrás, um casal dormia longe um do outro, em ligação. Cada um sonhava com o mesmo lugar: um sítio, uma igreja, uma praça.'],
      ['padre', 'Eles se chamavam de Sonhadores. Quando acordaram, o lugar ficou. Esperando o próximo casal que sonhasse junto.'], ['ana', 'O próximo casal... somos nós?'], ['padre', 'Não só vocês. O Bento e a Neide também foram. Cada casal deixou um pedaço.']] },
    { map: 'town', at: CHURCH, npcs: ['padre'], z: 2.8, lines: [
      ['padre', 'O Bento e a Neide sonharam a praça e a floricultura. Outro casal, antes deles, sonhou essa igreja.'], ['ana', 'E a gente? O que a gente sonhou?'], ['padre', 'O sítio, minha filha. E acho que a praia também. Ela apareceu numa manhã, cheia de coqueiro, e ninguém estranhou.'],
      ['pietro', 'Padre, isso é muito pra um engenheiro processar.'], ['padre', 'Não precisa processar. Precisa cuidar. Uma vila sonhada só existe enquanto alguém cuida dela.'], ['padre', 'Olhem pro lago hoje à noite. O farol velho, que ninguém acende há anos... acho que ele acabou de acordar.'],
      ['narr', 'Novo: o Farol do lago acende à noite. Peixes novos aparecem perto dele.']] }],
  fa_1: [
    { map: 'farm', at: PIER, big: '🗼 Luz no lago', lines: [
      ['narr', 'Pela primeira vez em anos, o farol velho do lago estava aceso.'], ['narr', 'O facho passou devagar pela água. Uma vez. Duas.'], ['narr', 'Na terceira, o reflexo mostrou outra coisa: um quarto escuro, com a luz de um celular acesa na cabeceira.'],
      ['ana', 'Você viu isso?!'], ['pietro', 'Vi. Era um quarto.'], ['ana', 'Era o MEU quarto, Neco. O de verdade.'], ['pietro', 'Então o farol não ilumina o lago. Ilumina... o caminho de volta.'], ['narr', 'O facho passou de novo. Dessa vez, só água e estrelas.']] }],
  fa_5: [
    { map: 'farm', at: PIER, sit: 1, dir: 3, big: 'O guardião', lines: [
      ['narr', 'Noite. O farol aceso. Na ponta do píer, sentado como se fosse dono dele: o Sr. Bigode.'], ['gato', 'Boa noite, Sonhadores. Sim, eu chamo vocês assim agora.'], ['gato', 'Eu sou o guardião desse sonho. Fui o gato de um casal antigo: o Bento e a Neide.'],
      ['gato', 'Quando eles acordaram, eu fiquei. Cuidando do farol. Esperando os próximos.'], ['ana', 'Esperando a gente?'], ['gato', 'Esperando quem sonhasse com o mesmo amor. Demorou quarenta anos. Valeu a pena.']] },
    { map: 'farm', at: PIER, sit: 1, dir: 3, z: 3, lines: [
      ['gato', 'O farol acende quando alguém do sonho se lembra do outro. Ele está aceso todas as noites desde que vocês chegaram.'], ['pietro', 'Todas as noites?'], ['gato', 'Todas. Nenhum dos dois passou uma noite sem pensar no outro.'],
      ['pietro', 'E o que acontece se a gente completar o Diário?'], ['gato', 'Aí o céu inteiro acende. Mas isso só depois que vocês acordarem. Um sonho completo precisa de gente acordada pra guardar.'], ['ana', 'E você? Vai ficar sozinho?'], ['gato', 'Miau. Gato nunca fica sozinho. Gato escolhe ficar.']] }],
  a_novo: [
    { map: 'farm', at: PIER, big: '5 anos depois', lines: [
      ['narr', 'Cinco anos se passaram. Acordados, juntos, na mesma cidade.'], ['narr', 'E toda noite, quando dormem, voltam pro sítio. Por escolha.'], ['ana', 'Neco! Olha o gazebo novo no lago!'], ['pietro', 'Eu projetei. Ficou bom?'],
      ['ana', 'Ficou lindo. Tem até o banquinho que eu pedi.'], ['pietro', 'Com almofada. E vista pro farol.'], ['ana', 'Lembra quando a gente tinha medo de acordar e perder tudo isso?'], ['pietro', 'Lembro. E a gente acordou e ganhou tudo de novo. Só que de verdade.'],
      ['narr', 'O Paçoca, mais velhinho e de focinho branco, deitou no meio dos dois. Como sempre.']] }]
};
for (const id in LONG) { const m = MISSIONS.find(x => x.id === id); if (!m) continue; m.end = null; m.cut = 'lc_' + id; CUTS['lc_' + id] = () => longScene(LONG[id].map(p => Object.assign({}, p, { lines: p.lines.map(([s, t]) => [s || ME, t]) }))); }
