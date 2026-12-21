// server/lib/adaptive-bkt/src/RecomendadorTrilha.js
// Decide a próxima lição de um módulo baseado em habilidades (ex: Mouse D01–D24),
// respeitando as regras pedagógicas do mapa:
//
// 1. Itens "Pessoa" (autorrelato) NUNCA bloqueiam a trilha.
// 2. Pré-requisitos ainda não presentes no catálogo (ex: lacuna temporária do bloco 2)
//    não travam o avanço do aluno.
// 3. Prioridade:
//    (a) Pista transversal de equipamento/configuração (D19, D01.4, D02.6)
//    (b) Reforço elegível de habilidade com domínio baixo (< LIMIAR_REFORCO)
//    (c) Próxima lição nova cujos pré-requisitos já estão satisfeitos
// 4. As mensagens retornadas ao aluno são sempre acolhedoras e sem códigos técnicos
//    (nada de "D07.3" ou "Parte 3" expostos na tela do adulto/idoso).

const { diagnosticarCausa } = require('./DiagnosticadorHabilidades');

const LIMIAR_REFORCO = 0.50;
const LIMIAR_PREREQ = 0.50;

function licaoEhPessoa(licao) {
  return licao.modoAvaliacao === 'pessoa';
}

function licaoFoiAutorrelatada(licao, autorrelatos = []) {
  return autorrelatos.some((r) => r.licao_id === licao.id);
}

function habilidadeSatisfeita(codigo, perfisPorHabilidade, catalogo) {
  // Se o código ainda não existe no catálogo (ex: bloco 2 incompleto), não bloqueia.
  const licoesQueEnsinam = catalogo.habilidadeParaLicoes?.[codigo];
  if (!licoesQueEnsinam || licoesQueEnsinam.length === 0) return true;

  // Se todas as lições dessa habilidade forem de autorrelato ("Pessoa"), não bloqueia.
  const todasPessoa = licoesQueEnsinam.every((lid) => {
    const l = catalogo.licoes.find((x) => x.id === lid);
    return l && licaoEhPessoa(l);
  });
  if (todasPessoa) return true;

  const perfil = perfisPorHabilidade[codigo];
  return Boolean(perfil && perfil.dominio >= LIMIAR_PREREQ);
}

function prerequisitosSatisfeitos(licao, perfisPorHabilidade, catalogo) {
  const preHabs = licao.preRequisitosHabilidades || [];
  for (const codigo of preHabs) {
    if (!habilidadeSatisfeita(codigo, perfisPorHabilidade, catalogo)) return false;
  }

  const preLicoes = licao.preRequisitosLicoes || [];
  for (const lid of preLicoes) {
    const prereqLicao = catalogo.licoes.find((x) => x.id === lid);
    if (!prereqLicao || licaoEhPessoa(prereqLicao)) continue;

    // Uma lição pré-requisito está satisfeita se pelo menos uma habilidade "Site" dela atingiu o limiar
    const habsAvaliaveis = (prereqLicao.habilidades || []).filter(
      (h) => String(h.como_saber || '').toLowerCase() !== 'pessoa'
    );
    if (habsAvaliaveis.length === 0) continue;

    const ok = habsAvaliaveis.some((h) => {
      const p = perfisPorHabilidade[h.codigo];
      return p && p.dominio >= LIMIAR_PREREQ;
    });
    if (!ok) return false;
  }

  return true;
}

function resumoProgresso(catalogo, perfisPorHabilidade, autorrelatos = []) {
  let habilidadesDominadas = 0;
  let habilidadesEmDesenvolvimento = 0;
  let habilidadesConsolidando = 0;

  for (const perfil of Object.values(perfisPorHabilidade)) {
    if (perfil.estado === 'dominada') habilidadesDominadas += 1;
    else if (perfil.estado === 'consolidando') habilidadesConsolidando += 1;
    else if (perfil.estado === 'em_desenvolvimento') habilidadesEmDesenvolvimento += 1;
  }

  const idsAutorrelatados = new Set(autorrelatos.map((r) => r.licao_id));
  let licoesConcluidas = 0;

  for (const licao of catalogo.licoes) {
    if (licaoEhPessoa(licao)) {
      if (idsAutorrelatados.has(licao.id)) licoesConcluidas += 1;
    } else {
      const habs = licao.habilidades || [];
      if (habs.length > 0 && habs.every((h) => {
        const p = perfisPorHabilidade[h.codigo];
        return p && p.dominio >= LIMIAR_PREREQ;
      })) {
        licoesConcluidas += 1;
      }
    }
  }

  return {
    licoesConcluidas,
    totalLicoes: catalogo.licoes.length,
    habilidadesDominadas,
    habilidadesConsolidando,
    habilidadesEmDesenvolvimento,
    totalHabilidades: catalogo.estatisticas?.habilidades ?? Object.keys(catalogo.habilidadeParaLicoes || {}).length,
  };
}

function extrairPreferenciasAluno(autorrelatos = []) {
  const prefs = {
    usaNotebook: null,
    maoUso: null,
    botoesTrocados: null,
    tipoMouse: null,
  };

  for (const r of autorrelatos) {
    const ctx = r.contexto_json || {};
    if (prefs.usaNotebook === null && typeof ctx.usaNotebook === 'boolean') prefs.usaNotebook = ctx.usaNotebook;
    if (prefs.maoUso === null && ctx.maoUso) prefs.maoUso = ctx.maoUso;
    if (prefs.botoesTrocados === null && typeof ctx.botoesTrocados === 'boolean') prefs.botoesTrocados = ctx.botoesTrocados;
    if (prefs.tipoMouse === null && ctx.tipoMouse) prefs.tipoMouse = ctx.tipoMouse;
  }

  return prefs;
}

function decidirProximaLicao(catalogo, perfisPorHabilidade = {}, autorrelatos = []) {
  const licoesPorId = Object.fromEntries(catalogo.licoes.map((l) => [l.id, l]));
  const preferencias = extrairPreferenciasAluno(autorrelatos);
  const progresso = resumoProgresso(catalogo, perfisPorHabilidade, autorrelatos);

  // 1) Verifica se existe pista transversal de equipamento/configuração ainda não conferida recentemente
  const diagnostico = diagnosticarCausa({
    modulo: catalogo.modulo,
    perfisPorHabilidade,
  });

  if (diagnostico.causa === 'equipamento' && diagnostico.licaoSugerida) {
    const licaoAjuste = licoesPorId[diagnostico.licaoSugerida];
    if (licaoAjuste && !licaoFoiAutorrelatada(licaoAjuste, autorrelatos)) {
      return {
        licao: {
          id: licaoAjuste.id,
          titulo: licaoAjuste.titulo,
          objetivo: licaoAjuste.objetivo,
          componenteSugerido: licaoAjuste.componenteSugerido,
          modoAvaliacao: licaoAjuste.modoAvaliacao,
        },
        motivo: 'ajuste_equipamento',
        mensagem: diagnostico.mensagemAmigavel,
        parametrosAdaptativos: diagnostico.parametrosSugeridos,
        preferencias,
        progresso,
      };
    }
  }

  // Filtra lições de touchpad se o aluno já informou explicitamente que NÃO usa notebook
  const candidatas = catalogo.licoes.filter((licao) => {
    if (catalogo.modulo === 'mouse' && licao.areaCodigo === 'D17' && preferencias.usaNotebook === false) {
      return false;
    }
    return true;
  });

  // 2) Reforço elegível (habilidade tentada com domínio < LIMIAR_REFORCO)
  const reforcos = candidatas.filter((licao) => {
    if (licaoEhPessoa(licao)) return false;
    const precisaReforco = (licao.habilidades || []).some((h) => {
      const p = perfisPorHabilidade[h.codigo];
      return p && p.tentativas > 0 && p.dominio < LIMIAR_REFORCO;
    });
    return precisaReforco && prerequisitosSatisfeitos(licao, perfisPorHabilidade, catalogo);
  });

  if (reforcos.length > 0) {
    reforcos.sort((a, b) => a.parteNumero - b.parteNumero || a.ordem - b.ordem);
    const escolhida = reforcos[0];
    const diagLocal = diagnosticarCausa({
      modulo: catalogo.modulo,
      perfisPorHabilidade,
      habilidadeAtual: escolhida.habilidades?.[0]?.codigo ?? null,
    });

    return {
      licao: {
        id: escolhida.id,
        titulo: escolhida.titulo,
        objetivo: escolhida.objetivo,
        componenteSugerido: escolhida.componenteSugerido,
        modoAvaliacao: escolhida.modoAvaliacao,
      },
      motivo: 'reforco',
      mensagem: diagLocal.mensagemAmigavel,
      parametrosAdaptativos: diagLocal.parametrosSugeridos,
      preferencias,
      progresso,
    };
  }

  // 3) Próxima lição nova na ordem da jornada cujos pré-requisitos estão satisfeitos
  const novas = candidatas.filter((licao) => {
    if (licaoEhPessoa(licao)) {
      return !licaoFoiAutorrelatada(licao, autorrelatos);
    }
    const jaIniciadaEBoa = (licao.habilidades || []).some((h) => {
      const p = perfisPorHabilidade[h.codigo];
      return p && p.dominio >= LIMIAR_PREREQ;
    });
    return !jaIniciadaEBoa && prerequisitosSatisfeitos(licao, perfisPorHabilidade, catalogo);
  });

  if (novas.length > 0) {
    novas.sort((a, b) => a.parteNumero - b.parteNumero || a.ordem - b.ordem);
    const escolhida = novas[0];
    return {
      licao: {
        id: escolhida.id,
        titulo: escolhida.titulo,
        objetivo: escolhida.objetivo,
        componenteSugerido: escolhida.componenteSugerido,
        modoAvaliacao: escolhida.modoAvaliacao,
      },
      motivo: 'nova',
      mensagem: escolhida.falas_ceci?.abertura || 'Vamos para o próximo passo, sem pressa!',
      parametrosAdaptativos: escolhida.jogo?.parametros_adaptativos || {},
      preferencias,
      progresso,
    };
  }

  return {
    licao: null,
    motivo: 'concluido',
    mensagem: 'Você concluiu todas as atividades disponíveis por aqui!',
    parametrosAdaptativos: {},
    preferencias,
    progresso,
  };
}

module.exports = {
  decidirProximaLicao,
  resumoProgresso,
  prerequisitosSatisfeitos,
  extrairPreferenciasAluno,
  LIMIAR_REFORCO,
  LIMIAR_PREREQ,
};
