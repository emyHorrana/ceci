// privacidadeService.js
// Direitos do titular (LGPD art. 18) via backend autenticado:
//   - exportar todos os dados da conta (GET /api/usuario/exportar)
//   - excluir a conta e os dados (DELETE /api/usuario)

import apiClient from './api';
import { supabase } from '../lib/supabaseClient';

// Baixa um arquivo JSON com os dados da conta. Devolve o nome do arquivo.
export async function baixarMeusDados() {
    const dados = await apiClient.get('/usuario/exportar');
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const nome = `ceci-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return nome;
}

// Remove do navegador o que o CECI guardou localmente (progresso offline,
// respostas do onboarding, preferências). Só mexe em chaves do próprio CECI.
export function limparDadosLocais() {
    try {
        const chaves = [];
        for (let i = 0; i < localStorage.length; i += 1) {
            const k = localStorage.key(i);
            if (k && (k.startsWith('ceci_') || k.startsWith('ceci-'))) chaves.push(k);
        }
        chaves.forEach((k) => localStorage.removeItem(k));
    } catch {
        // armazenamento indisponível: nada a limpar
    }
}

// Exclui a conta. O servidor confere a senha e a palavra EXCLUIR.
// Depois encerra a sessão só neste aparelho (a conta já não existe mais).
export async function excluirMinhaConta({ senha, confirmacao }) {
    await apiClient.delete('/usuario', { data: { senha, confirmacao } });
    limparDadosLocais();
    try {
        await supabase.auth.signOut({ scope: 'local' });
    } catch {
        // sessão já inválida: ok
    }
}