// SelecaoCartoes.jsx
// Grade de cartões para escolher uma opção ANTES de jogar (nível do
// Tecla certa, categoria e texto do Treino de digitação).
//
// itens: [{ id, titulo, texto?, rodape? }]
//   texto   frase curta explicando a opção
//   rodape  ex.: "Melhor: 32 ppm" ou "Ainda não feito"

import styles from './SelecaoCartoes.module.css';

export function SelecaoCartoes({ titulo, descricao, itens, onEscolher, children }) {
  return (
    <div className={styles.selecao}>
      <h2 className={styles.titulo}>{titulo}</h2>
      {descricao && <p className={styles.descricao}>{descricao}</p>}
      <ul className={styles.lista}>
        {itens.map((item) => (
          <li key={item.id}>
            <button type="button" className={styles.cartao} onClick={() => onEscolher(item.id)}>
              <span className={styles.nome}>{item.titulo}</span>
              {item.texto && <span className={styles.texto}>{item.texto}</span>}
              {item.rodape && <span className={styles.rodape}>{item.rodape}</span>}
            </button>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
