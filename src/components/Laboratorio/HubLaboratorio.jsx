// HubLaboratorio.jsx
// Tela inicial do Laboratório: um quadro por jogo (capa, nome, resumo,
// como jogar e o botão "Jogar"). Jogo bloqueado mostra o motivo.

import { JOGOS_LABORATORIO } from '../../data/jogosLaboratorio';
import styles from './HubLaboratorio.module.css';

export function HubLaboratorio({ statusModos, onJogar, onIrParaAula }) {
  return (
    <ul className={styles.grade} data-tour="lab-jogos">
      {JOGOS_LABORATORIO.map((jogo) => {
        const status = statusModos[jogo.id];
        const desbloqueado = status?.desbloqueado ?? true;
        const idTitulo = `jogo-${jogo.id}-titulo`;
        const abrir = () => desbloqueado && onJogar(jogo.id);

        return (
          <li key={jogo.id} className={styles.item}>
            <article
              className={`${styles.quadro} ${!desbloqueado ? styles.bloqueado : ''}`}
              aria-labelledby={idTitulo}
            >
              {/* Capa: clicável com o mouse por conveniência; quem usa
                  teclado/leitor de tela usa o botão "Jogar" logo abaixo. */}
              <div
                className={styles.capa}
                onClick={abrir}
                aria-hidden="true"
              >
                {jogo.capa ? (
                  <img className={styles.capaImg} src={jogo.capa} alt="" />
                ) : (
                  <span className={styles.capaVazia} />
                )}
                {jogo.detalhe && <span className={styles.etiqueta}>{jogo.detalhe}</span>}
              </div>

              <div className={styles.corpo}>
                <h2 id={idTitulo} className={styles.titulo}>{jogo.titulo}</h2>
                <p className={styles.resumo}>{jogo.resumo}</p>
                <p className={styles.comoJogar}>
                  <strong>Como jogar:</strong> {jogo.comoJogar}
                </p>
              </div>

              <div className={styles.acao}>
                {desbloqueado ? (
                  <button type="button" className={styles.jogar} onClick={abrir}>
                    Jogar
                  </button>
                ) : (
                  <>
                    <p className={styles.aviso}>
                      <strong>Bloqueado.</strong> Para liberar, faça a aula:{' '}
                      <strong>{status?.info?.tituloAula || 'ver módulos'}</strong>
                    </p>
                    <button
                      type="button"
                      className={styles.irAula}
                      onClick={() => onIrParaAula(status?.info?.rotaAula || '/modulos')}
                    >
                      Ir para a aula
                    </button>
                  </>
                )}
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
