// src/config/features.js
// Flags de funcionalidade para liberar grandes evoluções de forma gradual,
// convivendo com o currículo atual sem quebrar o fluxo em produção.
//
// Para desativar temporariamente os novos módulos adaptativos, defina no .env:
//   VITE_NOVO_MOUSE_ENABLED=false
//   VITE_NOVO_TECLADO_ENABLED=false
//   VITE_NOVO_HARDWARE_ENABLED=false

export const NOVO_MOUSE_ENABLED = import.meta.env.VITE_NOVO_MOUSE_ENABLED !== 'false';
export const NOVO_TECLADO_ENABLED = import.meta.env.VITE_NOVO_TECLADO_ENABLED !== 'false';
export const NOVO_HARDWARE_ENABLED = import.meta.env.VITE_NOVO_HARDWARE_ENABLED !== 'false';

// Mapa genérico por módulo
export const NOVO_MODULO_HABILIDADES_ENABLED = {
  mouse: NOVO_MOUSE_ENABLED,
  teclado: NOVO_TECLADO_ENABLED,
  hardware: NOVO_HARDWARE_ENABLED,
};

export function isModuloHabilidadesAtivo(modulo) {
  return Boolean(NOVO_MODULO_HABILIDADES_ENABLED[String(modulo || '').toLowerCase()]);
}
