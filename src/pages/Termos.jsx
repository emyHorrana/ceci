// Termos.jsx
// Termos de Uso (públicos). Rota: /termos
import { LegalPage } from '../components/Legal/LegalPage';
import { TERMOS_RESUMO, TERMOS_SECOES } from '../config/privacidade';

export default function Termos() {
    return (
        <LegalPage
            titulo="Termos de Uso"
            resumo={TERMOS_RESUMO}
            secoes={TERMOS_SECOES}
            mostrarContato={false}
            linkRelacionado={{ href: '/privacidade', texto: 'Ler a Política de Privacidade' }}
        />
    );
}