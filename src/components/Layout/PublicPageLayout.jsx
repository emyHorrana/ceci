// PublicPageLayout.jsx
// Casca compartilhada pelas páginas públicas acessadas pelo rodapé
// (/sobre-nos, /privacidade, /termos): cabeçalho padronizado com botão
// "Voltar" forte e sem setas, fundo lateral com ilustrações da Ceci
// espalhadas e rodapé institucional.

import { useNavigate } from 'react-router-dom';
import { Footer } from '../Footer/Footer';
import { FundoCeciLaterais } from '../Decoracoes/FundoCeciLaterais';
import styles from './PublicPageLayout.module.css';

export function PublicPageLayout({ children, centerHalfWidth = 470, mainClassName = '' }) {
  const navigate = useNavigate();

  const voltar = () => {
    // Sempre leva para o início ("/" decide entre dashboard, login ou boas-vindas),
    // evitando que quem navegou entre várias páginas do rodapé precise voltar uma por uma.
    navigate('/');
  };

  return (
    <div className={styles.page}>
      <div className={styles.conteudoComFundo}>
        <FundoCeciLaterais centerHalfWidth={centerHalfWidth} />

        <header className={styles.header}>
          <button type="button" className={styles.voltar} onClick={voltar}>
            Voltar
          </button>
        </header>

        <main id="conteudo" tabIndex={-1} className={`${styles.main} ${mainClassName}`.trim()}>
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
