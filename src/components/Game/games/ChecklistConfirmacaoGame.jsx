// ChecklistConfirmacaoGame.jsx
// Componente genérico de autorrelato/confirmação para itens do tipo "Pessoa"
// (postura, superfície, conferência do equipamento, ajustes D19, pausas) e
// confirmações opcionais ("Site + pergunta").
//
// Princípios pedagógicos:
// - Sem tempo limite e sem pontuação.
// - Nunca bloqueia o avanço da trilha: a pessoa pode marcar "Conferi" ou
//   "Ainda não consegui" (ou escolher uma opção de pergunta).
// - Reutilizável em qualquer módulo (Mouse, Teclado, Hardware).

import { useState } from 'react';
import { ButtonPrimary } from '../../Buttons/ButtonPrimary';
import { ButtonOutline } from '../../Buttons/ButtonOutline';
import styles from './ChecklistConfirmacaoGame.module.css';

export function ChecklistConfirmacaoGame({
  itens = [],
  pergunta = null,
  opcoesPergunta = null,
  ajudaExtra = null,
  permitirAindaNaoConsegui,
  onConcluir,
  reportResult,
}) {
  const [marcados, setMarcados] = useState(() => new Set());
  const [opcaoSelecionada, setOpcaoSelecionada] = useState(null);
  const [mostrarAjuda, setMostrarAjuda] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const temOpcoesPergunta = Boolean(
    pergunta && Array.isArray(opcoesPergunta) && opcoesPergunta.length > 0
  );
  const continuarBloqueado = enviado || (temOpcoesPergunta && !opcaoSelecionada);

  const mostrarAindaNaoConsegui =
    permitirAindaNaoConsegui ?? (itens.length > 0 || !opcoesPergunta?.length);

  const toggleItem = (id) => {
    if (enviado) return;
    setMarcados((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const finalizar = (resposta, extraContexto = {}) => {
    if (enviado) return;
    setEnviado(true);

    const payload = {
      resposta,
      contexto: {
        itensMarcados: [...marcados],
        ...extraContexto,
      },
    };

    onConcluir?.(payload);
    // Quando usado dentro de GameMoment, autorrelato sempre conclui de forma acolhedora
    reportResult?.(true, { autorrelato: true, ...payload });
  };

  return (
    <div className={styles.wrapper}>
      {itens.length > 0 && (
        <ul className={styles.lista} aria-label="Itens para conferir">
          {itens.map((item) => {
            const ativo = marcados.has(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`${styles.itemBtn} ${ativo ? styles.itemAtivo : ''}`}
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={ativo}
                  disabled={enviado}
                >
                  <span className={styles.check} aria-hidden="true">
                    {ativo ? '✓' : ''}
                  </span>
                  <span className={styles.itemTexto}>
                    <strong>{item.texto}</strong>
                    {item.detalhe && <small>{item.detalhe}</small>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {pergunta && Array.isArray(opcoesPergunta) && opcoesPergunta.length > 0 && (
        <div className={styles.perguntaBox}>
          <p className={styles.perguntaTexto}>{pergunta}</p>
          <div className={styles.opcoesGrid}>
            {opcoesPergunta.map((op) => {
              const selecionada = opcaoSelecionada === op.valor;
              return (
                <button
                  key={op.valor}
                  type="button"
                  className={`${styles.opcaoBtn} ${selecionada ? styles.opcaoAtiva : ''}`}
                  aria-pressed={selecionada}
                  disabled={enviado}
                  onClick={() => setOpcaoSelecionada(op.valor)}
                >
                  {op.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {ajudaExtra && (
        <div className={styles.ajudaBox}>
          <button
            type="button"
            className={styles.ajudaToggle}
            onClick={() => setMostrarAjuda((v) => !v)}
          >
            {mostrarAjuda ? 'Esconder dica passo a passo' : 'Precisa de uma ajuda para conferir?'}
          </button>
          {mostrarAjuda && <p className={styles.ajudaTexto}>{ajudaExtra}</p>}
        </div>
      )}

      <div className={styles.acoes}>
        <ButtonPrimary
          onClick={() =>
            finalizar(opcaoSelecionada || 'conferi', {
              precisaAjuda: false,
            })
          }
          disabled={continuarBloqueado}
        >
          {itens.length > 0 ? 'Conferi e quero continuar' : 'Continuar'}
        </ButtonPrimary>
        {mostrarAindaNaoConsegui && (
          <ButtonOutline
            onClick={() =>
              finalizar('ainda_nao_consegui', {
                precisaAjuda: true,
              })
            }
            disabled={enviado}
          >
            Ainda não consegui, seguir mesmo assim
          </ButtonOutline>
        )}
      </div>
    </div>
  );
}
