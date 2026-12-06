// TeclaCaractereGame.jsx
// "Digite este caractere": mostra um caractere grande (letra, número,
// pontuação, letra com acento...) e a pessoa precisa digitá-lo de verdade.
//
// Em vez de olhar e.code (que não sabe nada de Shift, CapsLock ou tecla
// morta de acento), compara o TEXTO que chegou no campo - por isso
// funciona com maiúsculas, acentos (á, ã, ç...) e qualquer layout.
//
//   <TeclaCaractereGame reportResult={fn} alvo="Á" dica="..." />
//
// Props:
//   reportResult (função, obrigatória) - (sucesso, meta)
//   alvo         (string, obrigatória) - o caractere pedido
//   dica         (string) - como digitar

import { useEffect, useRef, useState } from 'react';
import styles from './TeclaCaractereGame.module.css';

const normalizar = (t) => (t || '').normalize('NFC');

export function TeclaCaractereGame({ reportResult, alvo, dica }) {
  const inputRef = useRef(null);
  const ultimaAvaliacao = useRef(0);
  const [estado, setEstado] = useState('espera'); // espera | certo | errado

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const avaliar = (texto) => {
    const digitado = Array.from(normalizar(texto)).pop();
    if (!digitado) return;

    // onInput e onCompositionEnd podem disparar juntos para o mesmo acento
    const agora = Date.now();
    if (agora - ultimaAvaliacao.current < 60) return;
    ultimaAvaliacao.current = agora;

    if (inputRef.current) inputRef.current.value = '';

    if (digitado === normalizar(alvo)) {
      setEstado('certo');
      reportResult(true, { alvo, digitado });
    } else {
      setEstado('errado');
      reportResult(false, { alvo, digitado });
      setTimeout(() => setEstado('espera'), 450);
    }
  };

  return (
    <div
      className={styles.wrapper}
      data-estado={estado}
      onClick={() => inputRef.current?.focus()}
    >
      <p className={styles.rotulo}>Digite este caractere:</p>
      <div className={styles.alvo} aria-label={`Digite: ${alvo}`}>
        {alvo}
      </div>
      <p className={styles.dica}>{dica}</p>
      <input
        ref={inputRef}
        className={styles.campo}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Campo para digitar o caractere pedido"
        placeholder="Clique aqui e digite"
        onInput={(e) => {
          if (e.nativeEvent.isComposing) return;
          avaliar(e.target.value);
        }}
        onCompositionEnd={(e) => avaliar(e.data || e.target.value)}
        disabled={estado === 'certo'}
      />
    </div>
  );
}
