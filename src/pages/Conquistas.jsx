// Conquistas.jsx
// Todas as conquistas do CECI (desbloqueadas e ainda não), agrupadas por
// tipo (Iniciativa, Grandes Marcos, Exploração). Rota: /conquistas
//
// O catálogo em si (nome, tipo, motivo, emoji) é estático - vem de
// data/conquistas.js. O que é dinâmico é só QUAIS estão desbloqueadas,
// que vem de ProgressContext (progress.achievements, buscado do
// Supabase). Ver a nota em data/conquistas.js sobre como esse
// cruzamento é feito hoje (por título, sem id estável).

import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { ProgressContext } from '../context/ProgressContext';
import { AppLayout, PageHeader } from '../components/Layout/AppLayout';
import appStyles from '../components/Layout/AppLayout.module.css';
import { AchievementCard } from '../components/Cards/AchievementCard';
import { RetroWindow } from '../components/Window/RetroWindow';
import { Mascote } from '../components/Mascote/Mascote';
import { getConquistasComStatus, agruparPorTipo } from '../data/conquistas';
import styles from './Conquistas.module.css';

// Emoji por tipo de grupo (ver data/conquistas.js) - só decorativo, pra
// virar o ícone da barra de título de cada RetroWindow abaixo.
const EMOJI_POR_TIPO = {
  Iniciativa: '🌱',
  'Grandes Marcos': '🏆',
  Exploração: '🧭',
};

export default function Conquistas() {
  const { user, initializing } = useContext(UserContext);
  const { progress, fetchProgress } = useContext(ProgressContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.id) fetchProgress(user.id, user);
  }, [user?.id, user, fetchProgress]);

  useEffect(() => {
    if (!initializing && !user) navigate('/login', { replace: true });
  }, [initializing, user, navigate]);

  if (initializing || !user) return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100svh' }}>
        Carregando...
      </div>
  );

  const conquistas = getConquistasComStatus(progress?.achievements);
  const grupos = agruparPorTipo(conquistas);
  const totalDesbloqueadas = conquistas.filter((c) => c.unlocked).length;

  return (
      <AppLayout>
        <PageHeader tutorial={{ pagina: 'conquistas' }}>
          <div>
            <h1 className={styles.title}>Suas conquistas</h1>
            <p className={styles.subtitle}>
              Cada passo dado na plataforma pode revelar uma conquista nova.
            </p>
          </div>

          <div className={styles.progressBadge} data-tour="conquistas-total">
            {totalDesbloqueadas} de {conquistas.length} desbloqueadas
          </div>
        </PageHeader>

        <div className={appStyles.pageContent}>
          <div className={styles.layout}>
            <div className={styles.grupos}>
              {grupos.map((grupo, index) => (
                  <RetroWindow
                      key={grupo.tipo}
                      title={grupo.tipo}
                      icon={EMOJI_POR_TIPO[grupo.tipo] || '⭐'}
                      accent="yellow"
                      className={styles.grupo}
                      bodyClassName={styles.grupoBody}
                      data-tour={index === 0 ? 'conquistas-grupo' : undefined}
                  >
                <span className={styles.grupoChip}>
                  {grupo.conquistas.filter((c) => c.unlocked).length} / {grupo.conquistas.length}
                </span>
                    <div className={styles.grid}>
                      {grupo.conquistas.map((c) => (
                          <AchievementCard
                              key={c.id}
                              emoji={c.emoji}
                              title={c.titulo}
                              description={c.motivo}
                              unlocked={c.unlocked}
                          />
                      ))}
                    </div>
                  </RetroWindow>
              ))}
            </div>

            {/* Ceci de destaque na lateral direita (só telas largas - ver
              .ceci em Conquistas.module.css). Decorativa: aria-hidden. */}
            <aside className={styles.ceci} aria-hidden="true">
              <div className={styles.ceciSlot}>
                <Mascote variante="sorrindo" />
              </div>
            </aside>
          </div>
        </div>
      </AppLayout>
  );
}