// src/config/features.js
// Flags de funcionalidade para liberar grandes evoluções de forma gradual,
// convivendo com o currículo atual sem quebrar o fluxo em produção.
//
// Para desativar temporariamente o novo módulo adaptativo de Mouse, defina no .env:
//   VITE_NOVO_MOUSE_ENABLED=false

export const NOVO_MOUSE_ENABLED = import.meta.env.VITE_NOVO_MOUSE_ENABLED !== 'false';

// Mapa genérico por módulo (pronto para receber teclado/hardware no futuro)
export const NOVO_MODULO_HABILIDADES_ENABLED = {
  mouse: NOVO_MOUSE_ENABLED,
  teclado: import.meta.env.VITE_NOVO_TECLADO_ENABLED === 'true',
  hardware: import.meta.env.VITE_NOVO_HARDWARE_ENABLED === 'true',
};

export function isModuloHabilidadesAtivo(modulo) {
  return Boolean(NOVO_MODULO_HABILIDADES_ENABLED[String(modulo || '').toLowerCase()]);
}
