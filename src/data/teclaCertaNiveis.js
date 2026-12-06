// teclaCertaNiveis.js
// Níveis do treino "Tecla certa" (Laboratório).
//
// - 'especiais' usa o PressionarTeclaGame (teclado desenhado, teclas como
//   Enter, Esc, setas...).
// - Os demais usam o TeclaCaractereGame: aparece um caractere e a pessoa
//   digita ele de verdade (com Shift, tecla morta de acento etc.).
//
// Para criar um nível novo, basta adicionar um item em NIVEIS_TECLA_CERTA.
// `alvos` é a lista sorteada; cada alvo é { alvo, dica }.

const LETRAS = 'abcdefghijklmnopqrstuvwxyz'.split('');

const DICA_SHIFT_NUMERO = {
  '!': 'Segure Shift e aperte 1',
  '(': 'Segure Shift e aperte 9',
  ')': 'Segure Shift e aperte 0',
};

function alvosLetrasMinusculas() {
  return LETRAS.map((l) => ({ alvo: l, dica: 'Letra minúscula: aperte a tecla sem segurar Shift.' }));
}

function alvosLetrasMaiusculas() {
  return LETRAS.map((l) => ({
    alvo: l.toUpperCase(),
    dica: 'Letra maiúscula: segure Shift e aperte a letra.',
  }));
}

function alvosNumeros() {
  return '0123456789'.split('').map((n) => ({ alvo: n, dica: 'Número: use a fileira de cima do teclado.' }));
}

function alvosPontuacao() {
  const simples = [
    { alvo: '.', dica: 'Ponto final.' },
    { alvo: ',', dica: 'Vírgula.' },
    { alvo: ';', dica: 'Ponto e vírgula.' },
    { alvo: '-', dica: 'Hífen (traço curto).' },
  ];
  const comShift = [
    { alvo: ':', dica: 'Dois pontos: segure Shift e aperte a tecla do ponto e vírgula.' },
    { alvo: '?', dica: 'Interrogação: segure Shift e aperte a tecla da barra (/).' },
    ...Object.entries(DICA_SHIFT_NUMERO).map(([alvo, dica]) => ({ alvo, dica })),
  ];
  return [...simples, ...comShift];
}

function alvosAcentos() {
  const grupos = [
    { vogais: 'aeiou', acento: 'agudo (´)', como: 'Aperte a tecla do acento agudo (´) e depois a vogal.', marca: { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' } },
    { vogais: 'aeo', acento: 'circunflexo (^)', como: 'Segure Shift, aperte a tecla do acento circunflexo (^), solte e aperte a vogal.', marca: { a: 'â', e: 'ê', o: 'ô' } },
    { vogais: 'ao', acento: 'til (~)', como: 'Aperte a tecla do til (~) e depois a vogal.', marca: { a: 'ã', o: 'õ' } },
  ];
  const lista = [];
  grupos.forEach((g) => {
    Object.values(g.marca).forEach((letra) => lista.push({ alvo: letra, dica: `Acento ${g.acento}. ${g.como}` }));
  });
  lista.push({ alvo: 'ç', dica: 'O Ç tem tecla própria, ao lado do L.' });
  return lista;
}

function alvosMistura() {
  return [
    ...alvosLetrasMinusculas(),
    ...alvosLetrasMaiusculas(),
    ...alvosNumeros(),
    ...alvosPontuacao(),
    ...alvosAcentos(),
  ];
}

export const NIVEIS_TECLA_CERTA = [
  {
    id: 'especiais',
    titulo: 'Teclas especiais',
    pontos: 10,
    descricao: 'Aperte no teclado a tecla que está piscando no desenho (Enter, Esc, setas, Espaço...).',
    modo: 'tecla',
  },
  {
    id: 'minusculas',
    titulo: 'Letras minúsculas',
    pontos: 10,
    descricao: 'Aparece uma letra minúscula. Digite essa letra, sem segurar Shift.',
    modo: 'caractere',
    alvos: alvosLetrasMinusculas(),
  },
  {
    id: 'maiusculas',
    titulo: 'Letras maiúsculas',
    pontos: 15,
    descricao: 'Aparece uma letra maiúscula. Segure Shift e aperte a letra.',
    modo: 'caractere',
    alvos: alvosLetrasMaiusculas(),
  },
  {
    id: 'numeros',
    titulo: 'Números',
    pontos: 10,
    descricao: 'Aparece um número. Digite ele na fileira de cima do teclado.',
    modo: 'caractere',
    alvos: alvosNumeros(),
  },
  {
    id: 'pontuacao',
    titulo: 'Pontuação',
    pontos: 15,
    descricao: 'Aparece um sinal (ponto, vírgula, interrogação...). Siga a dica para achar a tecla.',
    modo: 'caractere',
    alvos: alvosPontuacao(),
  },
  {
    id: 'acentos',
    titulo: 'Acentos',
    pontos: 20,
    descricao: 'Aparece uma letra com acento. Aperte primeiro a tecla do acento e depois a letra.',
    modo: 'caractere',
    alvos: alvosAcentos(),
  },
  {
    id: 'mistura',
    titulo: 'Tudo misturado',
    pontos: 20,
    descricao: 'Letras, números, pontuação e acentos aparecem embaralhados. Leia a dica se travar.',
    modo: 'caractere',
    alvos: alvosMistura(),
  },
];

export function getNivelTeclaCerta(id) {
  return NIVEIS_TECLA_CERTA.find((n) => n.id === id) || NIVEIS_TECLA_CERTA[0];
}

/** Sorteia um alvo do nível, evitando repetir o anterior. */
export function sortearAlvoCaractere(nivel, anterior = null) {
  const lista = (nivel.alvos || []).filter((a) => a.alvo !== anterior);
  return lista[Math.floor(Math.random() * lista.length)];
}
