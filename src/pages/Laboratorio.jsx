// Laboratorio.jsx
// Área de prática livre e infinita - NÃO faz parte da trilha de módulos.
//
// PARA QUE SERVE
// Concluir um módulo não significa que a coordenação motora (mouse/
// teclado) já está automática. O Laboratório existe pra treino livre,
// sem fim, sem "aprovação" - a pessoa entra quando quiser e pratica o
// quanto quiser. Por isso NÃO usa GameMoment (que é feito pra terminar
// num acerto/pulo) nem grava em ProgressContext/progresso oficial - só
// mede um placar local, pra dar sensação de evolução entre visitas.
//
// COMO FUNCIONA
// Reaproveita 100% dos componentes de jogo que já existem (AlvoMovelGame,
// PressionarTeclaGame, CapturaPuffGame) mais os dois novos feitos pra cá
// (TreinoDedosGame, DesenhoLivreGame) - nenhum deles sabe nada sobre
// módulo/lição, só recebem reportResult(sucesso, meta). O truque pra virar
// "infinito" é remontar o jogo com uma `key` nova a cada rodada (força o
// React a resetar o estado interno dele sozinho, sem tocar no código do
// jogo) - é justamente esse reset "de graça" que faz o CapturaPuffGame
// voltar a mostrar a Ceci capturada na rodada seguinte, sem precisar de
// nenhuma lógica de reset própria dele.
//
// FEEDBACK DE ACERTO
// Igual ao do GameMoment (moldura verde + Ceci comemorando + "Isso aí!"),
// só que sem o GameMoment: ao acertar, o card fica verde, a Ceci do
// recadinho troca de "dúvida" pra "acerto" e o jogo SEGURA a rodada
// seguinte por um tempo (PAUSA_APOS_ACERTO_MS) pra dar tempo de ver isso
// - e, no "Arrastar e soltar", de ver a Ceci sentada no pufe. Durante a
// pausa novos acertos são ignorados (não contam no placar duas vezes).
//
// PLACAR
// Guardado em localStorage (não em Supabase) de propósito - é só um
// número motivacional de treino livre, não faz sentido gastar uma
// tabela/rota nova pra isso agora. Cada modo tem sua própria métrica de
// "recorde" (ver valorParaRecorde) porque nem todo jogo aqui é do tipo
// "acertos em sequência" - Treino de dedos usa palavras/minuto, Desenho
// usa % de perfeição.
//
// POR QUE DOIS COMPONENTES (Laboratorio + LaboratorioConteudo)
// user.id só fica disponível depois que o UserContext termina de
// restaurar a sessão (assíncrono - mesmo `initializing` que o
// Dashboard.jsx já trata). Se o estado do recorde nascesse direto
// aqui, o primeiro render aconteceria com userId ainda undefined, e a
// leitura inicial do localStorage pegaria a chave de "convidado" em
// vez da chave de verdade - o recorde "sumia" até a próxima troca de
// aba (foi exatamente o bug reportado). Em vez de tentar corrigir isso
// com um useEffect + setState (o eslint do projeto rejeita esse
// padrão - cascata de renders), o jeito idiomático é só montar
// LaboratorioConteudo DEPOIS que a sessão carregou, igual o Dashboard
// já faz com o `if (initializing) return ...`. Assim, quando os hooks
// de LaboratorioConteudo rodam pela primeira vez, userId já é o valor
// final - nunca precisa ser corrigido depois.

import { useContext, useState, useCallback, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { AppLayout, PageHeader } from '../components/Layout/AppLayout';
import { Mascote } from '../components/Mascote/Mascote';
import { ButtonPrimary } from '../components/Buttons/ButtonPrimary';
import { ButtonOutline } from '../components/Buttons/ButtonOutline';
import appStyles from '../components/Layout/AppLayout.module.css';
import { AlvoMovelGame } from '../components/Game/games/AlvoMovelGame';
import { PressionarTeclaGame } from '../components/Game/games/PressionarTeclaGame';
import { CapturaPuffGame } from '../components/Game/games/CapturaPuffGame';
import { DigitacaoTextoGame } from '../components/Game/games/DigitacaoTextoGame';
import { MenuTextosDigitacao } from '../components/Laboratorio/MenuTextosDigitacao';
import { DesenhoLivreGame } from '../components/Game/games/DesenhoLivreGame';
import { TeclaCaractereGame } from '../components/Game/games/TeclaCaractereGame';
import { NIVEIS_TECLA_CERTA, getNivelTeclaCerta, sortearAlvoCaractere } from '../data/teclaCertaNiveis';
import { lerPontosLaboratorio, somarPontosLaboratorio } from '../services/pontosLaboratorioService';
import { TEXTOS_TREINO, getTextoPorId, getProximoTexto } from '../data/textosTreino';
import {
    lerMelhoresDigitacao,
    salvarResultadoDigitacao,
    lerPreferenciasDigitacao,
    salvarPreferenciasDigitacao,
} from '../services/digitacaoService';
import { sortearFigura } from '../utils/figurasCanvas';
import { useSomClique } from '../hooks/useSomClique';
import { useSomTecla } from '../hooks/useSomTecla';
import { obterStatusModosLaboratorio, MODOS_LABORATORIO } from '../services/laboratorioService';
import { getPerfisAluno } from '../services/algorithmService';
import styles from './Laboratorio.module.css';

const TECLAS_TREINO = [
    'espaco', 'enter', 'backspace', 'delete', 'esc', 'tab',
    'seta-cima', 'seta-baixo', 'seta-esquerda', 'seta-direita',
];

// Só esquerdo/direito, nunca duplo clique - o Laboratório é treino
// livre, não devia introduzir uma mecânica mais difícil (duplo clique)
// sem essa pessoa ter escolhido treinar isso especificamente.
const TIPOS_CLIQUE = ['esquerdo', 'direito'];

const MODOS = {
    mouse: {
        label: 'Mira com o mouse',
        instrucaoPara: (tipoClique) => tipoClique === 'direito'
            ? 'Clique com o botão DIREITO no alvo assim que conseguir alcançar ele.'
            : 'Clique com o botão ESQUERDO no alvo assim que conseguir alcançar ele.',
        descricao: 'Um alvo aparece e se move pela tela. Leve o ponteiro até ele e clique com o botão pedido. Cada acerto vale 10 pontos.',
        metricaSessao: 'Nesta sessão',
        metricaRecorde: 'Seu recorde',
    },
    arrastar: {
        label: 'Arrastar e soltar',
        instrucaoPara: () => 'Clique, segure e arraste a Ceci até o pufe.',
        descricao: 'Aponte para a Ceci, segure o botão esquerdo apertado, arraste até o pufe e solte. Cada acerto vale 10 pontos.',
        metricaSessao: 'Nesta sessão',
        metricaRecorde: 'Seu recorde',
    },
    teclado: {
        label: 'Tecla certa',
        instrucaoPara: () => 'Aperte a tecla mostrada no teclado abaixo.',
        descricao: '',
        metricaSessao: 'Nesta sessão',
        metricaRecorde: 'Seu recorde',
    },
    dedos: {
        label: 'Treino de digitação',
        instrucaoPara: () => 'Escolha um texto e copie-o no teclado, do jeito que está escrito.',
        descricao: 'Receitas, e-mails, cartas e avisos de segurança. Digite letra por letra, com maiúsculas, acentos e Enter para pular de linha. Cada texto vale 30 pontos (+10 se acertar quase tudo).',
        metricaSessao: 'Textos concluídos',
        metricaRecorde: 'Melhor palavras/min',
    },
    desenho: {
        label: 'Desenho livre',
        instrucaoPara: () => 'Pinte dentro da figura. Use a borracha para corrigir.',
        descricao: 'Segure o botão do mouse e pinte só dentro do contorno. Saiu da linha? Use a borracha. A nota é a porcentagem de perfeição. Cada desenho vale 30 pontos.',
        metricaSessao: 'Desenhos concluídos',
        metricaRecorde: 'Melhor perfeição',
    },
};

function chaveRecorde(userId, modo) {
    return `ceci:laboratorio:${userId || 'convidado'}:${modo}`;
}

function lerRecorde(userId, modo) {
    const bruto = localStorage.getItem(chaveRecorde(userId, modo));
    return bruto ? parseInt(bruto, 10) || 0 : 0;
}

function salvarRecorde(userId, modo, valor) {
    localStorage.setItem(chaveRecorde(userId, modo), String(valor));
}

// Primeiro alvo de um nível de caractere (antes de qualquer acerto)
const alvosIniciais = {};
function sortearAlvoInicial(nivel) {
    if (!alvosIniciais[nivel.id]) alvosIniciais[nivel.id] = sortearAlvoCaractere(nivel, null);
    return alvosIniciais[nivel.id];
}

function sortearDaLista(lista, anterior) {
    const opcoes = lista.filter((item) => item !== anterior);
    return opcoes[Math.floor(Math.random() * opcoes.length)];
}

// Quanto tempo o acerto fica na tela antes da próxima rodada começar
// (a troca de `gameKey` remonta o jogo na mesma hora, então sem essa
// pausa o feedback nunca chegaria a ser visto).
// - Padrão: mesma pausa do GameMoment (PAUSA_TRANSICAO_MS).
// - "Arrastar e soltar": mais longa, porque termina com a Ceci sentada
//   no pufe (CapturaPuffGame troca pra essa arte sozinho ao soltar) e a
//   ideia é a pessoa curtir essa ilustração por alguns segundos.
const PAUSA_APOS_ACERTO_PADRAO_MS = 900;
const PAUSA_APOS_ACERTO_MS = {
    arrastar: 3000,
};

// Falas do recadinho da Cecília - mesmas do GameMoment.
const FALA_ESPERANDO = 'Sem pressa. Quando estiver pronto(a), é só tentar!';
const FALA_ACERTO = 'Isso aí! Você conseguiu!';

// Pontos (somados ao "pontos" do Perfil) por rodada concluída.
function pontosDaRodada(modo, nivelTeclado) {
    if (modo === 'teclado') return getNivelTeclaCerta(nivelTeclado).pontos;
    if (modo === 'dedos' || modo === 'desenho') return 30;
    return 10;
}

// Pra cada modo, decide qual valor vira "recorde" a partir do
// resultado da rodada - nem sempre é a contagem de acertos (ver
// comentário no topo do arquivo).
function valorParaRecorde(modo, novaContagem, meta) {
    if (modo === 'dedos') return meta?.ppm ?? 0;
    if (modo === 'desenho') return meta?.perfeicao ?? 0;
    return novaContagem;
}

export default function Laboratorio() {
    // initializing: ver comentário grande no topo do arquivo - é o que
    // garante que LaboratorioConteudo só nasce com o userId definitivo.
    const { user, initializing } = useContext(UserContext);

    if (initializing) {
        return (
            <AppLayout hideFooter>
                <PageHeader>
                    <div>
                        <h1 className={styles.title}>Laboratório</h1>
                        <p className={styles.subtitle}>Treino livre de mouse e teclado - sem pressa, sem fim.</p>
                    </div>
                </PageHeader>
                <div className={appStyles.pageContent}>Carregando...</div>
            </AppLayout>
        );
    }

    return <LaboratorioConteudo userId={user?.id} user={user} />;
}

function LaboratorioConteudo({ userId, user }) {
    // Som de clique (esquerdo + direito) e bloqueio do menu de opções do
    // navegador - ver useSomClique.js e o mesmo uso em GameMoment.jsx
    // (lições). Espalhado na arena inteira (não só no gameHost) porque
    // a instrução também mora dentro desse quadrado e é fácil o clique
    // direito cair fora do alvo em movimento enquanto a pessoa mira.
    const somHandlers = useSomClique();

    // Som de tecla (espaço/especial/normal) - ver useSomTecla.js e o
    // mesmo uso em GameMoment.jsx. Fica ligado o tempo todo que o
    // Laboratório estiver montado (não só no modo 'teclado'), mas como
    // só dispara em keydown, na prática só toca quando a pessoa está
    // de fato no modo de treino de teclado.
    useSomTecla();

    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const modoParam = searchParams.get('modo');

    const [statusModos, setStatusModos] = useState(() =>
        obterStatusModosLaboratorio({ userId, user })
    );

    // Carrega domínio adaptativo e atualiza o mapa de status dos treinos
    useEffect(() => {
        let ativo = true;
        async function carregarStatus() {
            try {
                let dominiosPorUnidade = {};
                let origemPorUnidade = {};
                let miniModulosComAtividade = [];

                if (userId) {
                    try {
                        const perfis = await getPerfisAluno(userId);
                        if (perfis) {
                            dominiosPorUnidade = perfis.dominiosPorUnidade || {};
                            origemPorUnidade = perfis.origemPorUnidade || {};
                            miniModulosComAtividade = perfis.miniModulosComAtividade || [];
                        }
                    } catch (err) {
                        console.warn('Erro ao carregar perfis para o laboratório:', err);
                    }
                }

                if (ativo) {
                    const novosStatus = obterStatusModosLaboratorio({
                        userId,
                        user,
                        dominiosPorUnidade,
                        origemPorUnidade,
                        miniModulosComAtividade,
                    });
                    setStatusModos(novosStatus);
                }
            } catch (err) {
                console.warn('Erro ao avaliar status dos modos de laboratório:', err);
            }
        }

        carregarStatus();
        return () => { ativo = false; };
    }, [userId, user]);

    const [modoInterno, setModoInterno] = useState(() => {
        if (modoParam && MODOS[modoParam]) return modoParam;
        return 'mouse';
    });
    const modo = modoParam && MODOS[modoParam] ? modoParam : modoInterno;

    const [rodada, setRodada] = useState(0);
    const [acertosSessao, setAcertosSessao] = useState(0);
    const [nivelTeclado, setNivelTeclado] = useState('especiais');
    const nivelInfo = getNivelTeclaCerta(nivelTeclado);
    const [alvoCaractere, setAlvoCaractere] = useState(null);
    const [pontosLab, setPontosLab] = useState(() => lerPontosLaboratorio(userId));
    const [teclaAtual, setTeclaAtual] = useState(() => sortearDaLista(TECLAS_TREINO, null));
    const [tipoCliqueAtual, setTipoCliqueAtual] = useState(() => sortearDaLista(TIPOS_CLIQUE, null));
    const [figuraAtual, setFiguraAtual] = useState(() => sortearFigura(null));
    // Seguro ler direto aqui agora - userId já chega definitivo (ver
    // comentário no componente Laboratorio, acima).
    // O recorde do "Tecla certa" é separado por nível
    const modoRecorde = modo === 'teclado' ? `teclado-${nivelTeclado}` : modo;
    const [recorde, setRecorde] = useState(() => lerRecorde(userId, modoRecorde));
    // true durante a pausa depois de um acerto (ver PAUSA_APOS_ACERTO_MS).
    const [acertou, setAcertou] = useState(false);
    // Card onde a Ceci pode ser arrastada (ver CapturaPuffGame/limiteRef).
    const arenaRef = useRef(null);
    // Espelho de `acertou` + timer da pausa, em ref pra handleResultado
    // conseguir ignorar acertos repetidos e a troca de modo cancelar o timer.
    const aguardandoRef = useRef(false);
    const timerRodadaRef = useRef(null);

    useEffect(() => () => clearTimeout(timerRodadaRef.current), []);

    // A arte de "acerto" é grande (~1 MB) - baixa já ao entrar no
    // Laboratório pra ela aparecer na hora do primeiro acerto, em vez de
    // o recadinho ficar vazio até terminar o download.
    useEffect(() => {
        new Image().src = '/imagens/ceci-acerto.png';
    }, []);

    const trocarModo = useCallback((novoModo) => {
        // Cancela a pausa de um acerto anterior - senão o timer dela
        // avançaria a rodada do modo NOVO.
        clearTimeout(timerRodadaRef.current);
        aguardandoRef.current = false;
        setAcertou(false);
        setModoInterno(novoModo);
        setRodada(0);
        setAcertosSessao(0);
        setRecorde(lerRecorde(userId, novoModo === 'teclado' ? `teclado-${nivelTeclado}` : novoModo));
        if (novoModo === 'teclado') setTeclaAtual(sortearDaLista(TECLAS_TREINO, null));
        if (novoModo === 'mouse') setTipoCliqueAtual(sortearDaLista(TIPOS_CLIQUE, null));
        if (novoModo === 'desenho') setFiguraAtual(sortearFigura(null));
        setSearchParams({ modo: novoModo }, { replace: true });
    }, [userId, setSearchParams, nivelTeclado]);

    const trocarNivelTeclado = useCallback((novoNivel) => {
        clearTimeout(timerRodadaRef.current);
        aguardandoRef.current = false;
        setAcertou(false);
        setNivelTeclado(novoNivel);
        setRodada(0);
        setAcertosSessao(0);
        setRecorde(lerRecorde(userId, `teclado-${novoNivel}`));
        const nivel = getNivelTeclaCerta(novoNivel);
        if (nivel.modo === 'tecla') setTeclaAtual(sortearDaLista(TECLAS_TREINO, null));
        else setAlvoCaractere(sortearAlvoCaractere(nivel, null));
    }, [userId]);

    const handleResultado = useCallback((sucesso, meta) => {
        if (!sucesso) return; // tentativa errada em "Tecla certa" chama com false - não avança rodada
        if (aguardandoRef.current) return; // já acertou: o jogo ainda está na pausa do feedback
        aguardandoRef.current = true;
        setAcertou(true);

        const novaContagem = acertosSessao + 1;
        setAcertosSessao(novaContagem);

        const valorRecorde = valorParaRecorde(modo, novaContagem, meta);
        if (valorRecorde > recorde) {
            setRecorde(valorRecorde);
            salvarRecorde(userId, modoRecorde, valorRecorde);
        }

        setPontosLab(somarPontosLaboratorio(userId, pontosDaRodada(modo, nivelTeclado)));

        const avancarRodada = () => {
            aguardandoRef.current = false;
            setAcertou(false);
            setRodada((r) => r + 1);
            if (modo === 'teclado') {
                if (nivelInfo.modo === 'tecla') setTeclaAtual((atual) => sortearDaLista(TECLAS_TREINO, atual));
                else setAlvoCaractere((atual) => sortearAlvoCaractere(nivelInfo, atual?.alvo));
            }
            if (modo === 'mouse') setTipoCliqueAtual((atual) => sortearDaLista(TIPOS_CLIQUE, atual));
            if (modo === 'desenho') setFiguraAtual((atual) => sortearFigura(atual));
        };

        timerRodadaRef.current = setTimeout(
            avancarRodada,
            PAUSA_APOS_ACERTO_MS[modo] ?? PAUSA_APOS_ACERTO_PADRAO_MS,
        );
    }, [acertosSessao, recorde, modo, userId, modoRecorde, nivelTeclado, nivelInfo]);

    // Lado do canvas do desenho: cabe na altura da janela (sem rolagem)
    const [tamanhoDesenho] = useState(() =>
        Math.round(Math.min(280, Math.max(160, window.innerHeight * 0.24))));
    // --- Treino de digitação: menu de textos e resultado
    const [categoriaTexto, setCategoriaTexto] = useState('primeiros-passos');
    const [textoId, setTextoId] = useState(null);
    const [tentativaTexto, setTentativaTexto] = useState(0);
    const [semAcento, setSemAcento] = useState(() => lerPreferenciasDigitacao(userId).semAcento);
    const [melhoresTextos, setMelhoresTextos] = useState(() =>
        lerMelhoresDigitacao(userId, TEXTOS_TREINO.map((t) => t.id)));
    const textoAtual = textoId ? getTextoPorId(textoId) : null;

    const escolherTexto = (id) => {
        setAcertou(false);
        setTentativaTexto(0);
        setTextoId(id);
    };
    const voltarAoMenu = () => {
        setAcertou(false);
        setTextoId(null);
    };
    const alternarSemAcento = (valor) => {
        setSemAcento(valor);
        salvarPreferenciasDigitacao(userId, { semAcento: valor });
    };
    const handleTextoConcluido = (res) => {
        if (!textoId) return;
        const registro = salvarResultadoDigitacao(userId, textoId, res);
        setMelhoresTextos((m) => ({ ...m, [textoId]: registro }));
        setAcertosSessao((n) => n + 1);
        if (res.ppm > recorde) {
            setRecorde(res.ppm);
            salvarRecorde(userId, 'dedos', res.ppm);
        }
        const pontos = 30 + (res.precisao >= 95 ? 10 : 0);
        setPontosLab(somarPontosLaboratorio(userId, pontos));
        setAcertou(true);
    };

    const modoInfo = MODOS[modo];
    const alvoAtual = alvoCaractere || (nivelInfo.modo === 'caractere' ? sortearAlvoInicial(nivelInfo) : null);
    const statusModoAtual = statusModos[modo];
    const estaDesbloqueado = statusModoAtual?.desbloqueado ?? true;

    // key troca a cada rodada -> força o React a remontar o jogo do zero
    // (posição nova do alvo / tecla nova / figura nova / estado interno
    // resetado), sem precisar de nenhuma prop de reset nos jogos em si.
    const gameKey = `${modo}-${rodada}`;

    return (
        <AppLayout hideFooter>
            <PageHeader>
                <div>
                    <h1 className={styles.title}>Laboratório</h1>
                    <p className={styles.subtitle}>Treino livre de mouse e teclado - sem pressa, sem fim.</p>
                </div>
            </PageHeader>

            <div className={appStyles.pageContent}>
                <div className={styles.tabs}>
                    {Object.entries(MODOS).map(([chave, info]) => {
                        const modoStatus = statusModos[chave];
                        const desbloqueado = modoStatus?.desbloqueado ?? true;
                        return (
                            <button
                                key={chave}
                                type="button"
                                className={`${styles.tab} ${modo === chave ? styles.tabActive : ''} ${!desbloqueado ? styles.tabLocked : ''}`}
                                onClick={() => trocarModo(chave)}
                                title={!desbloqueado ? `Bloqueado - Requer: ${modoStatus?.info?.tituloAula || 'concluir a aula'}` : info.label}
                            >
                                {info.label}
                                {!desbloqueado && (
                                    <span className={styles.tabLockIcon} aria-label="Bloqueado" title="Treino bloqueado">
                                        🔒
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {!estaDesbloqueado ? (
                    <div className={styles.lockedArena}>
                        <div className={styles.lockedMascote} aria-hidden>
                            <Mascote variante="duvida" />
                        </div>
                        <h2 className={styles.lockedTitulo}>
                            Treino bloqueado: {modoInfo.label}
                        </h2>
                        <p className={styles.lockedTexto}>
                            Para treinar de forma livre neste modo, você precisa primeiro passar pela aula teórica correspondente (ou comprovar domínio pelo algoritmo adaptativo).
                        </p>
                        {statusModoAtual?.info?.tituloAula && (
                            <div className={styles.lockedAulaCard}>
                                <span>Aula necessária: {statusModoAtual.info.tituloAula}</span>
                            </div>
                        )}
                        <div className={styles.lockedAcoes}>
                            {statusModoAtual?.info?.rotaAula && (
                                <ButtonPrimary onClick={() => navigate(statusModoAtual.info.rotaAula)}>
                                    Ir para a aula teórica
                                </ButtonPrimary>
                            )}
                            <ButtonOutline onClick={() => navigate('/modulos')}>
                                Ver todos os módulos
                            </ButtonOutline>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className={styles.scoreRow}>
                            <div className={styles.scoreChip}>
                                <span className={styles.scoreLabel}>{modoInfo.metricaSessao}</span>
                                <span className={styles.scoreValue}>{acertosSessao}</span>
                            </div>
                            <div className={styles.scoreChip}>
                                <span className={styles.scoreLabel}>{modoInfo.metricaRecorde}</span>
                                <span className={styles.scoreValue}>{recorde}</span>
                            </div>
                            <div className={styles.scoreChip}>
                                <span className={styles.scoreLabel}>Pontos do Laboratório</span>
                                <span className={styles.scoreValue}>{pontosLab}</span>
                            </div>
                        </div>

                        {modo === 'teclado' && (
                            <div className={styles.niveis} role="group" aria-label="Nível do treino Tecla certa">
                                {NIVEIS_TECLA_CERTA.map((n) => (
                                    <button
                                        key={n.id}
                                        type="button"
                                        className={`${styles.nivel} ${nivelTeclado === n.id ? styles.nivelAtivo : ''}`}
                                        aria-pressed={nivelTeclado === n.id}
                                        onClick={() => trocarNivelTeclado(n.id)}
                                    >
                                        {n.titulo}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div
                            ref={arenaRef}
                            className={styles.arena}
                            data-status={acertou ? 'sucesso' : 'jogando'}
                            {...somHandlers}
                        >
                            {!(modo === 'dedos' && textoAtual) && (
                            <div className={styles.comoJogar}>
                                <p className={styles.instrucao}>
                                    {modo === 'mouse' ? modoInfo.instrucaoPara(tipoCliqueAtual)
                                        : modo === 'teclado' && nivelInfo.modo === 'caractere' ? 'Digite o caractere mostrado.'
                                        : modoInfo.instrucaoPara()}
                                </p>
                                <p className={styles.descricao}>
                                    <strong>Como jogar:</strong>{' '}
                                    {modo === 'teclado'
                                        ? `${nivelInfo.descricao} Cada acerto vale ${nivelInfo.pontos} pontos.`
                                        : modoInfo.descricao}
                                </p>
                            </div>
                            )}

                            <div className={styles.jogoELinha}>
                            <div className={styles.gameHost}>
                                {modo === 'mouse' && (
                                    <AlvoMovelGame
                                        key={gameKey}
                                        reportResult={handleResultado}
                                        tipoClique={tipoCliqueAtual}
                                        duploClique={false}
                                    />
                                )}

                                {modo === 'arrastar' && (
                                    <CapturaPuffGame key={gameKey} reportResult={handleResultado} limiteRef={arenaRef} />
                                )}

                                {modo === 'teclado' && nivelInfo.modo === 'tecla' && (
                                    <PressionarTeclaGame key={gameKey} reportResult={handleResultado} tecla={teclaAtual} />
                                )}

                                {modo === 'teclado' && nivelInfo.modo === 'caractere' && alvoAtual && (
                                    <TeclaCaractereGame
                                        key={`${gameKey}-${nivelTeclado}`}
                                        reportResult={handleResultado}
                                        alvo={alvoAtual.alvo}
                                        dica={alvoAtual.dica}
                                    />
                                )}

                                {modo === 'dedos' && !textoAtual && (
                                    <MenuTextosDigitacao
                                        categoriaId={categoriaTexto}
                                        onCategoria={setCategoriaTexto}
                                        melhores={melhoresTextos}
                                        onEscolher={escolherTexto}
                                        semAcento={semAcento}
                                        onSemAcento={alternarSemAcento}
                                    />
                                )}

                                {modo === 'dedos' && textoAtual && (
                                    <DigitacaoTextoGame
                                        key={`${textoAtual.id}-${tentativaTexto}`}
                                        texto={textoAtual.texto}
                                        titulo={textoAtual.titulo}
                                        aceitarSemAcento={semAcento}
                                        onConcluir={handleTextoConcluido}
                                        onRepetir={() => { setAcertou(false); setTentativaTexto((n) => n + 1); }}
                                        onProximo={() => escolherTexto(getProximoTexto(textoAtual.id).id)}
                                        onVoltar={voltarAoMenu}
                                    />
                                )}

                                {modo === 'desenho' && (
                                    <DesenhoLivreGame key={gameKey} reportResult={handleResultado} figura={figuraAtual} tamanho={tamanhoDesenho} />
                                )}
                            </div>

                            {/* Recadinho da Cecília - mesmo do GameMoment: em dúvida
                                até acertar, comemorando durante a pausa do acerto.
                                Fica sempre no card (não só no acerto) pra o card não
                                crescer/encolher a cada rodada. */}
                            <div className={styles.ceciFeedback}>
                                <div className={styles.ceciAvatar} aria-hidden>
                                    <Mascote variante={acertou ? 'acerto' : 'duvida'} />
                                </div>
                                <p className={styles.ceciMessage} aria-live="polite">
                                    {acertou ? FALA_ACERTO : FALA_ESPERANDO}
                                </p>
                            </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}