// digitacaoService.js
// Melhor resultado de cada texto do Treino de digitação (guardado no
// navegador, como o placar do Laboratório) e preferências do treino.

const chave = (userId, textoId) => `ceci:laboratorio:${userId || 'convidado'}:texto:${textoId}`;
const chavePref = (userId) => `ceci:laboratorio:${userId || 'convidado'}:digitacao-pref`;

export function lerMelhoresDigitacao(userId, textoIds = []) {
  const mapa = {};
  textoIds.forEach((id) => {
    try {
      const bruto = localStorage.getItem(chave(userId, id));
      if (bruto) mapa[id] = JSON.parse(bruto);
    } catch {
      // dado corrompido: ignora
    }
  });
  return mapa;
}

/** Salva se for a melhor marca (maior ppm; empate -> maior precisão). Devolve o registro atual. */
export function salvarResultadoDigitacao(userId, textoId, res) {
  let atual = null;
  try {
    atual = JSON.parse(localStorage.getItem(chave(userId, textoId)) || 'null');
  } catch {
    atual = null;
  }
  const melhor =
    !atual || res.ppm > atual.ppm || (res.ppm === atual.ppm && res.precisao > atual.precisao)
      ? { ppm: res.ppm, precisao: res.precisao }
      : { ppm: atual.ppm, precisao: atual.precisao };
  const registro = { ...melhor, vezes: (atual?.vezes || 0) + 1 };
  try {
    localStorage.setItem(chave(userId, textoId), JSON.stringify(registro));
  } catch {
    // sem localStorage: o resultado da sessão continua valendo
  }
  return registro;
}

export function lerPreferenciasDigitacao(userId) {
  try {
    return { semAcento: false, ...JSON.parse(localStorage.getItem(chavePref(userId)) || '{}') };
  } catch {
    return { semAcento: false };
  }
}

export function salvarPreferenciasDigitacao(userId, pref) {
  try {
    localStorage.setItem(chavePref(userId), JSON.stringify(pref));
  } catch {
    // ignora
  }
}
