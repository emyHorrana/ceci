import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { ProgressContext } from '../context/ProgressContext';
import { AppLayout, PageHeader } from '../components/Layout/AppLayout';
import appStyles from '../components/Layout/AppLayout.module.css';
import { FrameCard } from '../components/Window/FrameCard.jsx';
import { GameTrilha } from '../components/Trilha/GameTrilha';
import { ButtonPrimary } from '../components/Buttons/ButtonPrimary';
import { ButtonOutline } from '../components/Buttons/ButtonOutline';
import { MODULOS } from '../data/modulos';
import { UNIDADES, UNIDADES_POR_MODULO } from '../data/unidades';
import { isModuloHabilidadesAtivo } from '../config/features';
import { getCatalogoModulo } from '../data/habilidadesCatalogo';
import { getProximaUnidade, getPerfisAluno } from '../services/algorithmService';
import { isAdmin } from '../utils/roles';
import styles from './Dashboard.module.css';

const MOTIVATIONAL = [
  'Você está indo muito bem! Continue assim!',
  'Que tal tentar uma nova aula hoje?',
  'Cada pequeno passo é uma grande vitória!',
  'Você pode fazer isso! Acredito em você!',
];

export default function Dashboard() {
  const { user, initializing }              = useContext(UserContext);
  const { progress, fetchModules }          = useContext(ProgressContext);
  const navigate                            = useNavigate();
  const [message]                           = useState(() => MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)]);

  // Trilha adaptativa: antes disso, esta tela só listava
  // UNIDADES_POR_MODULO estático, sem nenhuma noção de progresso ou
  // algoritmo (era literalmente o comentário que tinha aqui). Agora
  // busca a recomendação de verdade (mesma chamada que
  // UnidadeCheckpoint.jsx já usa) e o domínio de todas as Unidades já
  // tentadas, pra pintar a trilha inteira - não só decidir uma única
  // "próxima aula".
  //
  // `recomendacao` começa como `undefined` (ainda não buscou) e não
  // `null`, de propósito - `null` é um resultado válido do algoritmo
  // (currículo inteiro concluído, ver getProximaUnidade), então
  // precisa de um terceiro estado pra "ainda carregando" não ser
  // confundido com "tudo concluído".
  const [recomendacao, setRecomendacao]         = useState(undefined);
  const [dominiosPorUnidade, setDominiosPorUnidade] = useState({});
  const [origemPorUnidade, setOrigemPorUnidade] = useState({});
  const [miniModulosComAtividade, setMiniModulosComAtividade] = useState([]);
  const [limiar, setLimiar]                     = useState(0.5);

  useEffect(() => {
    if (user?.id) fetchModules(user.id, user);
  }, [user?.id, user, fetchModules]);

  useEffect(() => {
    // Sem sentido buscar recomendação/domínio pra quem vê a trilha
    // inteira sempre, sem bloqueio nenhum (ver GameTrilha modoAdmin) -
    // mesmo cuidado que MiniModulo.jsx já toma com getPerfisAluno.
    if (!user?.id || isAdmin(user)) return;

    let ativo = true;

    Promise.all([getProximaUnidade(user.id), getPerfisAluno(user.id)])
        .then(([proxima, perfis]) => {
          if (!ativo) return;
          setRecomendacao(proxima);
          setDominiosPorUnidade(perfis?.dominiosPorUnidade || {});
          setOrigemPorUnidade(perfis?.origemPorUnidade || {});
          setMiniModulosComAtividade(perfis?.miniModulosComAtividade || []);
          setLimiar(perfis?.limiar ?? 0.5);
        })
        .catch((err) => {
          // Se a trilha adaptativa falhar (rede, servidor fora), a tela
          // não trava - só fica sem destaque/selo de status, do jeito
          // que era antes desta mudança. As outras seções do dashboard
          // (meta diária) não dependem disso.
          console.error('Erro ao buscar recomendação adaptativa:', err);
        });

    return () => { ativo = false; };
  }, [user?.id]);

  // Resolve o id fino que o backend devolve (server/lib/adaptive-bkt/
  // data/unidades.js, miniModulos como array de strings) contra a
  // UNIDADES rica do front (titulo, checkpoint, mini-módulos com
  // etapas) - mesmo ajuste que fiz em UnidadeCheckpoint.jsx, mesmo
  // motivo (ver comentário lá).
  const unidadeRecomendada = recomendacao?.unidade?.id
      ? UNIDADES.find((u) => u.id === recomendacao.unidade.id)
      : null;

  const modulosHabilidadesPorId = {
    '1': isModuloHabilidadesAtivo('mouse') ? { chave: 'mouse', catalogo: getCatalogoModulo('mouse') } : null,
    '2': isModuloHabilidadesAtivo('teclado') ? { chave: 'teclado', catalogo: getCatalogoModulo('teclado') } : null,
    '3': isModuloHabilidadesAtivo('hardware') ? { chave: 'hardware', catalogo: getCatalogoModulo('hardware') } : null,
  };

  const unidadesPorModulo = UNIDADES_POR_MODULO.map((grupo) => {
    const novoModulo = modulosHabilidadesPorId[grupo.moduloId];
    if (!novoModulo?.catalogo) return grupo;
    const partesMap = new Map();
    novoModulo.catalogo.licoes.forEach((licao) => {
      const num = licao.parteNumero || 1;
      if (!partesMap.has(num)) {
        partesMap.set(num, {
          id: `${novoModulo.chave}-parte-${num}`,
          titulo: licao.parteTitulo || `Parte ${num}`,
          moduloId: grupo.moduloId,
          prerequisitos: num > 1 ? [`${novoModulo.chave}-parte-${num - 1}`] : [],
          miniModulos: [],
        });
      }
      partesMap.get(num).miniModulos.push({
        id: licao.id,
        titulo: licao.titulo,
        rota: `/trilha/${novoModulo.chave}/${licao.id}`,
      });
    });
    return {
      ...grupo,
      unidades: [...partesMap.values()],
    };
  });

  const moduloAlvoId = unidadeRecomendada?.moduloId || '1';
  const novoModuloAlvo = modulosHabilidadesPorId[moduloAlvoId];

  const proximaAulaDestino = novoModuloAlvo?.catalogo
      ? `/trilha/${novoModuloAlvo.chave}`
      : unidadeRecomendada?.miniModulos?.[0]?.id
          ? `/mini-modulo/${unidadeRecomendada.miniModulos[0].id}`
          : `/mini-modulo/${MODULOS[0].miniModulos[0].id}`;

  const unidadeRecomendadaTrilha = novoModuloAlvo?.catalogo
      ? unidadesPorModulo.find((g) => g.moduloId === moduloAlvoId)?.unidades?.[0] || unidadeRecomendada
      : unidadeRecomendada;

  const proximaAulaLabel = recomendacao?.motivo === 'reforco' ? 'Praticar' : 'Próxima aula';

  // Mensagem de boas-vindas personalizada: antes era sempre uma frase
  // motivacional genérica (MOTIVATIONAL), mesmo já tendo uma Unidade
  // recomendada de verdade em mãos. Nomear a Unidade é o
  // "direcionamento individual" que a trilha já calcula, mas que não
  // aparecia em lugar nenhum do texto - só no destino do botão. (Não
  // diferencia mais o texto por "motivo" de reforço - soava como um
  // aviso negativo; o nível/recomendação detalhados já ficam no
  // Perfil, não precisa repetir aqui.)
  const mensagemDirecionamento = unidadeRecomendada
      ? `Sua próxima parada na trilha é "${unidadeRecomendada.titulo}"!`
      : message;

  // Distingue "ainda não buscou" (recomendacao === undefined) de
  // "buscou e o currículo está inteiro concluído" (recomendacao =
  // { unidade: null, motivo: null, mensagem }, um objeto de verdade,
  // não `null` puro - ver GET /api/licao/proxima-unidade/:userId).
  const trilhaCarregada = recomendacao !== undefined;
  const curriculoConcluido = trilhaCarregada && recomendacao.unidade === null;

  // Antes, essa checagem era só "if (!user)" - o que prendia a pessoa
  // num "Carregando..." pra sempre quando a sessão não estava mais em
  // memória (voltar pelo navegador, recarregar a página), porque nada
  // aqui tentava de fato buscar a sessão nem saía desse estado.
  // Agora: 'initializing' cobre só o instante em que ainda estamos
  // checando se existe sessão salva - depois disso, se não tem
  // usuário mesmo, manda pro login em vez de travar aqui.
  useEffect(() => {
    if (!initializing && !user) navigate('/login', { replace: true });
  }, [initializing, user, navigate]);

  if (initializing || !user) return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100svh' }}>
        Carregando...
      </div>
  );

  const userName = user?.nome || user?.user_metadata?.nome || user?.user_metadata?.name || user?.user_metadata?.full_name || (user?.email ? user.email.split('@')[0] : 'Estudante');
  const admin = isAdmin(user);
  const streakCount = progress?.streak || 0;
  const dailyPct = Math.min(((progress?.dailyProgress || 0) / 10) * 100, 100);

  return (
      <AppLayout>
        <PageHeader tutorial={{ pagina: 'dashboard' }}>
          <div className={styles.greeting}>
            <span className={styles.greetingHello}>Bem-vindo(a) de volta</span>
            <span className={styles.greetingName}>{userName}</span>
          </div>

          <div className={styles.topbarStats} data-tour="inicio-placar">
            <div className={`${styles.statBadge} ${styles.streak}`}>
              {streakCount} {streakCount === 1 ? 'dia seguido' : 'dias seguidos'}
            </div>
            <div className={`${styles.statBadge} ${styles.points}`}>
              {progress?.totalPoints || 0} pontos
            </div>
          </div>
        </PageHeader>

        <div className={`${appStyles.pageContent} ${styles.pageContentDashboard}`}>
          {admin && (
              <div className={styles.adminBanner}>
                Modo ADM: trilha completa liberada para revisão, sem gravar progresso.
              </div>
          )}

          {/* Bloco da Cecília - moldura/sombra só (FrameCard), sem barra
              de título: já tem título próprio (<h2>Olá...!</h2>) e
              reserva a barra "nome de programa" pra cards
              maiores/únicos, como cada módulo da trilha abaixo. */}
          <FrameCard bodyClassName={styles.welcomeCard} data-tour="inicio-boas-vindas">
            <img src="/imagens/ceci-acerto.png" alt="Ceci" className={styles.mascoteSlotSmall} />
            <div className={styles.welcomeText}>
              <h1>Olá, {userName}!</h1>
              {/* curriculoConcluido é o único momento em que a mensagem
                  motivacional dá lugar ao parabéns - o botão de baixo
                  cai no fallback fixo nesse caso (não tem "próxima" de
                  verdade pra oferecer). */}
              <p className={styles.welcomeMessage}>
                {curriculoConcluido
                    ? (recomendacao.mensagem || 'Você concluiu todo o currículo disponível até agora!')
                    : mensagemDirecionamento}
              </p>
              <div className={styles.welcomeActions}>
                <ButtonPrimary
                    onClick={() => navigate(proximaAulaDestino)}
                    size="small"
                >
                  {proximaAulaLabel}
                </ButtonPrimary>
                {/* Rola até o nó destacado na trilha (id="no-trilha-atual",
                    ver GameTrilha.jsx) em vez de navegar - só pra
                    localizar visualmente onde aquilo fica no mapa geral,
                    sem sair da tela. */}
                {!curriculoConcluido && unidadeRecomendada && (
                    <button
                        type="button"
                        className={styles.verNaTrilhaLink}
                        onClick={() =>
                            document.getElementById('no-trilha-atual')
                                ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        }
                    >
                      Ver na trilha ↓
                    </button>
                )}
              </div>
            </div>
          </FrameCard>

          {/* Meta diária - moldura simples, mesmo motivo do bloco acima */}
          <FrameCard bodyClassName={styles.dailyGoalCard} data-tour="inicio-meta">
            <div className={styles.sectionLabel}>
              <h2>Meta diária</h2>
              <span className={styles.progressChip}>
                {progress?.dailyProgress || 0} / 10 exercícios
              </span>
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${dailyPct}%` }} />
            </div>
            <p className={styles.progressHint}>
              {dailyPct >= 100
                  ? 'Meta concluída! Incrível!'
                  : `Faltam ${10 - (progress?.dailyProgress || 0)} exercícios para completar a meta de hoje.`}
            </p>
          </FrameCard>

          {/* Seu progresso: o detalhe (nível + recomendação por
              Unidade) já mora no Perfil (styles.dominioSecao lá) - aqui
              é só um atalho, pra não duplicar a mesma lista em duas
              telas e a Home não crescer conforme o currículo avança. */}
          {Object.keys(dominiosPorUnidade).length > 0 && (
              <ButtonOutline onClick={() => navigate('/perfil')}>
                Ver seu progresso completo
              </ButtonOutline>
          )}

          {/* Trilha de aprendizagem: Módulo → Unidade → mini-módulos.
              Ver data/unidades.js pro agrupamento em si. O
              GameTrilha atribui a cada Unidade um `status`, calculado a
              partir da recomendação real do algoritmo adaptativo
              (getProximaUnidade/getPerfisAluno, buscados no topo
              deste componente) - 'atual' destaca a Unidade
              recomendada, 'concluida'/'pendente' vêm do domínio (BKT)
              já registrado, sem status nenhum = ainda não tentada. */}
          <div>
            <div className={styles.sectionHeader}>
              <h2>Trilha de aprendizagem</h2>
            </div>

            {/* Cada card de módulo aqui dentro (grupo.moduloId) agora é
                sua própria RetroWindow - ver GameTrilha.jsx/.module.css
                (moduloCardGrande virou o bodyClassName de uma janela). */}
            <GameTrilha
                unidadesPorModulo={unidadesPorModulo}
                unidadeRecomendada={unidadeRecomendadaTrilha}
                dominiosPorUnidade={dominiosPorUnidade}
                origemPorUnidade={origemPorUnidade}
                miniModulosComAtividade={miniModulosComAtividade}
                limiar={limiar}
                modoAdmin={admin}
            />
          </div>
        </div>
      </AppLayout>
  );
}