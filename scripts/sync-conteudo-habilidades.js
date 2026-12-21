// scripts/sync-conteudo-habilidades.js
// Sincroniza e normaliza os arquivos de conteúdo baseados em habilidades
// (fonte única em src/data/) para os espelhos usados pelo backend (server/data/),
// garantindo que o deploy serverless na Vercel empacote tudo corretamente.
//
// Uso: node scripts/sync-conteudo-habilidades.js
// (Para expandir Teclado ou Hardware no futuro, basta adicionar uma entrada em FONTES.)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const FONTES = [
  {
    modulo: 'mouse',
    origem: path.join(ROOT, 'server', 'data', 'habilidades-mouse.json'),
    destino: path.join(ROOT, 'server', 'data', 'habilidades-mouse.json'),
  },
  {
    modulo: 'teclado',
    origem: path.join(ROOT, 'server', 'data', 'habilidades-teclado.json'),
    destino: path.join(ROOT, 'server', 'data', 'habilidades-teclado.json'),
  },
  {
    modulo: 'hardware',
    origem: path.join(ROOT, 'server', 'data', 'habilidades-hardware.json'),
    destino: path.join(ROOT, 'server', 'data', 'habilidades-hardware.json'),
  },
];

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
  if (modos.length > 0 && modos.every((m) => m === 'pessoa')) {
    return 'pessoa';
  }
  if (modos.some((m) => m.includes('pergunta')) || Boolean(adaptativo?.confirmacao_pergunta)) {
    return 'site_e_pergunta';
  }
  return 'site';
}

function normalizarCatalogo(raw) {
  const partesNormalizadas = [];
  const licoesPlanas = [];
  const habilidadeParaLicoes = {};
  const idsVistos = new Set();
  const idsDuplicados = [];

  let ordemGlobal = 1;

  // Aceita tanto { partes: [{ parte, licoes }] } quanto catálogo já normalizado
  // com { partes: [{ numero, titulo, licaoIds }], licoes: [...] }
  const temPartesComLicoes =
    Array.isArray(raw.partes) && raw.partes.some((p) => Array.isArray(p.licoes));

  const gruposParte = temPartesComLicoes
    ? raw.partes
    : (() => {
        const mapa = new Map();
        (raw.licoes || []).forEach((licao) => {
          const nomeParte = licao.parteTitulo || licao.parte || `Parte ${licao.parteNumero || 1}`;
          if (!mapa.has(nomeParte)) mapa.set(nomeParte, []);
          mapa.get(nomeParte).push(licao);
        });
        return [...mapa.entries()].map(([parte, licoes]) => ({ parte, licoes }));
      })();

  gruposParte.forEach((parteObj, indiceParte) => {
    const numeroParte = indiceParte + 1;
    const tituloParte = parteObj.parte || `Parte ${numeroParte}`;
    const licoesDaParte = [];

    (parteObj.licoes || []).forEach((licao) => {
      if (idsVistos.has(licao.id)) {
        idsDuplicados.push(licao.id);
      }
      idsVistos.add(licao.id);

      const habilidades = (licao.habilidades || []).map((h) => ({
        codigo: h.codigo,
        descricao: h.descricao || null,
        nivel: h.nivel || null,
        como_saber: h.como_saber || null,
      }));

      habilidades.forEach((h) => {
        if (!habilidadeParaLicoes[h.codigo]) habilidadeParaLicoes[h.codigo] = [];
        habilidadeParaLicoes[h.codigo].push(licao.id);
      });

      const componenteSugerido = classificarComponente(licao.jogo?.mecanica);
      const modoAvaliacao = determinarModoAvaliacao(habilidades, componenteSugerido, licao.adaptativo);

      const normalizada = {
        id: licao.id,
        ordem: typeof licao.ordem === 'number' ? licao.ordem : ordemGlobal,
        parteNumero: numeroParte,
        parteTitulo: tituloParte,
        area: licao.area || null,
        areaCodigo: licao.areaCodigo || extrairCodigoArea(licao.area),
        titulo: licao.titulo,
        habilidades,
        preRequisitosRaw: Array.isArray(licao.pre_requisitos)
          ? licao.pre_requisitos
          : Array.isArray(licao.preRequisitosRaw)
            ? licao.preRequisitosRaw
            : [],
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
        nota_tecnica: licao.nota_tecnica || null,
        observacao_equipe: licao.observacao_equipe || null,
      };

      ordemGlobal += 1;
      licoesDaParte.push(normalizada.id);
      licoesPlanas.push(normalizada);
    });

    partesNormalizadas.push({
      numero: numeroParte,
      titulo: tituloParte,
      licaoIds: licoesDaParte,
    });
  });

  // Resolve pré-requisitos mistos (ids de lição OU códigos de habilidade Dxx.y)
  const prereqsNaoResolvidos = new Set();
  licoesPlanas.forEach((licao) => {
    const preLicoes = new Set();
    const preHabilidades = new Set();

    licao.preRequisitosRaw.forEach((ref) => {
      if (idsVistos.has(ref)) {
        preLicoes.add(ref);
      } else if (habilidadeParaLicoes[ref]) {
        preHabilidades.add(ref);
        habilidadeParaLicoes[ref].forEach((lid) => preLicoes.add(lid));
      } else {
        prereqsNaoResolvidos.add(ref);
        preHabilidades.add(ref);
      }
    });

    licao.preRequisitosLicoes = [...preLicoes];
    licao.preRequisitosHabilidades = [...preHabilidades];
  });

  const habilidadesUnicas = Object.keys(habilidadeParaLicoes).sort();

  return {
    versao_esquema: raw.versao_esquema || '0.1',
    modulo: raw.modulo,
    gerado_em: raw.gerado_em || null,
    convencoes: raw.convencoes || {},
    estatisticas: {
      partes: partesNormalizadas.length,
      licoes: licoesPlanas.length,
      habilidades: habilidadesUnicas.length,
      idsDuplicados,
      prereqsNaoResolvidos: [...prereqsNaoResolvidos].sort(),
    },
    partes: partesNormalizadas,
    habilidadeParaLicoes,
    licoes: licoesPlanas,
  };
}

for (const fonte of FONTES) {
  const raw = JSON.parse(fs.readFileSync(fonte.origem, 'utf8'));
  const normalizado = normalizarCatalogo(raw);
  fs.mkdirSync(path.dirname(fonte.destino), { recursive: true });
  fs.writeFileSync(fonte.destino, JSON.stringify(normalizado, null, 2), 'utf8');

  const st = normalizado.estatisticas;
  console.log(
    `[sync-habilidades] ${fonte.modulo}: ${st.licoes} licoes, ${st.habilidades} habilidades, ${st.partes} partes -> ${path.relative(ROOT, fonte.destino)}`
  );
  if (st.idsDuplicados.length > 0) {
    console.warn(`  AVISO: IDs duplicados: ${st.idsDuplicados.join(', ')}`);
  }
  if (st.prereqsNaoResolvidos.length > 0) {
    console.warn(
      `  AVISO: ${st.prereqsNaoResolvidos.length} pre-requisito(s) ainda nao definido(s) no JSON: ${st.prereqsNaoResolvidos.join(', ')}`
    );
  }
}
