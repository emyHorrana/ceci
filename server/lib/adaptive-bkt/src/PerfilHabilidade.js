// server/lib/adaptive-bkt/src/PerfilHabilidade.js
// Mantém e calcula o estado de domínio de cada HABILIDADE individual
// (ex: D01.1, D07.3 no módulo Mouse — ou códigos equivalentes em outros módulos).
//
// Regra pedagógica central do mapa de habilidades:
// - Acompanhamento é por habilidade, nunca rotulando o aluno globalmente.
// - Um erro ou acerto isolado não prova domínio: "dominada" exige domínio alto
//   comprovado em pelo menos 2 dias distintos.

const LIMIAR_CONSOLIDANDO = 0.60;
const LIMIAR_DOMINADA = 0.80;
const MIN_DIAS_DISTINTOS_DOMINADA = 2;

function dataLocalIso(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function calcularEstadoHabilidade({ dominio = 0.30, tentativas = 0, acertos = 0, diasDistintos = 0 }) {
  if (!tentativas || tentativas <= 0) return 'nao_iniciada';
  if (acertos <= 0 || dominio < LIMIAR_CONSOLIDANDO) return 'em_desenvolvimento';
  if (dominio >= LIMIAR_DOMINADA && diasDistintos >= MIN_DIAS_DISTINTOS_DOMINADA) {
    return 'dominada';
  }
  return 'consolidando';
}

function atualizarRegistroEmMemoria(registroAtual, { correto, novoDominio, tipoErro = null, data = dataLocalIso() }) {
  const base = registroAtual || {
    dominio: 0.30,
    estado: 'nao_iniciada',
    tentativas: 0,
    acertos: 0,
    erros: 0,
    dias_distintos: 0,
    datas_acerto: [],
    ultimo_tipo_erro: null,
  };

  const tentativas = (base.tentativas || 0) + 1;
  const acertos = (base.acertos || 0) + (correto ? 1 : 0);
  const erros = (base.erros || 0) + (correto ? 0 : 1);

  const datasSet = new Set(Array.isArray(base.datas_acerto) ? base.datas_acerto : []);
  if (correto && data) {
    datasSet.add(data);
  }
  const datasAcerto = [...datasSet].sort().slice(-30);
  const diasDistintos = datasAcerto.length;

  const estado = calcularEstadoHabilidade({
    dominio: novoDominio,
    tentativas,
    acertos,
    diasDistintos,
  });

  return {
    ...base,
    dominio: novoDominio,
    estado,
    tentativas,
    acertos,
    erros,
    dias_distintos: diasDistintos,
    datas_acerto: datasAcerto,
    ultimo_tipo_erro: correto ? base.ultimo_tipo_erro : (tipoErro || base.ultimo_tipo_erro || null),
    updated_at: new Date().toISOString(),
  };
}

class PerfilHabilidade {
  constructor(clienteSupabase, userId, modulo) {
    this.supabase = clienteSupabase;
    this.userId = userId;
    this.modulo = modulo;
  }

  async listarTodos() {
    const { data, error } = await this.supabase
      .from('perfis_habilidade')
      .select('*')
      .eq('user_id', this.userId)
      .eq('modulo', this.modulo);

    if (error) throw error;

    const mapa = {};
    for (const row of data || []) {
      mapa[row.habilidade_codigo] = row;
    }
    return mapa;
  }

  async buscar(habilidadeCodigo) {
    const { data, error } = await this.supabase
      .from('perfis_habilidade')
      .select('*')
      .eq('user_id', this.userId)
      .eq('modulo', this.modulo)
      .eq('habilidade_codigo', habilidadeCodigo)
      .maybeSingle();

    if (error) throw error;
    return data || null;
  }

  async salvar(habilidadeCodigo, registro) {
    const { data, error } = await this.supabase
      .from('perfis_habilidade')
      .upsert(
        {
          user_id: this.userId,
          modulo: this.modulo,
          habilidade_codigo: habilidadeCodigo,
          dominio: registro.dominio,
          estado: registro.estado,
          tentativas: registro.tentativas,
          acertos: registro.acertos,
          erros: registro.erros,
          dias_distintos: registro.dias_distintos,
          datas_acerto: registro.datas_acerto,
          ultimo_tipo_erro: registro.ultimo_tipo_erro,
          updated_at: registro.updated_at || new Date().toISOString(),
        },
        { onConflict: 'user_id,modulo,habilidade_codigo' }
      )
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async listarAutorrelatos() {
    const { data, error } = await this.supabase
      .from('autorrelatos_aluno')
      .select('*')
      .eq('user_id', this.userId)
      .eq('modulo', this.modulo)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async registrarAutorrelato({ licaoId, habilidadeCodigo = null, resposta, contexto = {} }) {
    const { data, error } = await this.supabase
      .from('autorrelatos_aluno')
      .insert({
        user_id: this.userId,
        modulo: this.modulo,
        licao_id: licaoId,
        habilidade_codigo: habilidadeCodigo,
        resposta,
        contexto_json: contexto,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async registrarAtividadeDetalhada({ etapaId, acerto, velocidade, foco, erros, scoreUsuario, scoreFinal, tempoReal, detalhes, habilidades }) {
    const { error } = await this.supabase.from('atividade_usuario').insert({
      usuario_id: this.userId,
      etapa_id: etapaId,
      acerto,
      velocidade,
      foco,
      erros,
      score_usuario: scoreUsuario,
      score_final: scoreFinal,
      tempo_real: Math.round(tempoReal ?? 0),
      detalhes: detalhes || null,
      habilidades: Array.isArray(habilidades) ? habilidades : null,
    });

    if (error) throw error;
  }
}

module.exports = {
  PerfilHabilidade,
  calcularEstadoHabilidade,
  atualizarRegistroEmMemoria,
  dataLocalIso,
  LIMIAR_CONSOLIDANDO,
  LIMIAR_DOMINADA,
  MIN_DIAS_DISTINTOS_DOMINADA,
};
