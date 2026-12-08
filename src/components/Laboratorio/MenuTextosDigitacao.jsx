// MenuTextosDigitacao.jsx
// Escolha do texto do Treino de digitação: categorias + cartões de texto
// (com a melhor marca de cada um) + opção de aceitar letras sem acento.

import { CATEGORIAS_TREINO, NIVEIS_TEXTO, getTextosDaCategoria } from '../../data/textosTreino';
import styles from './MenuTextosDigitacao.module.css';

export function MenuTextosDigitacao({
  categoriaId,
  onCategoria,
  melhores,
  onEscolher,
  semAcento,
  onSemAcento,
}) {
  const categoria = CATEGORIAS_TREINO.find((c) => c.id === categoriaId) || CATEGORIAS_TREINO[0];
  const textos = getTextosDaCategoria(categoria.id);

  return (
    <div className={styles.menu}>
      <div className={styles.categorias} role="group" aria-label="Tipo de texto">
        {CATEGORIAS_TREINO.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`${styles.categoria} ${c.id === categoria.id ? styles.categoriaAtiva : ''}`}
            aria-pressed={c.id === categoria.id}
            onClick={() => onCategoria(c.id)}
          >
            {c.titulo}
          </button>
        ))}
      </div>

      <p className={styles.descricao}>{categoria.descricao}</p>

      <ul className={styles.lista}>
        {textos.map((t) => {
          const melhor = melhores[t.id];
          return (
            <li key={t.id}>
              <button type="button" className={styles.cartao} onClick={() => onEscolher(t.id)}>
                <span className={styles.titulo}>{t.titulo}</span>
                <span className={styles.meta}>
                  <span className={`${styles.nivel} ${styles[`nivel_${t.nivel}`]}`}>{NIVEIS_TEXTO[t.nivel]}</span>
                  <span>
                    {melhor ? `Melhor: ${melhor.ppm} ppm, ${melhor.precisao}%` : 'Ainda não feito'}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <label className={styles.opcao}>
        <input type="checkbox" checked={semAcento} onChange={(e) => onSemAcento(e.target.checked)} />
        Aceitar letra sem acento (digitar &quot;a&quot; no lugar de &quot;á&quot;)
      </label>
    </div>
  );
}
