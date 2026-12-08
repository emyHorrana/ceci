// textosTreino.js
// Biblioteca de textos do "Treino de digitação" (Laboratório).
//
// Todos os textos são originais e escritos para o público do CECI (adultos
// e idosos iniciantes): situações do dia a dia, sem jargão.
//
// COMO ADICIONAR UM TEXTO: coloque mais um item em TEXTOS_TREINO.
//   id        único e estável (é a chave do melhor resultado salvo)
//   categoria um dos ids de CATEGORIAS_TREINO
//   titulo    nome curto que aparece no cartão
//   nivel     'facil' | 'medio' | 'dificil'
//   linhas    array de linhas; cada item vira uma linha (Enter entre elas).
//             Use '' para uma linha em branco.
//
// DICAS DE ESCRITA
// - Evite aspas e travessões "bonitos" (“ ” – …): são difíceis de digitar.
//   Use só caracteres do teclado ABNT2.
// - Mantenha até ~400 caracteres, para a pessoa terminar numa sentada.

export const NIVEIS_TEXTO = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
};

export const CATEGORIAS_TREINO = [
  {
    id: 'primeiros-passos',
    titulo: 'Primeiros passos',
    descricao: 'Palavras e frases curtas para pegar o jeito do teclado.',
  },
  {
    id: 'receitas',
    titulo: 'Receitas',
    descricao: 'Listas e modos de preparo, com quebra de linha.',
  },
  {
    id: 'seguranca',
    titulo: 'Cuidado online',
    descricao: 'Textos sobre golpes, senhas e como se proteger na internet.',
  },
  {
    id: 'emails',
    titulo: 'E-mails e cartas',
    descricao: 'Mensagens de verdade: pedir, agradecer, convidar, escrever à família.',
  },
  {
    id: 'dia-a-dia',
    titulo: 'Dia a dia',
    descricao: 'Lista de compras, recados, agenda e mensagens rápidas.',
  },
  {
    id: 'leitura',
    titulo: 'Para ler e copiar',
    descricao: 'Pequenos textos que explicam o computador e a internet.',
  },
];

const j = (...linhas) => linhas.join('\n');

export const TEXTOS_TREINO = [
  // ---------------------------------------------------------------- Primeiros passos
  {
    id: 'pp-fileira-meio',
    categoria: 'primeiros-passos',
    titulo: 'Fileira do meio',
    nivel: 'facil',
    texto: j('asa casa data lado dada fada sala', 'jaca laje alho lago ajuda saga'),
  },
  {
    id: 'pp-palavras-simples',
    categoria: 'primeiros-passos',
    titulo: 'Palavras simples',
    nivel: 'facil',
    texto: j('sol mar pao leite cafe mesa pato rio', 'bola gato nuvem festa amigo livro'),
  },
  {
    id: 'pp-frases-curtas',
    categoria: 'primeiros-passos',
    titulo: 'Frases curtas',
    nivel: 'facil',
    texto: j('Eu gosto de cafe.', 'O sol esta forte hoje.', 'Vamos passear no parque.', 'Maria foi ao mercado.'),
  },
  {
    id: 'pp-numeros-datas',
    categoria: 'primeiros-passos',
    titulo: 'Números e datas',
    nivel: 'medio',
    texto: j('Hoje e dia 15 de marco de 2026.', 'Meu telefone: 3 5 9 8 7 6 4 2 1 0.', 'Chego as 8 horas e saio as 17 horas.'),
  },
  {
    id: 'pp-acentos',
    categoria: 'primeiros-passos',
    titulo: 'Treino de acentos',
    nivel: 'medio',
    texto: j('café, avô, açúcar, você, coração, pão,', 'maçã, feijão, também, até, são, órgão,', 'história, médico, útil, lição, ônibus.'),
  },

  // ---------------------------------------------------------------- Receitas
  {
    id: 'rec-bolo-simples',
    categoria: 'receitas',
    titulo: 'Bolo simples',
    nivel: 'medio',
    texto: j(
      'Bolo simples',
      '',
      'Ingredientes:',
      '3 ovos',
      '2 xícaras de farinha de trigo',
      '1 xícara de açúcar',
      '1 xícara de leite',
      '1 colher de fermento',
      '',
      'Modo de preparo:',
      'Bata os ovos com o açúcar.',
      'Junte o leite e a farinha.',
      'Por último, misture o fermento.',
      'Asse por 40 minutos.',
    ),
  },
  {
    id: 'rec-arroz',
    categoria: 'receitas',
    titulo: 'Arroz soltinho',
    nivel: 'facil',
    texto: j(
      'Arroz soltinho',
      '',
      '1 xícara de arroz',
      '2 xícaras de água',
      '1 dente de alho',
      'Sal a gosto',
      '',
      'Refogue o alho, coloque o arroz e a água.',
      'Cozinhe até secar.',
    ),
  },
  {
    id: 'rec-cafe-coado',
    categoria: 'receitas',
    titulo: 'Café coado',
    nivel: 'facil',
    texto: j(
      'Café coado',
      '',
      '1 litro de água',
      '5 colheres de pó de café',
      '',
      'Ferva a água e despeje devagar no pó.',
      'Sirva quentinho.',
    ),
  },
  {
    id: 'rec-bolo-cenoura',
    categoria: 'receitas',
    titulo: 'Bolo de cenoura',
    nivel: 'dificil',
    texto: j(
      'Bolo de cenoura com cobertura',
      '',
      'Massa:',
      '3 cenouras médias, picadas',
      '4 ovos',
      '1/2 xícara de óleo',
      '2 xícaras de açúcar',
      '2 e 1/2 xícaras de farinha de trigo',
      '1 colher (sopa) de fermento',
      '',
      'Bata no liquidificador as cenouras, os ovos e o óleo.',
      'Misture com o açúcar e a farinha. Acrescente o fermento.',
      'Leve ao forno por 40 minutos.',
    ),
  },
  {
    id: 'rec-omelete',
    categoria: 'receitas',
    titulo: 'Omelete de queijo',
    nivel: 'medio',
    texto: j(
      'Omelete de queijo',
      '',
      '2 ovos',
      '2 fatias de queijo',
      'Uma pitada de sal',
      '',
      'Bata os ovos com o sal.',
      'Coloque na frigideira quente e adicione o queijo.',
      'Dobre ao meio e sirva em seguida.',
    ),
  },

  // ---------------------------------------------------------------- Cuidado online
  {
    id: 'seg-mensagens-suspeitas',
    categoria: 'seguranca',
    titulo: 'Mensagens suspeitas',
    nivel: 'medio',
    texto: j(
      'Desconfie de mensagens que pedem dinheiro, senhas ou códigos.',
      'Bancos e lojas sérias nunca pedem a sua senha por mensagem.',
      'Em caso de dúvida, ligue para o número que está no seu cartão.',
    ),
  },
  {
    id: 'seg-senhas',
    categoria: 'seguranca',
    titulo: 'Senhas fortes',
    nivel: 'medio',
    texto: j(
      'Uma boa senha é longa e difícil de adivinhar.',
      'Não use o seu nome nem a data de nascimento.',
      'Cada site deve ter uma senha diferente.',
      'Nunca conte a sua senha para ninguém.',
    ),
  },
  {
    id: 'seg-links',
    categoria: 'seguranca',
    titulo: 'Links desconhecidos',
    nivel: 'facil',
    texto: j(
      'Não clique em links de pessoas que você não conhece.',
      'Se a mensagem parece boa demais, desconfie.',
      'Pergunte a alguém de confiança antes de clicar.',
    ),
  },
  {
    id: 'seg-falso-parente',
    categoria: 'seguranca',
    titulo: 'Golpe do falso parente',
    nivel: 'dificil',
    texto: j(
      'Golpe do falso parente',
      '',
      'Alguém manda mensagem de um número novo e diz: "Oi, mãe, mudei de número."',
      'Depois, pede dinheiro com urgência.',
      'Antes de pagar qualquer coisa, ligue para o número antigo da pessoa',
      'ou faça uma pergunta que só ela saberia responder.',
    ),
  },
  {
    id: 'seg-wifi',
    categoria: 'seguranca',
    titulo: 'Redes Wi-Fi públicas',
    nivel: 'dificil',
    texto: j(
      'Redes de Wi-Fi públicas, como as de shoppings e praças, são abertas a todos.',
      'Evite entrar no banco ou digitar senhas nelas.',
      'Se precisar, use a internet do celular, que é mais segura.',
    ),
  },

  // ---------------------------------------------------------------- E-mails e cartas
  {
    id: 'em-remarcar-consulta',
    categoria: 'emails',
    titulo: 'Remarcar uma consulta',
    nivel: 'dificil',
    texto: j(
      'Assunto: Remarcação de consulta',
      '',
      'Bom dia, Dra. Helena.',
      '',
      'Não poderei comparecer à consulta marcada para quinta-feira.',
      'Gostaria de remarcá-la para a semana seguinte, se possível.',
      '',
      'Agradeço a atenção.',
      'Atenciosamente,',
      'Carlos Almeida',
    ),
  },
  {
    id: 'em-carta-neto',
    categoria: 'emails',
    titulo: 'Carta para o neto',
    nivel: 'medio',
    texto: j(
      'Querido Pedro,',
      '',
      'Estou com muitas saudades de você.',
      'Venha almoçar no domingo, vou fazer o seu bolo preferido.',
      '',
      'Com carinho,',
      'Vovó Lúcia',
    ),
  },
  {
    id: 'em-agradecimento',
    categoria: 'emails',
    titulo: 'Agradecer um favor',
    nivel: 'facil',
    texto: j(
      'Oi, Rita!',
      '',
      'Obrigada por me ajudar ontem. Foi muito importante para mim.',
      '',
      'Um abraço,',
      'Célia',
    ),
  },
  {
    id: 'em-convite',
    categoria: 'emails',
    titulo: 'Convite de aniversário',
    nivel: 'medio',
    texto: j(
      'Assunto: Convite',
      '',
      'Olá, pessoal!',
      '',
      'Vou fazer 65 anos e gostaria de comemorar com vocês.',
      'Dia: sábado, às 15 horas.',
      'Local: minha casa, Rua das Flores, 120.',
      '',
      'Confirme a sua presença, por favor.',
    ),
  },
  {
    id: 'em-vizinho',
    categoria: 'emails',
    titulo: 'Recado ao vizinho',
    nivel: 'facil',
    texto: j(
      'Bom dia, Seu José!',
      '',
      'Podemos conversar sobre o barulho à noite?',
      'Obrigado pela compreensão.',
      '',
      'Abraços,',
      'Antônio',
    ),
  },

  // ---------------------------------------------------------------- Dia a dia
  {
    id: 'dia-lista-compras',
    categoria: 'dia-a-dia',
    titulo: 'Lista de compras',
    nivel: 'facil',
    texto: j(
      'Lista de compras',
      '',
      'Arroz',
      'Feijão',
      'Leite',
      'Pão',
      'Banana',
      'Café',
    ),
  },
  {
    id: 'dia-recado-geladeira',
    categoria: 'dia-a-dia',
    titulo: 'Recado na geladeira',
    nivel: 'facil',
    texto: j(
      'Saí para a consulta.',
      'Volto às 16 horas.',
      'O almoço está no forno.',
      'Beijos!',
    ),
  },
  {
    id: 'dia-agenda',
    categoria: 'dia-a-dia',
    titulo: 'Agenda da semana',
    nivel: 'medio',
    texto: j(
      'Agenda da semana',
      '',
      'Segunda: hidroginástica, 9h',
      'Terça: consulta no posto de saúde, 14h',
      'Quarta: aula de informática, 10h',
      'Quinta: visita à Ana',
      'Sexta: feira e almoço em família',
    ),
  },
  {
    id: 'dia-whatsapp',
    categoria: 'dia-a-dia',
    titulo: 'Mensagem de conversa',
    nivel: 'facil',
    texto: j(
      'Bom dia! Tudo bem com vocês?',
      'Cheguei bem. A viagem foi tranquila.',
      'Mais tarde eu ligo. Um beijo!',
    ),
  },
  {
    id: 'dia-pedido-mercado',
    categoria: 'dia-a-dia',
    titulo: 'Pedido de entrega',
    nivel: 'dificil',
    texto: j(
      'Pedido para entrega:',
      '',
      '2 kg de arroz, 1 kg de feijão e 3 litros de leite.',
      'Endereço: Rua Sete de Setembro, 85, apartamento 12.',
      'Por favor, toquem o interfone. Obrigada!',
    ),
  },

  // ---------------------------------------------------------------- Para ler e copiar
  {
    id: 'lei-internet',
    categoria: 'leitura',
    titulo: 'O que é a internet',
    nivel: 'medio',
    texto: j(
      'A internet é uma grande rede que liga computadores e celulares do mundo todo.',
      'Por ela, podemos conversar com a família, ver notícias e fazer pesquisas.',
    ),
  },
  {
    id: 'lei-mouse',
    categoria: 'leitura',
    titulo: 'Para que serve o mouse',
    nivel: 'facil',
    texto: j(
      'O mouse move a setinha na tela.',
      'O clique esquerdo escolhe. O clique direito abre um menu.',
      'A rodinha no meio faz a página subir e descer.',
    ),
  },
  {
    id: 'lei-wifi',
    categoria: 'leitura',
    titulo: 'O que é Wi-Fi',
    nivel: 'medio',
    texto: j(
      'Wi-Fi é a internet sem fio.',
      'O roteador envia o sinal e o celular, o notebook ou a televisão recebem.',
      'Quanto mais perto do roteador, melhor o sinal.',
    ),
  },
  {
    id: 'lei-email',
    categoria: 'leitura',
    titulo: 'Como funciona o e-mail',
    nivel: 'dificil',
    texto: j(
      'O e-mail é uma carta digital.',
      'O endereço tem um nome, o símbolo @ e o nome do serviço, como em maria@exemplo.com.',
      'Escreva o assunto, digite a mensagem e clique em enviar.',
    ),
  },
  {
    id: 'lei-cuidado-tela',
    categoria: 'leitura',
    titulo: 'Cuidado com os olhos',
    nivel: 'medio',
    texto: j(
      'Depois de um tempo na frente da tela, descanse os olhos.',
      'Olhe para longe, pisque bastante e beba água.',
      'Aumente o tamanho das letras se for preciso.',
    ),
  },
];

export function getTextosDaCategoria(categoriaId) {
  return TEXTOS_TREINO.filter((t) => t.categoria === categoriaId);
}

export function getTextoPorId(id) {
  return TEXTOS_TREINO.find((t) => t.id === id) || null;
}

/** Texto seguinte da mesma categoria (volta ao primeiro no fim). */
export function getProximoTexto(id) {
  const atual = getTextoPorId(id);
  if (!atual) return null;
  const lista = getTextosDaCategoria(atual.categoria);
  const i = lista.findIndex((t) => t.id === id);
  return lista[(i + 1) % lista.length];
}
