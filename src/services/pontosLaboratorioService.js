// pontosLaboratorioService.js
// Pontos ganhos no Laboratório (treino livre). Ficam no navegador (localStorage),
// como o placar do Laboratório, e são somados aos "pontos" do Perfil
// (ver getUserProgress em progressService.js).

const PREFIXO = 'ceci_pontos_lab_';

export function lerPontosLaboratorio(userId) {
  try {
    const bruto = localStorage.getItem(`${PREFIXO}${userId || 'convidado'}`);
    const n = parseInt(bruto, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function somarPontosLaboratorio(userId, pontos) {
  const total = lerPontosLaboratorio(userId) + Math.max(0, Math.round(pontos || 0));
  try {
    localStorage.setItem(`${PREFIXO}${userId || 'convidado'}`, String(total));
  } catch {
    // sem localStorage: o placar da sessão continua valendo
  }
  return total;
}
