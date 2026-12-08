// LegalPage.jsx
// Layout das páginas públicas /privacidade e /termos.
// Estrutura em duas camadas: um resumo curto no topo ("Em resumo") e o
// texto completo logo abaixo em cards RetroWindow brancos com barra de
// título (mesmo padrão visual de SobreNos), com índice para pular de
// seção. Páginas públicas: não exigem login nem pedem nenhum "aceito".

import { Link } from 'react-router-dom';
import { PublicPageLayout } from '../Layout/PublicPageLayout';
import { RetroWindow } from '../Window/RetroWindow';
import { EMAIL_CONTATO, ATUALIZADO_EM } from '../../config/privacidade';
import styles from './LegalPage.module.css';

export function LegalPage({ titulo, resumo, secoes, mostrarContato = true, linkRelacionado }) {
  return (
    <PublicPageLayout centerHalfWidth={440} mainClassName={styles.main}>
      <h1 className={styles.titulo}>{titulo}</h1>
      <p className={styles.atualizado}>Atualizado em {ATUALIZADO_EM}</p>

      <RetroWindow
        title="em-resumo.txt"
        accent="yellow"
        className={styles.resumo}
        bodyClassName={styles.resumoCorpo}
      >
        <h2 className={styles.resumoTitulo}>Em resumo</h2>
        <ul className={styles.resumoLista}>
          {resumo.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </RetroWindow>

      <RetroWindow
        as="nav"
        title="nesta-pagina.txt"
        accent="yellow"
        aria-label="Índice desta página"
        className={styles.cardBloco}
        bodyClassName={styles.indiceCorpo}
      >
        <p className={styles.indiceTitulo}>Nesta página</p>
        <ul className={styles.indiceLista}>
          {secoes.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.titulo}</a>
            </li>
          ))}
          {mostrarContato && (
            <li>
              <a href="#contato">Fale com a gente</a>
            </li>
          )}
        </ul>
      </RetroWindow>

      {secoes.map((s) => (
        <RetroWindow
          as="section"
          key={s.id}
          id={s.id}
          title={`${s.id}.txt`}
          accent="yellow"
          className={styles.cardBloco}
          bodyClassName={styles.secaoCorpo}
          aria-labelledby={`${s.id}-titulo`}
        >
          <h2 id={`${s.id}-titulo`} className={styles.secaoTitulo}>{s.titulo}</h2>
          {s.paragrafos?.map((p) => (
            <p key={p} className={styles.texto}>{p}</p>
          ))}
          {s.itens && (
            <ul className={styles.lista}>
              {s.itens.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          )}
          {s.fecho?.map((p) => (
            <p key={p} className={styles.texto}>{p}</p>
          ))}
        </RetroWindow>
      ))}

      {mostrarContato && (
        <RetroWindow
          as="section"
          id="contato"
          title="fale-com-a-gente.txt"
          accent="yellow"
          className={styles.cardBloco}
          bodyClassName={styles.secaoCorpo}
          aria-labelledby="contato-titulo"
        >
          <h2 id="contato-titulo" className={styles.secaoTitulo}>Fale com a gente</h2>
          {EMAIL_CONTATO ? (
            <p className={styles.texto}>
              Dúvidas, pedidos sobre seus dados ou qualquer dificuldade: escreva para{' '}
              <a href={`mailto:${EMAIL_CONTATO}`} className={styles.link}>{EMAIL_CONTATO}</a>.
              Respondemos em até 15 dias.
            </p>
          ) : (
            <p className={styles.texto}>
              Em breve, o contato da equipe estará disponível aqui. Enquanto isso, você já pode
              baixar seus dados e excluir sua conta em &quot;Meu perfil&quot;.
            </p>
          )}
        </RetroWindow>
      )}

      {linkRelacionado && (
        <div className={styles.relacionadoWrap}>
          <Link to={linkRelacionado.href} className={styles.relacionadoLink}>
            {linkRelacionado.texto}
          </Link>
        </div>
      )}
    </PublicPageLayout>
  );
}
