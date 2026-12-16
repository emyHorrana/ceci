import { useContext } from 'react';
import { TourContext } from '../../context/TourContext';
import styles from './BotaoAjudaPagina.module.css';

export function BotaoAjudaPagina({
  pagina,
  opcoes,
  texto = 'Explicar esta página',
  titulo = 'Ver explicação desta página',
}) {
  const { tourAtivo, abrirTourPagina } = useContext(TourContext) || {};

  if (!abrirTourPagina || !pagina) return null;

  return (
    <button
      type="button"
      className={styles.botao}
      data-tour="ajuda-pagina"
      title={titulo}
      disabled={tourAtivo}
      onClick={() => abrirTourPagina(pagina, opcoes)}
    >
      <span className={styles.icone} aria-hidden="true">?</span>
      <span className={styles.texto}>{texto}</span>
    </button>
  );
}
