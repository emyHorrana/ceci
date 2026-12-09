// DigitacaoTextoGame.jsx
// Treino de digitação por texto corrido (Laboratório), no estilo dos sites
// de treino de digitação: a pessoa copia um texto de verdade - com
// maiúsculas, acentos, pontuação e quebras de linha (Enter).
//
// COMO FUNCIONA
// Uma área de texto invisível recebe o que a pessoa digita. Cada caractere
// que chega é comparado com o esperado:
//   - certo  -> avança;
//   - errado -> conta como erro, a tela dá uma piscada e ela tenta de novo
//               (não há "apagar": não dá para seguir com um erro).
// Por comparar o TEXTO recebido (e não o código da tecla), funciona com
// Shift, Caps Lock, teclas mortas de acento (´ ^ ~) e o Ç.
//
// Ao terminar mostra o resultado (palavras por minuto, precisão e tempo) e
// avisa o Laboratório por onConcluir.
//
// Props:
//   texto               (string, obrigatória) - o texto, com \n entre as linhas
//   titulo              (string)
//   aceitarSemAcento    (bool) - aceita "a" no lugar de "á" (para quem está
//                       começando ou tem teclado sem tecla de acento)
//   onConcluir          ({ ppm, precisao, tempoMs, erros }) - ao terminar
//   onRepetir/onProximo/onVoltar - botões da tela de resultado

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { rotuloDedo } from '../../../data/mapaDedos';
import styles from './DigitacaoTextoGame.module.css';

const normalizar = (t) => (t || '').normalize('NFC');

function semAcento(c) {
  return c.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

const NOME_ACENTO = {
  '́': 'agudo (´)',
  '̀': 'grave (`)',
  '̂': 'circunflexo (^)',
  '̃': 'til (~)',
};

/** Texto de ajuda para o caractere que vem agora. */
export function dicaParaCaractere(c) {
  if (!c) return '';
  if (c === '\n') return 'Aperte Enter (mindinho direito) para pular de linha.';
  if (c === ' ') return 'Aperte a barra de espaço (polegar).';
  if (c === 'ç' || c === 'Ç') {
    return `${c === 'Ç' ? 'Segure Shift e a' : 'A'}perte a tecla do Ç (mindinho direito).`;
  }

  const base = semAcento(c);
  const acento = c.normalize('NFD').replace(/[^̀-ͯ]/g, '')[0];
  const maiuscula = base !== base.toLowerCase();
  const dedo = rotuloDedo(base);

  let dica = `Dedo: ${dedo}.`;
  if (acento) {
    dica = `Primeiro a tecla do acento ${NOME_ACENTO[acento] || ''}, depois a letra ${base}. ${dica}`;
  }
  if (maiuscula) dica = `Segure Shift. ${dica}`;
  else if (/[!?:"()@#%]/.test(c)) dica = `Use Shift. ${dica}`;
  return dica.replace(/\s+/g, ' ').trim();
}

export function DigitacaoTextoGame({
  texto,
  titulo,
  aceitarSemAcento = false,
  onConcluir,
  onRepetir,
  onProximo,
  onVoltar,
}) {
  const caracteres = useMemo(() => Array.from(normalizar(texto)), [texto]);
  const [posicao, setPosicao] = useState(0);
  const [erros, setErros] = useState(0);
  const [piscar, setPiscar] = useState(false);
  const [resultado, setResultado] = useState(null);

  const posRef = useRef(0);
  const errosRef = useRef(0);
  const inicioRef = useRef(null);
  const concluidoRef = useRef(false);
  const campoRef = useRef(null);
  const caixaRef = useRef(null);
  const atualRef = useRef(null);
  const ultimaComposicao = useRef({ texto: '', t: 0 });
  const botaoProximoRef = useRef(null);

  useEffect(() => {
    campoRef.current?.focus();
  }, []);

  const finalizar = useCallback(() => {
    concluidoRef.current = true;
    const tempoMs = inicioRef.current ? Date.now() - inicioRef.current : 0;
    const minutos = Math.max(tempoMs / 60000, 1 / 60);
    const ppm = Math.round(caracteres.length / 5 / minutos); // padrão: 1 palavra = 5 caracteres
    const total = caracteres.length + errosRef.current;
    const precisao = total > 0 ? Math.round((caracteres.length / total) * 100) : 100;
    const res = { ppm, precisao, tempoMs, erros: errosRef.current };
    setResultado(res);
    onConcluir?.(res);
  }, [caracteres, onConcluir]);

  const processar = useCallback(
    (entrada) => {
      for (const ch of Array.from(normalizar(entrada))) {
        if (concluidoRef.current) return;
        if (inicioRef.current === null) inicioRef.current = Date.now();

        const esperado = caracteres[posRef.current];
        const certo =
          ch === esperado ||
          (aceitarSemAcento && semAcento(esperado) === ch && esperado !== ch);

        if (certo) {
          posRef.current += 1;
          setPosicao(posRef.current);
          if (posRef.current >= caracteres.length) {
            finalizar();
            return;
          }
        } else {
          errosRef.current += 1;
          setErros(errosRef.current);
          setPiscar(true);
          setTimeout(() => setPiscar(false), 250);
        }
      }
    },
    [caracteres, aceitarSemAcento, finalizar],
  );

  const aoDigitar = (e) => {
    if (e.nativeEvent.isComposing) return;
    const valor = e.target.value;
    e.target.value = '';
    if (!valor) return;
    // Firefox dispara compositionend e depois input com o mesmo texto
    const c = ultimaComposicao.current;
    if (valor === c.texto && Date.now() - c.t < 80) return;
    processar(valor);
  };

  const aoFinalizarComposicao = (e) => {
    const dado = e.data || '';
    ultimaComposicao.current = { texto: dado, t: Date.now() };
    if (e.target) e.target.value = '';
    processar(dado);
  };

  // Mantém a linha atual visível sem rolar a página inteira
  useEffect(() => {
    const caixa = caixaRef.current;
    const atual = atualRef.current;
    if (!caixa || !atual) return;
    const alvo = atual.offsetTop - caixa.clientHeight / 3;
    caixa.scrollTop = Math.max(0, alvo);
  }, [posicao]);

  useEffect(() => {
    if (resultado) botaoProximoRef.current?.focus();
  }, [resultado]);

  const esperadoAgora = caracteres[posicao];
  const progresso = Math.round((posicao / caracteres.length) * 100);

  if (resultado) {
    const minutos = Math.floor(resultado.tempoMs / 60000);
    const segundos = Math.round((resultado.tempoMs % 60000) / 1000);
    const tempoTxt = minutos > 0 ? `${minutos} min ${segundos} s` : `${segundos} s`;
    const mensagem =
      resultado.precisao >= 95
        ? 'Que capricho! Quase sem erros.'
        : resultado.precisao >= 80
          ? 'Muito bem! Com a prática, os erros diminuem.'
          : 'Você terminou! Tente de novo, sem pressa.';
    return (
      <div className={styles.resultado} role="status">
        <h2 className={styles.resultadoTitulo}>Texto concluído!</h2>
        {titulo && <p className={styles.resultadoTexto}>{titulo}</p>}
        <dl className={styles.numeros}>
          <div>
            <dt>Palavras por minuto</dt>
            <dd>{resultado.ppm}</dd>
          </div>
          <div>
            <dt>Precisão</dt>
            <dd>{resultado.precisao}%</dd>
          </div>
          <div>
            <dt>Tempo</dt>
            <dd>{tempoTxt}</dd>
          </div>
          <div>
            <dt>Erros</dt>
            <dd>{resultado.erros}</dd>
          </div>
        </dl>
        <p className={styles.resultadoTexto}>{mensagem}</p>
        <div className={styles.acoes}>
          {onProximo && (
            <button type="button" ref={botaoProximoRef} className={styles.botaoPrimario} onClick={onProximo}>
              Próximo texto
            </button>
          )}
          {onRepetir && (
            <button type="button" className={styles.botao} onClick={onRepetir}>
              Digitar de novo
            </button>
          )}
          {onVoltar && (
            <button type="button" className={styles.botao} onClick={onVoltar}>
              Escolher outro texto
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper} onClick={() => campoRef.current?.focus()}>
      <div className={styles.topo} data-tour="lab-enunciado">
        {titulo && <span className={styles.titulo}>{titulo}</span>}
        <div className={styles.barra} role="progressbar" aria-label="Progresso do texto" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso}>
          <div className={styles.barraPreenchida} style={{ width: `${progresso}%` }} />
        </div>
        <span className={styles.erros}>Erros: {erros}</span>
        {onVoltar && (
          <button type="button" className={styles.voltar} onClick={onVoltar}>
            Trocar texto
          </button>
        )}
      </div>

      <div ref={caixaRef} className={`${styles.passagem} ${piscar ? styles.passagemErro : ''}`}>
        {caracteres.map((c, i) => {
          const ehAtual = i === posicao;
          const classe =
            i < posicao ? styles.digitado : ehAtual ? styles.atual : styles.pendente;
          const quebra = c === '\n';
          return (
            <span key={i}>
              <span ref={ehAtual ? atualRef : null} className={`${classe} ${quebra ? styles.quebra : ''}`}>
                {quebra ? '↵' : c}
              </span>
              {quebra ? '\n' : null}
            </span>
          );
        })}
      </div>

      <p className={styles.dica}>
        <span className={styles.dicaLabel}>Agora:</span> {dicaParaCaractere(esperadoAgora)}
      </p>

      <textarea
        ref={campoRef}
        className={styles.campoOculto}
        aria-label="Área de digitação: digite o texto mostrado na tela"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        onInput={aoDigitar}
        onCompositionEnd={aoFinalizarComposicao}
      />
      <p className={styles.ajuda}>Se a digitação parar de responder, clique no texto.</p>
    </div>
  );
}
