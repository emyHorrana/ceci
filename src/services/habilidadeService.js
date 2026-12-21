// src/services/habilidadeService.js
// Serviço do front-end para o rastreamento adaptativo por habilidade
// (genérico para qualquer módulo: mouse, e futuramente teclado/hardware).

import apiClient from './api';
import { sinaisParaDadosEvento } from './algorithmService';

export async function responderHabilidade({
  modulo,
  licaoId,
  habilidadesCodigos,
  correto,
  sinais,
  tempoIdeal = 6000,
  tentativas = 1,
  tentativasAposErro = 0,
  tipoErro = null,
  sinaisMotores,
}) {
  return await apiClient.post('/licao/habilidade/responder', {
    modulo,
    licaoId,
    habilidadesCodigos,
    correto,
    dadosEvento: sinaisParaDadosEvento(sinais),
    tempoIdeal,
    tentativas,
    tentativasAposErro,
    tipoErro,
    sinaisMotores,
  });
}

export async function registrarAutorrelato({
  modulo,
  licaoId,
  habilidadeCodigo = null,
  resposta,
  contexto = {},
}) {
  return await apiClient.post('/licao/habilidade/autorrelato', {
    modulo,
    licaoId,
    habilidadeCodigo,
    resposta,
    contexto,
  });
}

export async function getProximaLicaoHabilidade(modulo) {
  return await apiClient.get(`/licao/habilidade/proxima/${encodeURIComponent(modulo)}`);
}

export async function getResumoHabilidades(modulo) {
  return await apiClient.get(`/licao/habilidade/resumo/${encodeURIComponent(modulo)}`);
}
