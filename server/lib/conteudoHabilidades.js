// server/lib/conteudoHabilidades.js
// Carregador genérico dos catálogos de habilidades normalizados em server/data/.
// Gerado a partir de src/data/ via `npm run sync:habilidades`.
// Para expandir Teclado ou Hardware no futuro, basta registrar o arquivo aqui.

const path = require('path');

const ARQUIVOS_POR_MODULO = {
  mouse: path.join(__dirname, '..', 'data', 'habilidades-mouse.json'),
  teclado: path.join(__dirname, '..', 'data', 'habilidades-teclado.json'),
  hardware: path.join(__dirname, '..', 'data', 'habilidades-hardware.json'),
};

const cache = new Map();

function listarModulosDisponiveis() {
  return Object.keys(ARQUIVOS_POR_MODULO);
}

function carregarCatalogo(modulo) {
  const chave = String(modulo || '').toLowerCase();
  const caminho = ARQUIVOS_POR_MODULO[chave];
  if (!caminho) return null;

  if (!cache.has(chave)) {
    // require carrega e valida o JSON gerado (empacotado automaticamente na Vercel)
    cache.set(chave, require(caminho));
  }
  return cache.get(chave);
}

function buscarLicao(modulo, licaoId) {
  const catalogo = carregarCatalogo(modulo);
  if (!catalogo) return null;
  return catalogo.licoes.find((l) => l.id === licaoId) || null;
}

module.exports = {
  listarModulosDisponiveis,
  carregarCatalogo,
  buscarLicao,
};
