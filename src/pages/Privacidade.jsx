// Privacidade.jsx
// Política de Privacidade (pública). Rota: /privacidade
import { LegalPage } from '../components/Legal/LegalPage';
import { PRIVACIDADE_RESUMO, PRIVACIDADE_SECOES } from '../config/privacidade';

export default function Privacidade() {
    return (
        <LegalPage
            titulo="Política de Privacidade"
            resumo={PRIVACIDADE_RESUMO}
            secoes={PRIVACIDADE_SECOES}
            linkRelacionado={{ href: '/termos', texto: 'Ler também os Termos de Uso' }}
        />
    );
}