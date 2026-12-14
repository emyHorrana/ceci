// FundoCeciLaterais.jsx
// Plano de fundo decorativo compartilhado pelas páginas públicas do rodapé
// (/sobre-nos, /privacidade, /termos). Espalha ilustrações da Ceci e
// ícones retrô pelas duas margens laterais de forma orgânica e translúcida,
// repetindo verticalmente até o fim da página.

import { useEffect, useRef, useState } from 'react';
import styles from './FundoCeciLaterais.module.css';

// Imagens participantes das repetições laterais (todas no estilo de traço
// marcado/retrô; `ceci-oi.png` foi removida por ter traço diferente).
const IMAGENS_FUNDO = {
  almofada: '/imagens/ceci-puff.png',
  cabecaBaixo: '/imagens/ceci-capturada.png',
  deitada: '/imagens/ceci-acerto.png',
  paz: '/imagens/mascote-ceci.png',
  sorrindo: '/imagens/ceci-sorrindo.png',
  tonta: '/imagens/ceci-caindo.png',
  explorador: '/imagens/explorador.png',
  lixeira: '/imagens/lixeira.png',
};

// Algumas artes têm margens transparentes diferentes das que os valores de
// `size`, `x` e `y` abaixo consideram. `escala` corrige a largura; `dx` e `dy`
// corrigem a posição (frações de `size`). Se trocar uma dessas artes, reajuste.
const AJUSTES = {
  cabecaBaixo: { escala: 0.845, dx: -0.02, dy: 0.03 },
  tonta: { escala: 0.815, dx: -0.058, dy: -0.078 },
  almofada: { escala: 0.872, dx: 0.006, dy: 0.188 },
  paz: { escala: 0.833, dx: -0.006, dy: -0.053 },
};

const BANDA_ALTURA = 900;

// Cada banda tem 900px de altura e coordenadas próprias (x em %, y em px)
// para evitar alinhamento em colunas ou linhas rígidas. Duas composições
// diferentes se alternam verticalmente em cada lado.
const BANDA_ESQ_A = [
  { img: 'almofada',    x: 24, y: 55,  size: 68, rotate: -14, opacity: 0.34 },
  { img: 'sorrindo',    x: 74, y: 115, size: 78, rotate: 12,  opacity: 0.30 },
  { img: 'lixeira',     x: 36, y: 215, size: 54, rotate: -8,  opacity: 0.28 },
  { img: 'deitada',     x: 78, y: 295, size: 74, rotate: 18,  opacity: 0.34 },
  { img: 'tonta',       x: 20, y: 385, size: 62, rotate: -22, opacity: 0.30 },
  { img: 'explorador',  x: 64, y: 470, size: 56, rotate: 9,   opacity: 0.27 },
  { img: 'paz',         x: 28, y: 560, size: 82, rotate: -11, opacity: 0.35 },
  { img: 'cabecaBaixo', x: 76, y: 650, size: 64, rotate: 20,  opacity: 0.30 },
  { img: 'almofada',    x: 42, y: 745, size: 58, rotate: -17, opacity: 0.28 },
  { img: 'sorrindo',    x: 20, y: 840, size: 68, rotate: 13,  opacity: 0.32 },
];

const BANDA_ESQ_B = [
  { img: 'tonta',       x: 70, y: 50,  size: 76, rotate: 15,  opacity: 0.32 },
  { img: 'explorador',  x: 26, y: 140, size: 58, rotate: -19, opacity: 0.28 },
  { img: 'paz',         x: 66, y: 235, size: 64, rotate: -7,  opacity: 0.34 },
  { img: 'cabecaBaixo', x: 22, y: 330, size: 78, rotate: 16,  opacity: 0.30 },
  { img: 'lixeira',     x: 78, y: 415, size: 52, rotate: -14, opacity: 0.27 },
  { img: 'deitada',     x: 44, y: 505, size: 72, rotate: 10,  opacity: 0.35 },
  { img: 'almofada',    x: 18, y: 605, size: 60, rotate: -24, opacity: 0.30 },
  { img: 'sorrindo',    x: 72, y: 690, size: 80, rotate: 8,   opacity: 0.33 },
  { img: 'tonta',       x: 34, y: 785, size: 64, rotate: -12, opacity: 0.29 },
  { img: 'paz',         x: 76, y: 855, size: 58, rotate: 21,  opacity: 0.31 },
];

const BANDA_DIR_A = [
  { img: 'paz',         x: 34, y: 60,  size: 74, rotate: 14,  opacity: 0.33 },
  { img: 'cabecaBaixo', x: 74, y: 135, size: 62, rotate: -16, opacity: 0.30 },
  { img: 'explorador',  x: 26, y: 225, size: 56, rotate: 11,  opacity: 0.27 },
  { img: 'sorrindo',    x: 72, y: 315, size: 78, rotate: -9,  opacity: 0.34 },
  { img: 'almofada',    x: 24, y: 405, size: 60, rotate: 22,  opacity: 0.30 },
  { img: 'tonta',       x: 78, y: 495, size: 70, rotate: -19, opacity: 0.32 },
  { img: 'lixeira',     x: 36, y: 585, size: 54, rotate: 13,  opacity: 0.28 },
  { img: 'deitada',     x: 68, y: 675, size: 78, rotate: -11, opacity: 0.35 },
  { img: 'paz',         x: 24, y: 765, size: 62, rotate: 18,  opacity: 0.30 },
  { img: 'almofada',    x: 74, y: 845, size: 68, rotate: -15, opacity: 0.32 },
];

const BANDA_DIR_B = [
  { img: 'deitada',     x: 28, y: 65,  size: 72, rotate: -13, opacity: 0.33 },
  { img: 'lixeira',     x: 74, y: 145, size: 54, rotate: 17,  opacity: 0.28 },
  { img: 'almofada',    x: 36, y: 240, size: 80, rotate: -8,  opacity: 0.34 },
  { img: 'tonta',       x: 78, y: 335, size: 60, rotate: 21,  opacity: 0.30 },
  { img: 'sorrindo',    x: 20, y: 425, size: 68, rotate: -20, opacity: 0.32 },
  { img: 'explorador',  x: 66, y: 515, size: 58, rotate: 10,  opacity: 0.27 },
  { img: 'cabecaBaixo', x: 24, y: 610, size: 76, rotate: -15, opacity: 0.34 },
  { img: 'paz',         x: 72, y: 700, size: 64, rotate: 12,  opacity: 0.30 },
  { img: 'deitada',     x: 38, y: 790, size: 60, rotate: -22, opacity: 0.29 },
  { img: 'sorrindo',    x: 76, y: 855, size: 68, rotate: 16,  opacity: 0.32 },
];

function Banda({ itens }) {
  return (
    <div className={styles.banda}>
      {itens.map((item, idx) => {
        const { escala = 1, dx = 0, dy = 0 } = AJUSTES[item.img] ?? {};

        return (
          <img
            key={idx}
            src={IMAGENS_FUNDO[item.img]}
            alt=""
            className={styles.decoracaoImg}
            style={{
              left: `${item.x}%`,
              top: `${item.y}px`,
              width: `${item.size * escala}px`,
              opacity: item.opacity,
              transform: `translate(-50%, -50%) rotate(${item.rotate}deg) translate(${item.size * dx}px, ${item.size * dy}px)`,
            }}
          />
        );
      })}
    </div>
  );
}

export function FundoCeciLaterais({ centerHalfWidth = 470 }) {
  const containerRef = useRef(null);
  const [quantidadeBandas, setQuantidadeBandas] = useState(4);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver((entries) => {
      const altura = entries[0]?.contentRect?.height ?? el.clientHeight;
      if (altura > 0) {
        const necessarias = Math.max(1, Math.ceil(altura / BANDA_ALTURA));
        setQuantidadeBandas((atual) => (atual === necessarias ? atual : necessarias));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const indices = Array.from({ length: quantidadeBandas }, (_, i) => i);

  return (
    <div
      ref={containerRef}
      className={styles.decoracoes}
      aria-hidden="true"
      style={{ '--decor-center-half': `${centerHalfWidth}px` }}
    >
      <div className={styles.ladoEsquerdo}>
        {indices.map((i) => (
          <Banda key={i} itens={i % 2 === 0 ? BANDA_ESQ_A : BANDA_ESQ_B} />
        ))}
      </div>

      <div className={styles.ladoDireito}>
        {indices.map((i) => (
          <Banda key={i} itens={i % 2 === 0 ? BANDA_DIR_A : BANDA_DIR_B} />
        ))}
      </div>
    </div>
  );
}
