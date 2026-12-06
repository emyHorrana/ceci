// treinoDedosFases.js
// Textos usados pelo TreinoDedosGame (Laboratório). Cada fase é só um
// objeto { id, titulo, texto } - adicionar uma fase nova é só colocar
// mais um item aqui, nada no componente precisa mudar.
//
// De propósito, os textos NÃO usam acentos (ç, ã, é...): o
// TreinoDedosGame ainda compara tecla a tecla via e.key simples, sem
// tratar "dead keys"/composição de acento - com acento, a digitação
// ficaria travada em alguns teclados/SOs. Quando isso for resolvido,
// dá pra escrever os textos com acentuação normal.
export const FASES_TREINO_DEDOS = [
    {
        id: 'receita-bolo',
        titulo: 'Fase 1 - Receita de bolo simples',
        texto: 'bata os ovos com o acucar ate clarear, junte a farinha aos poucos e mexa sem parar.',
    },
    {
        id: 'bom-dia',
        titulo: 'Fase 2 - Letras maiusculas',
        texto: 'Bom dia, Maria! Hoje eu vou ao mercado com a Ana e o Joao.',
    },
    {
        id: 'perguntas',
        titulo: 'Fase 3 - Perguntas e pontuacao',
        texto: 'Voce quer cafe? Sim, por favor! Com leite, sem acucar.',
    },
    {
        id: 'numeros',
        titulo: 'Fase 4 - Numeros',
        texto: 'Comprei 3 paes, 2 queijos e 12 ovos por 25 reais.',
    },
    {
        id: 'recado',
        titulo: 'Fase 5 - Recado para a familia',
        texto: 'Oi, Pedro! Chego em casa as 18 horas. Pode ligar o forno? Obrigada!',
    },
];