// MenuTextosDigitacao.jsx
// Escolha do texto do Treino de digitação, em duas etapas:
//   1) categoria (receitas, e-mails, cartas...)
//   2) texto da categoria (com a melhor marca de cada um)
// + opção de aceitar letras sem acento.

import { CATEGORIAS_TREINO, NIVEIS_TEXTO, getTextosDaCategoria } from '../../data/textosTreino';
import { SelecaoCartoes } from './SelecaoCartoes';
import styles from './MenuTextosDigitacao.module.css';

export function MenuTextosDigitacao({
  categoriaId,
  onCategoria,
  melhores,
  onEscolher,
  semAcento,
  onSemAcento,
}) {
  const categoria = CATEGORIAS_TREINO.find((c) => c.id === categoriaId);

  const opcaoAcento = (
    <label className={styles.opcao}>
      <input type="checkbox" checked={semAcento} onChange={(e) => onSemAcento(e.target.checked)} />
      Aceitar letra sem acento (digitar &quot;a&quot; no lugar de &quot;á&quot;)
    </label>
  );

  if (!categoria) {
    return (
      <SelecaoCartoes
        titulo="Que tipo de texto você quer digitar?"
        itens={CATEGORIAS_TREINO.map((c) => ({
          id: c.id,
          titulo: c.titulo,
          texto: c.descricao,
          rodape: `${getTextosDaCategoria(c.id).length} textos`,
        }))}
        onEscolher={onCategoria}
      >
        {opcaoAcento}
      </SelecaoCartoes>
    );
  }

  return (
    <SelecaoCartoes
      titulo={categoria.titulo}
      itens={getTextosDaCategoria(categoria.id).map((t) => {
        const melhor = melhores[t.id];
        return {
          id: t.id,
          titulo: t.titulo,
          texto: NIVEIS_TEXTO[t.nivel],
          rodape: melhor ? `Melhor: ${melhor.ppm} ppm, ${melhor.precisao}%` : 'Ainda não feito',
        };
      })}
      onEscolher={onEscolher}
    >
      {opcaoAcento}
    </SelecaoCartoes>
  );
}
