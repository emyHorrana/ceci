// AppLayout.jsx
// Casca compartilhada das páginas internas (depois do login): barra
// lateral com navegação + botão de sair, e uma área de conteúdo à
// direita. Extraído do Dashboard.jsx pra não duplicar esse bloco em
// cada página nova (Módulos, Conquistas, Perfil...).
//
// O item ativo da navegação é calculado a partir da rota atual - não
// precisa passar isso por prop.
//
// Uso:
//   <AppLayout>
//     <PageHeader>...conteúdo do cabeçalho (título, stats, etc)...</PageHeader>
//     <div className={styles.pageContent /* de AppLayout.module.css */}>
//       conteúdo da página aqui
//     </div>
//   </AppLayout>
//
// PageHeader só aplica o wrapper <header> sticky compartilhado - o
// conteúdo de dentro é livre e específico de cada página.

import { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserContext } from '../../context/UserContext';
import { TourContext } from '../../context/TourContext';
import { Footer } from '../Footer/Footer';
import { BotaoAjudaPagina } from '../Tour/BotaoAjudaPagina';
import styles from './AppLayout.module.css';

export function PageHeader({ children, tutorial }) {
  return (
    <header className={styles.topbar}>
      {children}
      {tutorial && <BotaoAjudaPagina {...tutorial} />}
    </header>
  );
}

// tour: valor de data-tour, usado pelo tutorial guiado
// (context/TourContext + components/Tour) para destacar cada aba.
const NAV_ITEMS = [
  { icon: '🏠︎', label: 'Início',      path: '/dashboard',   tour: 'inicio' },
  { icon: '⚯', label: 'Módulos',     path: '/modulos',     tour: 'modulos' },
  { icon: '★', label: 'Conquistas',  path: '/conquistas',  tour: 'conquistas' },
  { icon: '⌨', label: 'Laboratório', path: '/laboratorio', tour: 'laboratorio' },
  { icon: '✏', label: 'Meu perfil',  path: '/perfil',      tour: 'perfil' },
];

// hideFooter: só pra páginas imersivas (jogos/interações) que usam esta
// mesma casca, como o Laboratório - o rodapé institucional não faz
// sentido ali. Em todas as páginas "normais" (Dashboard, Módulos,
// Conquistas, Perfil...) ele fica por padrão.
export function AppLayout({ children, hideFooter = false }) {
  const { logout } = useContext(UserContext);
  const { abrirTourCompleto } = useContext(TourContext) || {};
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    // Direto pro Login, não pra raiz "/" - quem já tem conta e está
    // deslogando não deveria ver o onboarding de novo mesmo que, por
    // algum motivo, nunca tenha passado por ele (ex: veio direto pro
    // /cadastro). Ver pages/Entrada.jsx.
    navigate('/login');
  };

  return (
      <div className={styles.shell}>
        {/* SIDEBAR */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarLogo}>
            <img src="/imagens/logo-ceci.png" alt="CECI" className={styles.sidebarLogoImg} />
          </div>

          <nav className={styles.sidebarNav} aria-label="Menu principal">
            {NAV_ITEMS.map((item) => (
                <button
                    key={item.path}
                    type="button"
                    className={`${styles.navItem} ${location.pathname === item.path ? styles.active : ''}`}
                    data-tour={item.tour}
                    aria-current={location.pathname === item.path ? 'page' : undefined}
                    onClick={() => navigate(item.path)}
                >
                  <span className={styles.navItemIcon} aria-hidden="true">{item.icon}</span>
                  {item.label}
                </button>
            ))}
          </nav>

          <div className={styles.sidebarAcoes}>
            <button
                type="button"
                className={styles.sidebarLogout}
                data-tour="ver-tutorial"
                onClick={abrirTourCompleto}
            >
              Ver tutorial
            </button>

            <button
                type="button"
                className={styles.sidebarLogout}
                data-tour="sair"
                onClick={handleLogout}
            >
              Sair
            </button>
          </div>
        </aside>

        {/* CONTEÚDO DA PÁGINA */}
        <main id="conteudo" tabIndex={-1} className={styles.main}>
          {children}
          {!hideFooter && <Footer />}
        </main>
      </div>
  );
}
