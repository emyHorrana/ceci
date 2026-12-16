// TourGuiado.jsx
// Tutorial guiado: escurece e DESFOCA tudo que ainda não interessa e deixa
// nítido só o item explicado. A Ceci aparece num cartão com uma seta amarelo
// escuro apontando para o item, e o desfoque "anda" de um item para o outro
// a cada passo — inclusive navegando entre guias do menu.
//
// COMO O DESFOQUE FUNCIONA
// São 4 painéis (cima, baixo, esquerda, direita) com backdrop-filter:
// blur ao redor do retângulo do item. Mudar o tamanho dos painéis (com
// transition) faz o "buraco" nítido deslizar até o próximo item.
//
// ACESSIBILIDADE
// - role="dialog" com título e texto lidos pelo leitor de tela;
// - o foco fica dentro do cartão (Tab alterna entre os botões);
// - Esc pula o tutorial; setas esquerda/direita voltam/avançam;
// - animações são desligadas em prefers-reduced-motion.
//
// Props:
//   passos     lista de passos (ver passosTour.js)
//   rotaAtual  pathname + search atual
//   onNavegar  chamado quando o passo pede outra rota
//   onPasso    chamado ao entrar em um passo
//   onFechar   chamado ao concluir ou pular

import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { TextSizeContext } from '../../context/TextSizeContext';
import { Mascote } from '../Mascote/Mascote';
import styles from './TourGuiado.module.css';

const FOLGA = 6; // px de respiro em volta do item em destaque
const DISTANCIA_CARTAO = 46; // px entre o destaque e o cartão (folga para a seta e o balanço sem encostar no anel)
const MARGEM_LATERAL = 16;
const MARGEM_TOPO = 56; // abaixo da barra fixa de tamanho de texto (44px)
const MARGEM_BAIXO = 12;
const LARGURA_BREAKPOINT = 900;
const BORDA_CARTAO = 3; // border: 3px de .cartao (padding-box começa 3px para dentro)
const MARGEM_SETA = 30; // mantém a seta na parte reta da borda, longe dos cantos arredondados

function clamp(valor, minimo, maximo) {
  return Math.max(minimo, Math.min(maximo, valor));
}

function limitarSeta(centroAlvo, inicioCartao, tamanhoCartao) {
  return clamp(
    centroAlvo - (inicioCartao + BORDA_CARTAO),
    MARGEM_SETA,
    Math.max(MARGEM_SETA, tamanhoCartao - MARGEM_SETA - BORDA_CARTAO * 2),
  );
}

function medirCentro() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return { top: vh / 2, left: vw / 2, width: 0, height: 0, vw, vh, centro: true };
}

function retanguloParaArea(r) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const top = Math.max(0, r.top - FOLGA);
  const left = Math.max(0, r.left - FOLGA);
  const right = Math.min(vw, r.right + FOLGA);
  const bottom = Math.min(vh, r.bottom + FOLGA);
  return {
    top,
    left,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
    vw,
    vh,
    centro: false,
  };
}

function precisaRolarParaElemento(r, tipoContainer) {
  if (tipoContainer === 'header') {
    return r.left < 0 || r.right > window.innerWidth || r.top < 44 || r.bottom > window.innerHeight;
  }
  if (tipoContainer === 'sidebar') {
    return r.left < 0 || r.right > window.innerWidth || r.top < 48 || r.bottom > window.innerHeight;
  }
  const topbar = document.querySelector('main > header');
  const limiteTopo = topbar ? Math.max(110, Math.ceil(topbar.getBoundingClientRect().bottom) + 8) : 110;
  return r.top < limiteTopo || r.bottom > window.innerHeight - 24;
}

function calcularPosicao(area, larguraCartao, alturaCartao) {
  if (area.centro) {
    return {
      estiloCartao: {
        width: larguraCartao,
        left: area.vw / 2 - larguraCartao / 2,
        top: Math.max(12, area.vh / 2 - alturaCartao / 2),
      },
      estiloSeta: undefined,
      lado: null,
    };
  }

  const cx = area.left + area.width / 2;
  const cy = area.top + area.height / 2;
  const ehSidebar = area.left < 280 && area.vw > LARGURA_BREAKPOINT && area.width < 260;
  const ehLargo = area.width >= area.vw * 0.45;
  const ehTopo = area.top < MARGEM_TOPO;

  const candidatos = {
    direita: () => {
      const left = area.left + area.width + DISTANCIA_CARTAO;
      if (left + larguraCartao > area.vw - MARGEM_LATERAL) return null;
      const top = clamp(cy - alturaCartao / 2, MARGEM_TOPO, Math.max(MARGEM_TOPO, area.vh - alturaCartao - MARGEM_BAIXO));
      return {
        estiloCartao: { width: larguraCartao, left, top },
        lado: 'esquerda',
        estiloSeta: { top: limitarSeta(cy, top, alturaCartao) },
      };
    },
    esquerda: () => {
      const left = area.left - DISTANCIA_CARTAO - larguraCartao;
      if (left < MARGEM_LATERAL) return null;
      const top = clamp(cy - alturaCartao / 2, MARGEM_TOPO, Math.max(MARGEM_TOPO, area.vh - alturaCartao - MARGEM_BAIXO));
      return {
        estiloCartao: { width: larguraCartao, left, top },
        lado: 'direita',
        estiloSeta: { top: limitarSeta(cy, top, alturaCartao) },
      };
    },
    baixo: () => {
      const top = area.top + area.height + DISTANCIA_CARTAO;
      if (top + alturaCartao > area.vh - MARGEM_BAIXO) return null;
      const left = clamp(cx - larguraCartao / 2, MARGEM_LATERAL, area.vw - larguraCartao - MARGEM_LATERAL);
      return {
        estiloCartao: { width: larguraCartao, left, top },
        lado: 'cima',
        estiloSeta: { left: limitarSeta(cx, left, larguraCartao) },
      };
    },
    cima: () => {
      const top = area.top - DISTANCIA_CARTAO - alturaCartao;
      if (top < MARGEM_TOPO) return null;
      const left = clamp(cx - larguraCartao / 2, MARGEM_LATERAL, area.vw - larguraCartao - MARGEM_LATERAL);
      return {
        estiloCartao: { width: larguraCartao, left, top },
        lado: 'baixo',
        estiloSeta: { left: limitarSeta(cx, left, larguraCartao) },
      };
    },
  };

  const ordem = ehSidebar
    ? ['direita', 'baixo', 'cima', 'esquerda']
    : ehTopo || ehLargo
      ? ['baixo', 'cima', 'direita', 'esquerda']
      : ['direita', 'esquerda', 'baixo', 'cima'];

  for (const direcao of ordem) {
    const pos = candidatos[direcao]();
    if (pos) return pos;
  }

  // Fallback para alvos muito altos em telas baixas: mantém o cartão sempre visível
  const espacoBaixo = area.vh - (area.top + area.height);
  const espacoCima = area.top - MARGEM_TOPO;
  const left = clamp(cx - larguraCartao / 2, MARGEM_LATERAL, area.vw - larguraCartao - MARGEM_LATERAL);
  if (espacoBaixo >= espacoCima) {
    const top = Math.max(12, area.vh - alturaCartao - MARGEM_BAIXO);
    return {
      estiloCartao: { width: larguraCartao, left, top },
      lado: 'cima',
      estiloSeta: { left: limitarSeta(cx, left, larguraCartao) },
    };
  }
  const top = Math.min(MARGEM_TOPO, Math.max(12, area.vh - alturaCartao - MARGEM_BAIXO));
  return {
    estiloCartao: { width: larguraCartao, left, top },
    lado: 'baixo',
    estiloSeta: { left: limitarSeta(cx, left, larguraCartao) },
  };
}

const CLASSE_SETA = {
  esquerda: styles.setaEsquerda,
  direita: styles.setaDireita,
  cima: styles.setaCima,
  baixo: styles.setaBaixo,
};

export function TourGuiado({ passos, rotaAtual, onNavegar, onPasso, onFechar }) {
  const { textSize, setTextSize, niveis = [], rotulos = {} } = useContext(TextSizeContext) || {};
  const [indice, setIndice] = useState(0);
  const [area, setArea] = useState(medirCentro);
  const [alturaCartao, setAlturaCartao] = useState(220);
  const cartaoRef = useRef(null);
  const proximoRef = useRef(null);

  const indiceSeguro = Math.min(indice, passos.length - 1);
  const passo = passos[indiceSeguro];
  const ultimo = indiceSeguro === passos.length - 1;

  const irPara = useCallback((novo) => {
    const proximoPasso = passos[novo];
    if (!proximoPasso) return;
    setIndice(novo);
    onPasso?.(proximoPasso);
    if (!proximoPasso.alvo) {
      setArea(medirCentro());
    }
    if (proximoPasso.rota && proximoPasso.rota !== rotaAtual) {
      onNavegar?.(proximoPasso.rota);
    }
  }, [passos, rotaAtual, onNavegar, onPasso]);

  // Localiza, rola até o elemento e mede o destaque a cada passo, troca de rota ou redimensionamento
  useEffect(() => {
    if (!passo) return undefined;
    if (passo.rota && rotaAtual && passo.rota !== rotaAtual) {
      return undefined;
    }

    if (!passo.alvo) {
      const id = requestAnimationFrame(() => {
        setArea(medirCentro());
        const altura = cartaoRef.current?.offsetHeight;
        if (altura) setAlturaCartao(altura);
      });
      const aoRedimensionar = () => setArea(medirCentro());
      window.addEventListener('resize', aoRedimensionar);
      return () => {
        cancelAnimationFrame(id);
        window.removeEventListener('resize', aoRedimensionar);
      };
    }

    let cancelado = false;
    let ultimoEl = null;
    let rafId = 0;

    const sincronizar = (permitirScroll) => {
      if (cancelado) return;
      const el = document.querySelector(`[data-tour="${passo.alvo}"]`);
      if (!el) return;

      const r0 = el.getBoundingClientRect();
      if (r0.width === 0 && r0.height === 0) return;

      if (permitirScroll || el !== ultimoEl) {
        const ehHeader = Boolean(el.closest('header'));
        const ehSidebar = !ehHeader && Boolean(el.closest('aside, nav'));
        const tipoContainer = ehHeader ? 'header' : ehSidebar ? 'sidebar' : 'main';
        const ehFixo = ehHeader || (ehSidebar && window.innerWidth > LARGURA_BREAKPOINT);
        if (precisaRolarParaElemento(r0, tipoContainer)) {
          const opcoesScroll = {
            behavior: 'instant',
            block: ehFixo ? 'nearest' : 'center',
            inline: 'center',
          };
          try {
            el.scrollIntoView?.(opcoesScroll);
          } catch {
            el.scrollIntoView?.({
              behavior: 'auto',
              block: opcoesScroll.block,
              inline: opcoesScroll.inline,
            });
          }
        }
        // Bloco de conteúdo que não deixa espaço para o cartão nem embaixo
        // nem em cima (comum em celular e com letra grande): sobe o bloco
        // para perto do topo, deixando o espaço de baixo livre para o cartão.
        if (tipoContainer === 'main') {
          const r1 = el.getBoundingClientRect();
          const vh = window.innerHeight;
          const reservado = (cartaoRef.current?.offsetHeight || 220) + DISTANCIA_CARTAO + MARGEM_BAIXO;
          const cabeBaixo = r1.bottom + FOLGA + reservado <= vh;
          const cabeCima = r1.top - FOLGA - reservado >= MARGEM_TOPO - DISTANCIA_CARTAO;
          const largo = r1.width >= window.innerWidth * 0.45 || window.innerWidth <= LARGURA_BREAKPOINT;
          const cabeTudo = r1.height + FOLGA * 2 + reservado + MARGEM_TOPO <= vh;
          if (largo && !cabeBaixo && !cabeCima && cabeTudo) {
            const anterior = el.style.scrollMarginTop;
            el.style.scrollMarginTop = `${MARGEM_TOPO + FOLGA}px`;
            try {
              el.scrollIntoView?.({ behavior: 'instant', block: 'start', inline: 'center' });
            } catch {
              el.scrollIntoView?.({ behavior: 'auto', block: 'start', inline: 'center' });
            }
            el.style.scrollMarginTop = anterior;
          }
        }
        ultimoEl = el;
      }

      const r = el.getBoundingClientRect();
      setArea(retanguloParaArea(r));
      const altura = cartaoRef.current?.offsetHeight;
      if (altura) setAlturaCartao(altura);
    };

    rafId = requestAnimationFrame(() => sincronizar(true));

    const observador = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => sincronizar(!ultimoEl));
        })
      : null;
    observador?.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-tour', 'class', 'style'],
    });

    const aoMover = () => sincronizar(false);
    window.addEventListener('resize', aoMover);
    window.addEventListener('scroll', aoMover, true);

    const fallbackTimer = setTimeout(() => {
      if (!cancelado && !ultimoEl) {
        setArea(medirCentro());
      }
    }, 1200);

    return () => {
      cancelado = true;
      cancelAnimationFrame(rafId);
      clearTimeout(fallbackTimer);
      observador?.disconnect();
      window.removeEventListener('resize', aoMover);
      window.removeEventListener('scroll', aoMover, true);
    };
  }, [passo, rotaAtual]);

  // Acompanha mudanças de altura do cartão (texto diferente por passo ou tamanho de fonte)
  useEffect(() => {
    const el = cartaoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const obs = new ResizeObserver(() => {
      if (el.offsetHeight) setAlturaCartao(el.offsetHeight);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Foco no botão principal a cada passo e mantém foco dentro do diálogo
  useEffect(() => {
    proximoRef.current?.focus();
  }, [indiceSeguro]);

  useEffect(() => {
    const manterFoco = (e) => {
      if (
        passo?.permitirCliqueAlvo
        && e.target instanceof Element
        && e.target.closest(`[data-tour="${passo.alvo}"]`)
      ) {
        return;
      }
      if (cartaoRef.current && !cartaoRef.current.contains(e.target)) {
        proximoRef.current?.focus();
      }
    };
    document.addEventListener('focusin', manterFoco);
    return () => document.removeEventListener('focusin', manterFoco);
  }, [passo?.permitirCliqueAlvo, passo?.alvo]);

  const avancar = () => (ultimo ? onFechar() : irPara(indiceSeguro + 1));
  const voltar = () => indiceSeguro > 0 && irPara(indiceSeguro - 1);

  // Só aplica o tamanho: quem decide a hora de seguir é a pessoa (botão
  // "Continuar"), para poder testar todas as opções antes de escolher.
  const escolherTamanho = (nivel) => {
    setTextSize?.(nivel);
  };

  const aoTeclar = (e) => {
    // Impede que jogos em segundo plano (ex.: Tecla certa) escutem teclas do tutorial
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      onFechar();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (!passo?.obrigatorio) avancar();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      voltar();
    } else if (e.key === 'Tab') {
      // mantém o foco dentro do cartão
      const botoes = cartaoRef.current?.querySelectorAll('button');
      if (!botoes?.length) return;
      const primeiro = botoes[0];
      const final = botoes[botoes.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        final.focus();
      } else if (!e.shiftKey && document.activeElement === final) {
        e.preventDefault();
        primeiro.focus();
      }
    }
  };

  const aoClicarFundo = (e) => {
    if (
      passo?.permitirCliqueAlvo
      && e.target instanceof Element
      && e.target.closest(`[data-tour="${passo.alvo}"]`)
    ) {
      return;
    }
    if (!cartaoRef.current?.contains(e.target)) {
      e.preventDefault();
      proximoRef.current?.focus();
    }
  };

  if (!passo) return null;

  const ehPassoTamanho = passo.tipo === 'tamanho-texto';
  const larguraCartao = Math.min(passo.itens || ehPassoTamanho ? 420 : 336, area.vw - 32);
  const { estiloCartao, estiloSeta, lado } = calcularPosicao(area, larguraCartao, alturaCartao);
  const rotuloBotao = ultimo ? 'Concluir' : (passo.rotuloBotao || (indiceSeguro === 0 ? 'Começar' : 'Próximo'));

  return (
    <div className={styles.raiz} onKeyDown={aoTeclar} onMouseDown={aoClicarFundo}>
      {/* painéis desfocados ao redor do item em destaque */}
      <div className={styles.painel} aria-hidden="true"
        style={{ top: 0, left: 0, width: '100%', height: Math.max(0, area.top) }} />
      <div className={styles.painel} aria-hidden="true"
        style={{ top: area.top + area.height, left: 0, width: '100%', height: Math.max(0, area.vh - area.top - area.height) }} />
      <div className={styles.painel} aria-hidden="true"
        style={{ top: area.top, left: 0, width: Math.max(0, area.left), height: area.height }} />
      <div className={styles.painel} aria-hidden="true"
        style={{ top: area.top, left: area.left + area.width, width: Math.max(0, area.vw - area.left - area.width), height: area.height }} />

      {!area.centro && !passo.permitirCliqueAlvo && (
        <div className={styles.bloqueadorAlvo} aria-hidden="true"
          style={{ top: area.top, left: area.left, width: area.width, height: area.height }} />
      )}

      {!area.centro && (
        <div className={styles.anel} aria-hidden="true"
          style={{ top: area.top, left: area.left, width: area.width, height: area.height }} />
      )}

      <div
        ref={cartaoRef}
        className={styles.cartao}
        style={estiloCartao}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-titulo"
        aria-describedby="tour-texto"
      >
        {lado && (
          <span
            key={lado}
            className={`${styles.seta} ${CLASSE_SETA[lado]}`}
            style={estiloSeta}
            aria-hidden="true"
          />
        )}

        <div className={styles.topo}>
          <div className={styles.ceci} aria-hidden="true">
            <Mascote variante={ultimo ? 'acerto' : 'padrao'} />
          </div>
          <div>
            <p className={styles.contador}>Passo {indiceSeguro + 1} de {passos.length}</p>
            <h2 id="tour-titulo" className={styles.titulo}>{passo.titulo}</h2>
          </div>
        </div>
        <p id="tour-texto" className={styles.texto}>{passo.texto}</p>

        {passo.itens && (
          <ul className={styles.listaItens}>
            {passo.itens.map((item) => (
              <li key={item.nome}>
                <strong>{item.nome}:</strong> {item.desc}
              </li>
            ))}
          </ul>
        )}

        {ehPassoTamanho ? (
          <>
            <div className={styles.tamanhos}>
              {niveis.map((nivel) => {
                const ativo = textSize === nivel;
                return (
                  <button
                    key={nivel}
                    type="button"
                    className={`${styles.tamanhoBotao} ${ativo ? styles.tamanhoAtivo : ''}`}
                    aria-pressed={ativo}
                    onClick={() => escolherTamanho(nivel)}
                  >
                    <span className={styles.tamanhoLetra} data-nivel={nivel} aria-hidden="true">A</span>
                    <span>{rotulos[nivel]}</span>
                  </button>
                );
              })}
            </div>
            <p className={styles.tamanhoAviso} role="status">
              Tamanho escolhido: <strong>{rotulos[textSize]}</strong>
            </p>
            <div className={styles.acoes}>
              <button type="button" ref={proximoRef} className={styles.primario} onClick={avancar}>
                Continuar com este tamanho
              </button>
            </div>
          </>
        ) : (
          <div className={styles.acoes}>
            {!ultimo && !passo.obrigatorio && (
              <button type="button" className={styles.pular} onClick={onFechar}>
                Pular
              </button>
            )}
            {indiceSeguro > 0 && (
              <button type="button" className={styles.secundario} onClick={voltar}>
                Voltar
              </button>
            )}
            <button type="button" ref={proximoRef} className={styles.primario} onClick={avancar}>
              {rotuloBotao}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
