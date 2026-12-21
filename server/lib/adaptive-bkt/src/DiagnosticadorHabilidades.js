// server/lib/adaptive-bkt/src/DiagnosticadorHabilidades.js
// Implementa as "3 perguntas antes de mandar para reforço" descritas no mapa de
// habilidades, de forma genérica por módulo (com regras iniciais para Mouse):
//
//   1) Entende o que deve fazer?   -> causa: 'conceito'
//   2) Consegue fazer o movimento? -> causa: 'motor'
//   3) O equipamento ajuda?        -> causa: 'equipamento'
//
// Ética pedagógica: nunca inferir saúde, idade ou emoções a partir do movimento.
// Erros cruzados são tratados apenas como pista técnica de configuração/superfície.

const REGRAS_POR_MODULO = {
  mouse: {
    // Regras transversais: se 2+ habilidades da mesma família apresentarem erro
    // repetido, sugere conferir configuração do equipamento antes de insistir em treino.
    familiasEquipamento: [
      {
        id: 'botoes_trocados',
        habilidades: ['D02.1', 'D02.2', 'D02.3', 'D02.6'],
        tiposErro: ['usou_botao_esquerdo_em_vez_de_direito', 'usou_botao_direito_em_vez_de_esquerdo', 'inversao_botoes'],
        minHabilidadesComErro: 2,
        licaoSugerida: 'mouse-d02-l08',
        habilidadeSugerida: 'D02.6',
        mensagemAmigavel:
          'Percebi que os lados do mouse estão saindo invertidos. Se você usa a mão esquerda ou os botões estão trocados, dá para ajustar isso rapidinho.',
      },
      {
        id: 'duplo_clique_ou_ritmo',
        habilidades: ['D08.2', 'D08.3', 'D08.4', 'D08.6'],
        tiposErro: ['duplo_clique_lento', 'deslocou_entre_cliques', 'ritmo_duplo_clique'],
        minHabilidadesComErro: 2,
        licaoSugerida: 'mouse-d19.3',
        habilidadeSugerida: 'D19.3',
        mensagemAmigavel:
          'O clique duplo está escapando em mais de uma tentativa. Às vezes o problema é só o tempo configurado no computador, e não a sua mão. Quer conferir?',
      },
      {
        id: 'deslocamento_ou_superficie',
        habilidades: ['D04.3', 'D07.3', 'D10.4', 'D14.4'],
        tiposErro: ['deslocou_ao_clicar', 'soltou_antes_do_alvo', 'cursor_perdeu_rastro'],
        minHabilidadesComErro: 2,
        licaoSugerida: 'mouse-d01-l04',
        habilidadeSugerida: 'D01.5',
        mensagemAmigavel:
          'O cursor está escorregando em atividades diferentes. Vale conferir a superfície embaixo do mouse ou deixar a mão mais solta por um instante.',
      },
      {
        id: 'cursor_dificil_de_achar',
        habilidades: ['D05.1', 'D06.1', 'D18.2'],
        tiposErro: ['nao_encontrou_cursor', 'errou_por_pouco'],
        minHabilidadesComErro: 2,
        licaoSugerida: 'mouse-d19.5',
        habilidadeSugerida: 'D19.5',
        mensagemAmigavel:
          'Parece que o cursor está difícil de enxergar ou acompanhar na tela. Que tal conferir como deixar a setinha maior?',
      },
    ],
  },
};

const ERROS_CONCEITUAIS = new Set([
  'opcao_incorreta',
  'conceito_incorreto',
  'escolheu_peca_errada',
  'botao_errado_por_funcao',
]);

const ERROS_MOTORES = new Set([
  'deslocou_ao_clicar',
  'soltou_antes_do_alvo',
  'soltou_fora_do_alvo',
  'duplo_clique_lento',
  'deslocou_entre_cliques',
  'ritmo_duplo_clique',
  'errou_por_pouco',
  'cursor_perdeu_rastro',
  'overshoot',
]);

function classificarTipoErro({ tipoErro = null, componente = null, sinaisMotores = null }) {
  if (tipoErro && ERROS_MOTORES.has(tipoErro)) return 'motor';
  if (tipoErro && ERROS_CONCEITUAIS.has(tipoErro)) return 'conceito';

  if (sinaisMotores) {
    if (typeof sinaisMotores.deslocamentoCliquePx === 'number' && sinaisMotores.deslocamentoCliquePx > 12) {
      return 'motor';
    }
    if (sinaisMotores.soltouAntesDoAlvo) return 'motor';
    if (typeof sinaisMotores.intervaloDuploCliqueMs === 'number' && sinaisMotores.intervaloDuploCliqueMs > 600) {
      return 'motor';
    }
  }

  if (componente === 'quiz') return 'conceito';
  return 'indefinido';
}

function diagnosticarCausa({ modulo, perfisPorHabilidade = {}, habilidadeAtual = null, tipoErro = null, sinaisMotores = null, componente = null }) {
  const regras = REGRAS_POR_MODULO[modulo] || { familiasEquipamento: [] };

  // 1) Verifica primeiro padrões transversais (possível equipamento / configuração)
  for (const familia of regras.familiasEquipamento) {
    let habilidadesComErro = 0;

    for (const codigo of familia.habilidades) {
      const perfil = perfisPorHabilidade[codigo];
      const ehAtualComErro = codigo === habilidadeAtual && tipoErro && familia.tiposErro.includes(tipoErro);
      const historicoComErro =
        perfil &&
        perfil.erros >= 2 &&
        perfil.dominio < 0.55 &&
        (!perfil.ultimo_tipo_erro || familia.tiposErro.includes(perfil.ultimo_tipo_erro));

      if (ehAtualComErro || historicoComErro) {
        habilidadesComErro += 1;
      }
    }

    if (habilidadesComErro >= familia.minHabilidadesComErro) {
      return {
        causa: 'equipamento',
        familiaId: familia.id,
        licaoSugerida: familia.licaoSugerida,
        habilidadeSugerida: familia.habilidadeSugerida,
        mensagemAmigavel: familia.mensagemAmigavel,
        parametrosSugeridos: {
          tamanhoAlvo: 'grande',
          semTempo: true,
        },
      };
    }
  }

  // 2) Classifica o erro atual entre conceito e motor
  const tipo = classificarTipoErro({ tipoErro, componente, sinaisMotores });

  if (tipo === 'motor') {
    return {
      causa: 'motor',
      familiaId: null,
      licaoSugerida: null,
      habilidadeSugerida: habilidadeAtual,
      mensagemAmigavel: 'Vamos deixar o alvo um pouco maior e ir bem devagar nesta próxima tentativa.',
      parametrosSugeridos: {
        tamanhoAlvo: 'grande',
        numeroOpcoes: 2,
        semTempo: true,
      },
    };
  }

  if (tipo === 'conceito') {
    return {
      causa: 'conceito',
      familiaId: null,
      licaoSugerida: null,
      habilidadeSugerida: habilidadeAtual,
      mensagemAmigavel: 'Vale rever a explicação rapidinho com um exemplo do dia a dia antes de tentar de novo.',
      parametrosSugeridos: {
        mostrarExemplo: true,
        numeroOpcoes: 2,
        semTempo: true,
      },
    };
  }

  return {
    causa: 'pratica',
    familiaId: null,
    licaoSugerida: null,
    habilidadeSugerida: habilidadeAtual,
    mensagemAmigavel: 'Sem pressa — mais uma tentativa tranquila ajuda a firmar o gesto.',
    parametrosSugeridos: {
      tamanhoAlvo: 'grande',
      semTempo: true,
    },
  };
}

module.exports = {
  diagnosticarCausa,
  classificarTipoErro,
  REGRAS_POR_MODULO,
};
