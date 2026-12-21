// src/data/habilidadesCatalogo.js
// Adaptador genérico de catálogos baseados em habilidades no front-end.
// Hoje carrega o módulo Mouse (`server/data/habilidades-mouse.json`); para
// expandir Teclado ou Hardware depois, basta registrar o JSON em FONTES_CATALOGO.
//
// IMPORTANTE (UX): partes, áreas e códigos (D01.1 etc.) existem aqui APENAS
// para o algoritmo e para a organização interna — a interface do aluno abstrai
// essas divisões para manter a experiência simples e acolhedora.

import mouseRaw from '../../server/data/habilidades-mouse.json';
import tecladoRaw from '../../server/data/habilidades-teclado.json';
import hardwareRaw from '../../server/data/habilidades-hardware.json';

const FONTES_CATALOGO = {
  mouse: {
    titulo: 'Mouse',
    emoji: '🖱️',
    raw: mouseRaw,
  },
  teclado: {
    titulo: 'Teclado',
    emoji: '⌨️',
    raw: tecladoRaw,
  },
  hardware: {
    titulo: 'Hardware',
    emoji: '🖥️',
    raw: hardwareRaw,
  },
};

function extrairCodigoArea(areaStr) {
  if (!areaStr) return null;
  const m = String(areaStr).match(/^([DTH]\d+)/i);
  return m ? m[1].toUpperCase() : null;
}

function classificarComponente(mecanica) {
  const m = String(mecanica || '').toLowerCase();
  if (m.includes('autorrelato') || m.includes('confirmação') || m.includes('lembrete de pausa')) {
    return 'checklist';
  }
  if (m.includes('arrastarsoltar')) return 'arrastar';
  if (m.includes('scrollgame') && !m.includes('clicaralvo')) return 'scroll';
  if (m.includes('digitartexto')) return 'digitar';
  if (m.includes('atalhoteclado')) return 'atalho';
  if (m.includes('clicaralvo')) return 'clicar';
  if (m.includes('simulação') || m.includes('simulacao')) return 'simulacao';
  if (m.includes('exploração livre') || m.includes('minigame')) return 'exploracao';
  return 'pendente';
}

function determinarModoAvaliacao(habilidades, componenteSugerido, adaptativo) {
  if (componenteSugerido === 'checklist') return 'pessoa';
  const modos = habilidades.map((h) => String(h.como_saber || '').trim().toLowerCase()).filter(Boolean);
  if (modos.length > 0 && modos.every((m) => m === 'pessoa')) return 'pessoa';
  if (modos.some((m) => m.includes('pergunta')) || Boolean(adaptativo?.confirmacao_pergunta)) {
    return 'site_e_pergunta';
  }
  return 'site';
}

const catalogosCache = new Map();

export function getCatalogoModulo(modulo) {
  const chave = String(modulo || '').toLowerCase();
  const fonte = FONTES_CATALOGO[chave];
  if (!fonte) return null;

  if (catalogosCache.has(chave)) return catalogosCache.get(chave);

  const licoes = Array.isArray(fonte.raw.licoes)
    ? fonte.raw.licoes
    : (() => {
        const lista = [];
        let ordemGlobal = 1;

        (fonte.raw.partes || []).forEach((parteObj, indiceParte) => {
          const numeroParte = indiceParte + 1;
          const tituloParte = parteObj.parte || `Parte ${numeroParte}`;

          (parteObj.licoes || []).forEach((licao) => {
            const habilidades = (licao.habilidades || []).map((h) => ({
              codigo: h.codigo,
              descricao: h.descricao || null,
              nivel: h.nivel || null,
              como_saber: h.como_saber || null,
            }));
            const componenteSugerido = classificarComponente(licao.jogo?.mecanica);
            const modoAvaliacao = determinarModoAvaliacao(habilidades, componenteSugerido, licao.adaptativo);

            lista.push({
              id: licao.id,
              ordem: typeof licao.ordem === 'number' ? licao.ordem : ordemGlobal,
              parteNumero: numeroParte,
              parteTitulo: tituloParte,
              area: licao.area || null,
              areaCodigo: extrairCodigoArea(licao.area),
              titulo: licao.titulo,
              habilidades,
              objetivo: licao.objetivo || null,
              teoria: Array.isArray(licao.teoria) ? licao.teoria : [],
              exemplo_dia_a_dia: licao.exemplo_dia_a_dia || null,
              falas_ceci: licao.falas_ceci || null,
              travas: Array.isArray(licao.travas) ? licao.travas : [],
              demonstracao: licao.demonstracao || null,
              jogo: licao.jogo || null,
              componenteSugerido,
              modoAvaliacao,
              adaptativo: licao.adaptativo || null,
            });

            ordemGlobal += 1;
          });
        });

        return lista;
      })();

  const normalizado = {
    modulo: chave,
    titulo: fonte.titulo,
    emoji: fonte.emoji,
    licoes,
  };

  catalogosCache.set(chave, normalizado);
  return normalizado;
}

export function getLicaoPorId(modulo, licaoId) {
  const catalogo = getCatalogoModulo(modulo);
  if (!catalogo) return null;
  return catalogo.licoes.find((l) => l.id === licaoId) || null;
}

export function getProximaLicaoLinear(modulo, licaoId) {
  const catalogo = getCatalogoModulo(modulo);
  if (!catalogo) return null;
  const idx = catalogo.licoes.findIndex((l) => l.id === licaoId);
  if (idx === -1 || idx >= catalogo.licoes.length - 1) return null;
  return catalogo.licoes[idx + 1];
}
