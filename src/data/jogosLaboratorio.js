// jogosLaboratorio.js
// Os quadros da tela inicial do Laboratório (um por jogo).
//
//   id        mesmo id usado em MODOS (Laboratorio.jsx) e em
//             MODOS_LABORATORIO (laboratorioService.js) - é o que liga o
//             quadro ao desbloqueio e à rota ?modo=<id>
//   titulo    nome do jogo
//   resumo    uma frase: pra que serve
//   comoJogar uma ou duas frases: o que fazer
//   detalhe   etiqueta opcional (ex.: "7 níveis") - mostre só se o jogo
//             tem seleção antes de jogar
//   capa      caminho da arte de entrada do jogo em public/imagens/, ou null
//             enquanto não existe (aí aparece um bloco amarelo escuro no lugar).
//   capaAlt   texto alternativo da arte (use só se `capa` existir)
//
// Textos curtos de propósito: quem está começando lê cada quadro inteiro.

export const JOGOS_LABORATORIO = [
  {
    id: 'mouse',
    titulo: 'Mira com o mouse',
    resumo: 'Treine a pontaria e o clique do mouse.',
    comoJogar: 'Leve a setinha até o alvo que se move e clique nele, com o botão que a tela pedir.',
    detalhe: null,
    capa: '/imagens/lab-mira-com-mouse.svg',
    capaAlt: 'Alvo com uma flecha no centro',
  },
  {
    id: 'arrastar',
    titulo: 'Arrastar e soltar',
    resumo: 'Treine a mão firme: clicar, segurar e soltar.',
    comoJogar: 'Segure o botão esquerdo sobre a Ceci, arraste até o pufe e solte.',
    detalhe: null,
    capa: '/imagens/lab-arrastar-e-soltar.svg',
    capaAlt: 'A Ceci no pufe',
  },
  {
    id: 'teclado',
    titulo: 'Tecla certa',
    resumo: 'Descubra onde fica cada tecla.',
    comoJogar: 'Aparece uma tecla ou um caractere. Aperte no teclado exatamente o que for pedido.',
    detalhe: '7 níveis',
    capa: '/imagens/lab-tecla-certa.svg',
    capaAlt: 'Teclado com uma lupa sobre a tecla F',
  },
  {
    id: 'dedos',
    titulo: 'Treino de digitação',
    resumo: 'Copie textos de verdade: receitas, e-mails e cartas.',
    comoJogar: 'Escolha um texto e digite letra por letra, até o final.',
    detalhe: '30 textos',
    capa: '/imagens/lab-treino-digitacao.svg',
    capaAlt: 'Folha com uma receita de bolo sendo digitada, com acentos e caracteres especiais',
  },
  {
    id: 'desenho',
    titulo: 'Desenho livre',
    resumo: 'Pinte figuras com o mouse.',
    comoJogar: 'Segure o botão e pinte dentro do contorno. Saiu da linha? Use a borracha.',
    detalhe: null,
    capa: '/imagens/lab-desenho-livre.svg',
    capaAlt: 'Estrela e coração para contornar e colorir com o mouse, e um pincel',
  },
];
