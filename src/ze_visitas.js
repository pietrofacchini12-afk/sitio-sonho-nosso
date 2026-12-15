// ===================== v14.2: quem vem pedir comida no sítio ganha cutscene com historinha =====================
Object.assign(VISITORS, {
  valdir: { want: ['milho', 'abobora', 'leite'], hi: 'Ô de casa! O quiosque ficou sem nada pro petisco da tarde. Me socorrem?', bye: 'Coco por conta da casa o mês inteiro!' },
  bene: { want: ['milho', 'trigo', 'tomate'], hi: 'Bom dia! Isca de milho pro peixe e um tomatinho pro almoço do velho pescador. Tem?', bye: 'O mar agradece. Eu também.' },
  osvaldo: { want: ['pao', 'queijo', 'ovo'], hi: 'O Getúlio apostou que vocês não tinham queijo bom. Me ajudem a ganhar essa!', bye: 'Ganhei a aposta! O Getúlio vai pagar o coco por uma semana!' },
  arlindo: { want: ['milho', 'trigo', 'girassol'], hi: 'Bom dia, meus jovens. Os pombos da praça estão com fome, e eu também, confesso.', bye: 'Os pombos agradecem. Eu mais ainda.' }
});
const VSTORY = {
  cida: [
    [['cida', 'Sabe por que eu faço bolo todo dia?'], ['ana', 'Porque a senhora tem a padaria?'], ['cida', 'Não, minha filha. Porque meu Joaquim acordava às cinco pra me ajudar na massa. Quarenta e dois anos.'], ['cida', 'Ele se foi faz tempo. Mas quando eu sovo a massa às cinco, parece que ele tá do lado.'], ['pietro', 'Dona Cida...'], ['cida', 'Não fiquem tristes! Fiquem é espertos: façam coisas juntos todo dia. Coisa boba. Lavar louça, sovar massa.'], ['cida', 'Que é isso que fica, depois.'], ['narr', 'No dia seguinte, um bolo de fubá apareceu na caixa de correio. Com um bilhete: "pra lavarem a forma juntos".']],
    [['cida', 'Vocês viram como a Valentina e o Marcos estão?'], ['ana', 'Grudados!'], ['cida', 'Eu que apresentei, sabia? Mandei ela comprar ovo e ele carregar a sacola.'], ['pietro', 'A senhora é cupido?'], ['cida', 'Cupido aposentado. Mas ainda acerto umas flechadas.'], ['cida', 'Com vocês nem precisei. Já chegaram flechados.']]
  ],
  ze: [
    [['ze', 'Pietro, quer saber o segredo do X-Sítio?'], ['pietro', 'Quero muito.'], ['ze', 'Não tem segredo. Tem ingrediente bom. E ingrediente bom vem de gente boa.'], ['ze', 'Antes de vocês, eu comprava tomate de caminhão. Tomate triste, sem gosto.'], ['ze', 'Agora a vila inteira pergunta: "esse tomate é do sítio do casal?"'], ['ana', 'E o senhor diz que sim?'], ['ze', 'Digo que sim e cobro um real a mais. Negócio é negócio.'], ['narr', 'O Zé saiu rindo, com a sacola cheia. E voltou no dia seguinte só pra dar um X-Sítio de presente.']],
    [['ze', 'Sabia que eu já fui cantor?'], ['ana', 'O SENHOR?!'], ['ze', 'Seresteiro. Cantava embaixo da janela da minha Rosinha.'], ['pietro', 'E funcionou?'], ['ze', 'Na quinta noite ela jogou um balde d\'água. Na sexta, abriu a janela.'], ['ze', 'Trinta anos de casado. Moral: insistência, mas com educação.']]
  ],
  hana: [
    [['hana', 'Minha avó dizia que arroz bom precisa de paciência e de água limpa.'], ['hana', 'Eu vim do Japão sozinha, com uma panela de arroz na mala.'], ['ana', 'Uma panela?'], ['hana', 'A panela dela. Era tudo que eu tinha de casa.'], ['hana', 'Quando cheguei aqui, ninguém falava japonês. Mas a Dona Cida me deu um bolo e disse: "agora você é daqui".'], ['pietro', 'A Vila Aurora é assim.'], ['hana', 'É sim. E vocês também. Arigatô por fazerem parte.']],
    [['hana', 'Sabia que a carpa dourada aparece quando alguém longe pensa em você?'], ['pietro', 'A gente já pescou uma!'], ['hana', 'Eu sei. Eu vi o farol piscando naquela noite.'], ['hana', 'Quando eu pesco uma, eu sei que é minha avó lá do outro lado do mundo.'], ['ana', 'Que lindo, Hana.'], ['hana', 'Distância não é nada. Vocês dois sabem disso melhor que ninguém.']]
  ],
  neide: [
    [['neide', 'O Bento me pediu em casamento com uma rosa só. Uma.'], ['ana', 'Só uma?'], ['neide', 'Ele disse: "uma rosa agora, e uma por noite pelo resto da vida". E cumpriu.'], ['neide', 'Quando ele se foi, tinha 14 mil rosas no meu caderno. Secas, prensadinhas.'], ['pietro', '14 mil...'], ['neide', 'Não faz as contas, engenheiro. Faz as rosas.'], ['narr', 'Naquela noite, o Pietro deixou uma rosa no travesseiro da Ana Julia. Sem dizer nada.']],
    [['neide', 'Sabia que o Bento ficava com ciúmes do carteiro?'], ['ana', 'Do Seu Arlindo?!'], ['neide', 'Ele mesmo! Porque o Arlindo trazia as cartas do Bento antes do Bento chegar.'], ['neide', 'Ele dizia: "esse homem lê seu sorriso antes de mim".'], ['ana', 'Eu tive ciúmes da Valentina por causa de um apelido...'], ['neide', 'Ciúme pequenininho é tempero, minha filha. Só não pode virar o prato.']]
  ],
  lucia: [
    [['lucia', 'Ana Julia, posso te contar um segredo de salão?'], ['ana', 'Pode!'], ['lucia', 'Todo mundo que senta na minha cadeira acaba contando a vida. É o cheiro de xampu, acho.'], ['lucia', 'E todo mundo da vila fala de vocês. "O engenheiro que leva flor sem motivo." "A advogada que ganhou da Valentina no vôlei."'], ['pietro', 'Isso virou lenda?'], ['lucia', 'Virou novela. Episódio novo toda semana.'], ['ana', 'Ai, que vergonha!'], ['lucia', 'Vergonha nada. É a novela mais bonita da vila.']],
    [['lucia', 'Pietro, posso falar uma coisa séria?'], ['pietro', 'Pode...'], ['lucia', 'Seu cabelo. Me deixa dar um jeito nele um dia.'], ['ana', 'NÃO. Eu gosto do redemoinho dele.'], ['lucia', 'Tá vendo? Isso é amor. Ela ama até o redemoinho.'], ['pietro', 'Ela ama até minha cara de palhaço.']]
  ],
  marcos: [
    [['marcos', 'Pietro, papo reto: como você sabia que a Ana Julia era a pessoa certa?'], ['pietro', 'Quando eu fiquei um ano longe e não tive vontade de olhar pra mais ninguém.'], ['marcos', 'Um ano inteiro?'], ['pietro', 'Um ano. Ligação toda noite. Às vezes a gente só dormia, sem falar nada.'], ['marcos', 'Eu fico com saudade da Vale se ela vai no mercado.'], ['ana', 'Isso é bonitinho, Marcos.'], ['marcos', 'É ridículo, Ana Julia. Mas é bonitinho também.']],
    [['marcos', 'Vou pedir a Valentina em casamento.'], ['ana', 'AAAAAAA!'], ['marcos', 'Calma! É segredo! Só daqui uns meses.'], ['pietro', 'Precisa de ajuda com o discurso?'], ['marcos', 'Preciso de ajuda pra não chorar no discurso.'], ['pietro', 'Aí não tem jeito, cara. Eu chorei no meu. A gente chora.']]
  ],
  vale: [
    [['vale', 'Ana Julia, lembra quando você me venceu no vôlei?'], ['ana', 'Lembro. Cinco a três.'], ['vale', 'Foi ali que eu percebi que você ia ser minha melhor amiga aqui.'], ['ana', 'Porque eu ganhei?'], ['vale', 'Porque depois de ganhar você me ofereceu água. Ninguém faz isso.'], ['vale', 'E porque você defendeu seu marido como uma leoa. Eu quero um amor assim.'], ['ana', 'Você tem, Vale. O Marcos olha pra você como o Pietro olha pra mim.'], ['vale', 'Para que eu choro!']],
    [['vale', 'O Marcos tá estranho. Escondendo coisa.'], ['pietro', '(Não fala nada, Pietro. Não fala nada.)'], ['vale', 'Pietro, você tá suando.'], ['pietro', 'Tá calor.'], ['vale', 'Tá nublado.'], ['ana', 'Vale, olha aquele passarinho!'], ['narr', 'Segredo salvo. Por pouco.']]
  ],
  padre: [
    [['padre', 'Sabem quantos casamentos eu já celebrei nessa vila?'], ['pietro', 'Uns cem?'], ['padre', '312. E sabem o que eu aprendi?'], ['padre', 'Que os casais que duram não são os que nunca brigam. São os que fazem as pazes rápido.'], ['ana', 'A gente faz as pazes antes de dormir. Sempre.'], ['padre', 'Então vocês vão longe. Bem longe.'], ['padre', 'E não esqueçam a missa de domingo. Eu conto quem falta.']],
    [['padre', 'Vou confessar uma coisa: eu sei que a Valentina me chama de Tonhão.'], ['ana', 'O senhor sabe?!'], ['padre', 'Padre sabe tudo, minha filha. Faz parte do pacote.'], ['padre', 'E eu gosto. Ninguém me chamava de nada desde o seminário.'], ['pietro', 'Então pode ser Padre Tonhão?'], ['padre', 'Só fora da igreja, meu filho. Dentro, respeito.']]
  ],
  tico: [
    [['tico', 'Sabia que eu tô aprendendo a plantar?'], ['ana', 'Que legal, Tico! O que você plantou?'], ['tico', 'Um feijão no algodão. Ele já tem duas folhinhas!'], ['tico', 'Quando eu crescer quero um sítio igual o de vocês. Com cachorro e lago.'], ['pietro', 'E um farol?'], ['tico', 'E um farol! E uma esposa que joga vôlei igual a Ana Julia!'], ['ana', 'Hahaha! Esse menino vai longe.']],
    [['tico', 'O Paçoca me deu a patinha hoje!'], ['pietro', 'Ele gosta de você.'], ['tico', 'Eu sei. Eu dou biscoito escondido.'], ['ana', 'Tico!'], ['tico', 'Só um! Às vezes dois.'], ['narr', 'O Paçoca, do lado, fingiu que não estava ouvindo.']]
  ],
  valdir: [
    [['valdir', 'Trinta anos de quiosque, sabiam? Vi tudo nessa praia.'], ['valdir', 'Vi o Bené pedir a Dona Zezé em casamento com um robalo na mão.'], ['ana', 'Com um ROBALO?'], ['valdir', 'Ele disse que era o maior peixe que tinha pescado, e o maior amor também.'], ['valdir', 'Ela aceitou. E fez moqueca do robalo.'], ['pietro', 'Isso é muito romântico e muito prático.'], ['valdir', 'Gente da praia é assim: coração mole, mão rápida.']]
  ],
  bene: [
    [['bene', 'Sessenta anos no mar. Sabem o que o mar me ensinou?'], ['pietro', 'Paciência?'], ['bene', 'Também. Mas principalmente: voltar pra casa.'], ['bene', 'Todo dia eu saía com o barco. E todo fim de tarde eu voltava. Porque tinha alguém me esperando no píer.'], ['ana', 'A sua esposa?'], ['bene', 'Minha Zezé. Ela acenava com um pano vermelho. Eu via de longe e remava mais rápido.'], ['bene', 'Tenham sempre alguém pra acenar. E alguém pra voltar.']]
  ],
  osvaldo: [
    [['osvaldo', 'O Getúlio diz que eu perco no dominó porque sou distraído.'], ['osvaldo', 'Mas é que eu fico olhando o mar. Minha falecida gostava de olhar o mar.'], ['ana', 'Seu Osvaldo...'], ['osvaldo', 'Tô bem, minha filha. Tô bem. Quando eu olho o mar, parece que ela tá olhando comigo.'], ['osvaldo', 'Por isso eu perco. Mas ganho de outro jeito.'], ['pietro', 'O senhor quer que a gente deixe o senhor ganhar um dia?'], ['osvaldo', 'Nunca! Dominó é sagrado!']]
  ],
  arlindo: [
    [['arlindo', 'Quarenta anos de carteiro. Sabem a carta que eu mais entreguei?'], ['pietro', 'Conta de luz?'], ['arlindo', 'Carta de amor do Bento pra Neide. Toda semana, um envelope cor-de-rosa.'], ['arlindo', 'Teve uma de dezesseis páginas, acredita? Pesada que só.'], ['ana', '(olhando pro Pietro) Dezesseis páginas, é?'], ['pietro', '(vermelho) É um número muito comum pra carta de amor, Piquituxa.'], ['arlindo', 'Ah, então vocês também são do time das cartas longas. Bom. Muito bom.']]
  ]
};
function visitStory(npc) {
  const V = VISITORS[npc], all = VSTORY[npc];
  const n = ((W.visitN || {})[npc] || 0); patch({ visitN: { [npc]: n + 1 } });
  if (!all || !all.length || n >= all.length) { say([[npc, V.bye]]); return; }
  const lines = all[n].concat([[npc, V.bye]]);
  VISIT_SC = { npc, lines }; playCutscene('visitStory');
}
let VISIT_SC = null;
CUTS.visitStory = () => longScene([{ map: 'farm', at: [tc(25), tc(12)], npcs: [VISIT_SC.npc], big: '🧺 ' + NPCS[VISIT_SC.npc].n + ' veio buscar', z: 2.5, lines: VISIT_SC.lines.map(([s, t]) => [s || ME, t]) }]);
