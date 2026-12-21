// LicaoHabilidade.jsx
// Experiência unificada para módulos baseados em habilidades (hoje: Mouse via
// feature flag VITE_NOVO_MOUSE_ENABLED=true; pronta para Teclado e Hardware).
//
// UX pensada para adultos/idosos:
// - Fluxo previsível: Entender (1 parágrafo por tela) -> Ver -> Conferir / Praticar.
// - Usa as falas contextualizadas da Ceci (abertura, durante, acerto, travou).
// - NÃO exibe códigos técnicos (D01.1, Parte 3, Área D07) — as divisões existem
//   só por baixo dos panos para o algoritmo indicar o melhor próximo passo.

import { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { isAdmin } from '../utils/roles';
import { isModuloHabilidadesAtivo } from '../config/features';
import { getCatalogoModulo, getLicaoPorId, getProximaLicaoLinear } from '../data/habilidadesCatalogo';
import {
  getProximaLicaoHabilidade,
  registrarAutorrelato,
  responderHabilidade,
} from '../services/habilidadeService';
import { reformularExplicacao } from '../services/aiService';
import { sanitizarHtmlIA } from '../utils/sanitize';
import { RetroWindow } from '../components/Window/RetroWindow';
import { Mascote } from '../components/Mascote/Mascote';
import { ButtonPrimary } from '../components/Buttons/ButtonPrimary';
import { ButtonOutline } from '../components/Buttons/ButtonOutline';
import { GameMoment } from '../components/Game/GameMoment';
import { ChecklistConfirmacaoGame } from '../components/Game/games/ChecklistConfirmacaoGame';
import { QuizGame } from '../components/Game/games/QuizGame';
import { JOGOS_HABILIDADES, getAtividadeLicao } from '../data/jogosHabilidades';
import styles from './LicaoHabilidade.module.css';

const mosquinha = '/imagens/mosquinha.png';

function montarEtapas(licao) {
  if (!licao) return [];
  const etapas = [];

  (licao.teoria || []).forEach((paragrafo, idx) => {
    etapas.push({
      tipo: 'teoria',
      titulo: licao.titulo,
      texto: paragrafo,
      exemplo: idx === licao.teoria.length - 1 ? licao.exemplo_dia_a_dia : null,
      falaCeci: idx === 0 ? licao.falas_ceci?.abertura : licao.falas_ceci?.durante,
    });
  });

  const atividade = getAtividadeLicao(licao.id);

  if (atividade?.demonstracao) {
    etapas.push({
      tipo: 'demonstracao',
      titulo: atividade.demonstracao.titulo,
      instrucoes: atividade.demonstracao.instructions,
      jogo: atividade.demonstracao.jogo,
      jogoProps: atividade.demonstracao.jogoProps,
      falaCeci: licao.falas_ceci?.durante,
    });
  }

  // TODO (jogos): para lições ainda sem entrada em `src/data/jogosHabilidades.js`,
  // mantemos o fallback com `QuizGame` (quando há `confirmacao_alternativas`)
  // ou `ChecklistConfirmacaoGame`.
  if (atividade?.pratica) {
    etapas.push({
      tipo: 'pratica',
      titulo: atividade.pratica.titulo,
      instrucoes: atividade.pratica.instructions,
      jogo: atividade.pratica.jogo,
      jogoProps: atividade.pratica.jogoProps,
      falaCeci: licao.falas_ceci?.durante,
    });
  } else {
    etapas.push({
      tipo: 'pratica',
      titulo: licao.modoAvaliacao === 'pessoa' ? 'Vamos conferir juntos' : 'Hora de experimentar',
      instrucoes:
        licao.modoAvaliacao === 'pessoa'
          ? 'Confira com calma no seu computador e marque como foi:'
          : 'Responda com calma no seu ritmo:',
      falaCeci: licao.falas_ceci?.durante,
    });
  }

  return etapas;
}

export default function LicaoHabilidade() {
  const { modulo = 'mouse', licaoId } = useParams();
  const navigate = useNavigate();
  const { user, initializing } = useContext(UserContext);
  const admin = isAdmin(user);

  const ativo = isModuloHabilidadesAtivo(modulo);
  const catalogo = getCatalogoModulo(modulo);

  const [licaoCarregada, setLicaoCarregada] = useState(null);
  const [carregandoProxima, setCarregandoProxima] = useState(!licaoId);
  const [etapaIdx, setEtapaIdx] = useState(0);
  const [etapasConcluidas, setEtapasConcluidas] = useState(() => new Set());
  const [falaPraticaCeci, setFalaPraticaCeci] = useState(null);
  const [feedbackDiagnostico, setFeedbackDiagnostico] = useState(null);
  const [erroEnvio, setErroEnvio] = useState(null);
  const [explicacoesIA, setExplicacoesIA] = useState({});
  const [mostrarExplicacaoIA, setMostrarExplicacaoIA] = useState({});
  const [carregandoIA, setCarregandoIA] = useState(false);
  const [erroIA, setErroIA] = useState(null);

  useEffect(() => {
    if (!initializing && !user) navigate('/login', { replace: true });
  }, [initializing, user, navigate]);

  // Se veio sem licaoId (/trilha/mouse), pergunta ao algoritmo qual é o melhor próximo passo
  useEffect(() => {
    if (!ativo || !catalogo || !user?.id) return;

    if (licaoId) {
      setLicaoCarregada(getLicaoPorId(modulo, licaoId));
      setCarregandoProxima(false);
      return;
    }

    let vivo = true;
    setCarregandoProxima(true);
    getProximaLicaoHabilidade(modulo)
      .then((res) => {
        if (!vivo) return;
        const encontrada = res?.licao?.id ? getLicaoPorId(modulo, res.licao.id) : null;
        setLicaoCarregada(encontrada || catalogo.licoes[0] || null);
      })
      .catch(() => {
        if (!vivo) return;
        setLicaoCarregada(catalogo.licoes[0] || null);
      })
      .finally(() => {
        if (vivo) setCarregandoProxima(false);
      });

    return () => { vivo = false; };
  }, [ativo, catalogo, modulo, licaoId, user?.id]);

  useEffect(() => {
    setEtapaIdx(0);
    setEtapasConcluidas(new Set());
    setFalaPraticaCeci(null);
    setFeedbackDiagnostico(null);
    setErroEnvio(null);
    setExplicacoesIA({});
    setMostrarExplicacaoIA({});
    setCarregandoIA(false);
    setErroIA(null);
  }, [licaoCarregada?.id]);

  useEffect(() => {
    setFalaPraticaCeci(null);
    setFeedbackDiagnostico(null);
  }, [etapaIdx]);

  const etapas = useMemo(() => montarEtapas(licaoCarregada), [licaoCarregada]);
  const etapa = etapas[etapaIdx];
  const isFirst = etapaIdx === 0;
  const isLast = etapaIdx === etapas.length - 1;

  if (initializing || !user || carregandoProxima) {
    return (
      <div className={styles.centered}>
        Carregando...
      </div>
    );
  }

  if (!ativo || !catalogo) {
    return (
      <div className={styles.centered}>
        <h2>Experiência ainda não ativada</h2>
        <p>Use a trilha atual em Módulos enquanto preparamos esta novidade.</p>
        <ButtonOutline onClick={() => navigate('/modulos')}>Voltar aos módulos</ButtonOutline>
      </div>
    );
  }

  if (!licaoCarregada) {
    return (
      <div className={styles.centered}>
        <h2>Atividade não encontrada</h2>
        <ButtonOutline onClick={() => navigate('/modulos')}>Voltar aos módulos</ButtonOutline>
      </div>
    );
  }

  // TODO (ajuda ao aluno): `licaoCarregada.travas[].dica` contém orientações para
  // desenvolvedores/instrutores (ex.: "Não corrija de forma seca..."), não dicas
  // para o aluno. Passar `null` até existir um campo de dicas voltado ao aluno.
  const ajudaAluno = null;

  const handleConcluirAutorrelato = async ({ resposta, contexto }) => {
    setErroEnvio(null);
    if (!admin) {
      try {
        await registrarAutorrelato({
          modulo,
          licaoId: licaoCarregada.id,
          habilidadeCodigo: licaoCarregada.habilidades?.[0]?.codigo || null,
          resposta,
          contexto,
        });
      } catch (err) {
        console.warn('Não foi possível salvar a confirmação agora:', err);
        setErroEnvio('Não conseguimos salvar sua resposta agora, mas você pode continuar normalmente.');
      }
    }
    setEtapasConcluidas((prev) => new Set(prev).add(etapaIdx));
  };

  const handleTentativa = async ({ meta, sinais }) => {
    if (etapa?.tipo === 'demonstracao') {
      setFalaPraticaCeci('Quase! Observe a instrução acima e tente novamente.');
      return;
    }

    setFalaPraticaCeci(
      etapa?.jogo
        ? (licaoCarregada.falas_ceci?.travou || 'Quase! Tente novamente com calma.')
        : 'Quase! Leia com calma e tente outra opção.'
    );
    if (admin || (!etapa?.jogo && licaoCarregada.modoAvaliacao === 'pessoa')) return;
    try {
      const res = await responderHabilidade({
        modulo,
        licaoId: licaoCarregada.id,
        correto: false,
        sinais,
        tipoErro: meta?.motivo || null,
        sinaisMotores: meta,
      });
      if (res?.diagnostico?.mensagemAmigavel) {
        setFeedbackDiagnostico(res.diagnostico.mensagemAmigavel);
      }
    } catch {
      // Silencioso: nunca trava a experiência da pessoa
    }
  };

  const handleConcluirPratica = async (resultado) => {
    setEtapasConcluidas((prev) => new Set(prev).add(etapaIdx));

    if (etapa?.tipo === 'demonstracao') {
      setFalaPraticaCeci(
        resultado?.skipped
          ? 'Sem problemas! Vamos seguir no seu ritmo.'
          : 'Muito bem! Demonstração concluída. Vamos seguir para o próximo passo.'
      );
      return;
    }

    if (resultado?.skipped) {
      setFalaPraticaCeci('Sem problemas! Você pode voltar aqui para praticar quando quiser.');
    } else if (resultado?.meta?.autorrelato) {
      setFalaPraticaCeci('Obrigado por responder! Vamos seguir no seu ritmo.');
    } else {
      setFalaPraticaCeci(
        etapa?.jogo
          ? (licaoCarregada.falas_ceci?.acerto || 'Isso mesmo! Você acertou. Podemos seguir para o próximo passo.')
          : 'Isso mesmo! Você acertou. Podemos seguir para o próximo passo.'
      );
    }
    if (admin || (!etapa?.jogo && licaoCarregada.modoAvaliacao === 'pessoa') || resultado?.meta?.autorrelato) return;
    try {
      await responderHabilidade({
        modulo,
        licaoId: licaoCarregada.id,
        correto: !resultado?.skipped,
        sinais: resultado?.sinais,
        tentativas: (resultado?.attempts || 0) + 1,
      });
    } catch {
      // Silencioso: nunca trava a experiência da pessoa
    }
  };

  const handlePedirExplicacaoIA = async (forcarNovo = false) => {
    if (!etapa || etapa.tipo !== 'teoria') return;
    if (!forcarNovo && explicacoesIA[etapaIdx]) {
      setMostrarExplicacaoIA((prev) => ({ ...prev, [etapaIdx]: true }));
      return;
    }

    setCarregandoIA(true);
    setErroIA(null);

    try {
      const res = await reformularExplicacao({
        modulo,
        licaoId: licaoCarregada.id,
        etapaIndice: etapaIdx,
        nivel: licaoCarregada.habilidades?.[0]?.nivel || 'Iniciante',
        motivo: 'duvida',
      });

      if (res?.explicacao) {
        const explicacaoSegura = sanitizarHtmlIA(res.explicacao);
        setExplicacoesIA((prev) => ({ ...prev, [etapaIdx]: explicacaoSegura }));
        setMostrarExplicacaoIA((prev) => ({ ...prev, [etapaIdx]: true }));
      } else {
        throw new Error('Nenhuma explicação gerada');
      }
    } catch (err) {
      console.error('Erro ao solicitar reformulação com IA:', err);
      setErroIA('Não foi possível gerar uma nova explicação no momento. Tente novamente mais tarde.');
    } finally {
      setCarregandoIA(false);
    }
  };

  const handleVerOriginal = () => {
    setMostrarExplicacaoIA((prev) => ({ ...prev, [etapaIdx]: false }));
  };

  const irParaProxima = async () => {
    // TODO (adaptativo): enquanto os jogos reais não enviam domínio BKT via
    // `responderHabilidade`, o recomendador pode continuar indicando a mesma
    // lição anterior. Garantimos que "Próximo passo" só aceite recomendação
    // estritamente à frente na trilha; caso contrário, segue linearmente.
    if (!admin) {
      try {
        const res = await getProximaLicaoHabilidade(modulo);
        const recomendada = res?.licao?.id ? getLicaoPorId(modulo, res.licao.id) : null;
        if (recomendada && recomendada.ordem > licaoCarregada.ordem) {
          navigate(`/trilha/${modulo}/${recomendada.id}`);
          return;
        }
      } catch {
        // Fallback linear suave se o servidor estiver indisponível
      }
    }

    const prox = getProximaLicaoLinear(modulo, licaoCarregada.id);
    if (prox) {
      navigate(`/trilha/${modulo}/${prox.id}`);
    } else {
      navigate('/modulos');
    }
  };

  const alternativasPergunta = licaoCarregada.adaptativo?.confirmacao_alternativas;
  const opcoesAutorrelato = licaoCarregada.adaptativo?.confirmacao_opcoes;
  const temQuizEstruturado =
    Boolean(licaoCarregada.adaptativo?.confirmacao_pergunta) &&
    Array.isArray(alternativasPergunta) &&
    alternativasPergunta.length > 0;
  const JogoReal = etapa?.jogo ? JOGOS_HABILIDADES[etapa.jogo] : null;
  const ehEtapaJogo = etapa?.tipo === 'demonstracao' || etapa?.tipo === 'pratica';
  const etapaConcluida = etapasConcluidas.has(etapaIdx);
  const progressoPct = etapas.length > 0 ? Math.round(((etapaIdx + 1) / etapas.length) * 100) : 0;
  const proximaBloqueada = ehEtapaJogo && !etapaConcluida;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={() => navigate('/modulos')}>
          Módulos
        </button>

        <div className={styles.breadcrumb}>
          <span className={styles.breadcrumbModulo}>
            {catalogo.emoji} {catalogo.titulo}
          </span>
          <span className={styles.breadcrumbSep}>›</span>
          <h1 className={styles.breadcrumbMini}>{licaoCarregada.titulo}</h1>
        </div>

        <div className={styles.etapaInfo}>
          Etapa {etapaIdx + 1} / {etapas.length}
        </div>

        {admin && (
          <div className={styles.nivelInfo} title="Conta ADM - sem gravar progresso">
            Modo ADM
          </div>
        )}
      </header>

      <div className={styles.progressBar} role="progressbar" aria-valuenow={progressoPct} aria-valuemin={0} aria-valuemax={100}>
        <div className={styles.progressFill} style={{ width: `${progressoPct}%` }} />
      </div>

      <main id="conteudo" tabIndex={-1} className={styles.main}>
        <div className={styles.contentCol}>
          {ehEtapaJogo ? (
            <GameMoment
              key={`${licaoCarregada.id}-${etapa.tipo}-${etapaIdx}`}
              title={etapa.titulo}
              instructions={JogoReal ? etapa.instrucoes : temQuizEstruturado ? 'Escolha a resposta certa:' : etapa.instrucoes}
              showCeciFeedback={false}
              onAttempt={handleTentativa}
              onComplete={handleConcluirPratica}
              messages={{
                waiting: null,
                success: licaoCarregada.falas_ceci?.acerto || 'Muito bem! Você avançou mais um passo.',
                encourage: [licaoCarregada.falas_ceci?.travou || 'Tudo bem! Vamos tentar com calma.'],
              }}
            >
              {({ reportResult }) =>
                JogoReal ? (
                  <JogoReal reportResult={reportResult} {...(etapa.jogoProps || {})} />
                ) : temQuizEstruturado ? (
                  <QuizGame
                    reportResult={reportResult}
                    pergunta={licaoCarregada.adaptativo.confirmacao_pergunta}
                    alternativas={alternativasPergunta}
                  />
                ) : (
                  // TODO (jogos e perguntas):
                  // - Para lições com pergunta objetiva, preencher `adaptativo.confirmacao_alternativas`
                  //   no JSON (`[{ id, texto, correta }]`) para ativar o `QuizGame` automaticamente.
                  // - Para jogos interativos (`licaoCarregada.componenteSugerido`), substituir este
                  //   fallback quando o componente do jogo estiver pronto.
                  <ChecklistConfirmacaoGame
                    pergunta={licaoCarregada.adaptativo?.confirmacao_pergunta || null}
                    opcoesPergunta={
                      licaoCarregada.adaptativo?.confirmacao_pergunta
                        ? (Array.isArray(opcoesAutorrelato) && opcoesAutorrelato.length > 0
                            ? opcoesAutorrelato
                            : [
                                { valor: 'sim', label: 'Sim, consegui' },
                                { valor: 'mais_ou_menos', label: 'Ainda estou pegando o jeito' },
                                { valor: 'nao', label: 'Não consegui ainda' },
                              ])
                        : null
                    }
                    ajudaExtra={ajudaAluno}
                    onConcluir={handleConcluirAutorrelato}
                    reportResult={reportResult}
                  />
                )
              }
            </GameMoment>
          ) : (
            <RetroWindow
              title={etapa?.titulo || licaoCarregada.titulo}
              accent="branco"
              className={styles.contentFrame}
              bodyClassName={styles.card}
            >
              {mostrarExplicacaoIA[etapaIdx] ? (
                <div className={styles.aiCard}>
                  <div className={styles.aiCardHeader}>
                    <img
                      src={mosquinha}
                      alt=""
                      aria-hidden="true"
                      className={styles.aiCardArt}
                    />
                    <span className={styles.aiBadge}>Dica do Mosquinha</span>
                  </div>
                  <div
                    className={styles.aiConteudo}
                    dangerouslySetInnerHTML={{ __html: sanitizarHtmlIA(explicacoesIA[etapaIdx]) }}
                  />
                  <div className={styles.aiActions}>
                    <button
                      type="button"
                      className={styles.aiBtnSecondary}
                      onClick={handleVerOriginal}
                    >
                      Voltar ao texto original
                    </button>
                    <button
                      type="button"
                      className={styles.aiBtnOutra}
                      onClick={() => handlePedirExplicacaoIA(true)}
                      disabled={carregandoIA}
                    >
                      {carregandoIA ? 'Pensando em outro exemplo...' : 'Tentar outra analogia'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className={styles.paragrafo}>{etapa?.texto}</p>

                  {etapa?.exemplo && (
                    <div className={styles.exemploBox}>
                      <strong>No dia a dia</strong>
                      <p>{etapa.exemplo}</p>
                    </div>
                  )}

                  <div className={styles.aiTriggerContainer}>
                    {carregandoIA && (
                      <div className={styles.aiLoadingBox}>
                        <span className={styles.aiLoadingSpinner} aria-hidden="true" />
                        <span>A Ceci está preparando uma explicação com exemplos do seu dia a dia...</span>
                      </div>
                    )}

                    {erroIA && (
                      <p className={styles.aiErroText} role="alert">
                        {erroIA}
                      </p>
                    )}

                    <button
                      type="button"
                      className={styles.aiTriggerBtn}
                      onClick={() => handlePedirExplicacaoIA(false)}
                    >
                      <div className={styles.aiTriggerText}>
                        <strong>Ceci, me explica de outro jeito?</strong>
                        <small>Clique para ver uma analogia simples e prática do dia a dia</small>
                      </div>
                    </button>

                    {explicacoesIA[etapaIdx] && (
                      <button
                        type="button"
                        className={styles.aiLinkVerNovamente}
                        onClick={() => setMostrarExplicacaoIA((prev) => ({ ...prev, [etapaIdx]: true }))}
                      >
                        Ver a explicação que a Ceci preparou antes
                      </button>
                    )}
                  </div>
                </>
              )}
            </RetroWindow>
          )}

          {feedbackDiagnostico && (
            <p className={styles.diagnosticoBox} role="status">
              {feedbackDiagnostico}
            </p>
          )}
          {erroEnvio && (
            <p className={styles.avisoErro} role="status">
              {erroEnvio}
            </p>
          )}
        </div>

        <aside className={styles.ceciCol}>
          <div className={styles.ceciCard}>
            <div className={styles.mascoteSlot} aria-hidden="true">
              <Mascote variante={etapaConcluida ? 'acerto' : 'duvida'} alt="Mascote Ceci" />
            </div>
            <p className={styles.ceciFala}>
              {ehEtapaJogo
                ? (falaPraticaCeci ||
                    (JogoReal
                      ? (etapa?.falaCeci || 'Vamos experimentar no seu ritmo, sem pressa!')
                      : temQuizEstruturado
                      ? 'Leia com calma e escolha a resposta que faz mais sentido. Sem pressa!'
                      : 'Responda de acordo com o seu dia a dia. Não existe resposta errada!'))
                : (etapa?.falaCeci || 'Vamos no seu ritmo, sem pressa.')}
            </p>
          </div>

          <div className={styles.dots}>
            {etapas.map((_, i) => {
              const concluida = i < etapaIdx || etapasConcluidas.has(i);
              return (
                <button
                  key={i}
                  type="button"
                  className={`${styles.dot} ${i === etapaIdx ? styles.dotActive : ''} ${concluida ? styles.dotDone : ''}`}
                  onClick={() => setEtapaIdx(i)}
                  aria-label={`Ir para etapa ${i + 1}`}
                />
              );
            })}
          </div>
        </aside>
      </main>

      <footer className={styles.footer}>
        <ButtonOutline onClick={() => setEtapaIdx((i) => Math.max(0, i - 1))} disabled={isFirst}>
          Anterior
        </ButtonOutline>

        {isLast ? (
          <ButtonPrimary onClick={irParaProxima} disabled={proximaBloqueada}>
            Próximo passo
          </ButtonPrimary>
        ) : (
          <ButtonPrimary onClick={() => setEtapaIdx((i) => Math.min(etapas.length - 1, i + 1))}>
            Próxima
          </ButtonPrimary>
        )}
      </footer>
    </div>
  );
}
