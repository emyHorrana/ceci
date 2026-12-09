// MeusDados.jsx
// Seção "Meus dados" do Perfil: baixar uma cópia dos dados e excluir a
// conta. Tom calmo e direto, sem alarmismo. A exclusão exige a senha e
// a palavra EXCLUIR e fica "escondida" atrás de um botão, para não ser
// acionada por engano.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RetroWindow } from '../Window/RetroWindow';
import { ButtonOutline } from '../Buttons/ButtonOutline';
import { ButtonPrimary } from '../Buttons/ButtonPrimary';
import { TextInput } from '../Forms/TextInput';
import { baixarMeusDados, excluirMinhaConta } from '../../services/privacidadeService';
import styles from './MeusDados.module.css';

function mensagemDeErro(err, padrao) {
    return err?.mensagem || err?.error || padrao;
}

export function MeusDados() {
    const navigate = useNavigate();
    const [baixando, setBaixando] = useState(false);
    const [aviso, setAviso] = useState({ tipo: '', texto: '' });

    const [excluindoAberto, setExcluindoAberto] = useState(false);
    const [senha, setSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [excluindo, setExcluindo] = useState(false);
    const [erroExclusao, setErroExclusao] = useState('');

    const handleBaixar = async () => {
        setBaixando(true);
        setAviso({ tipo: '', texto: '' });
        try {
            await baixarMeusDados();
            setAviso({ tipo: 'ok', texto: 'Pronto! O arquivo com os seus dados foi baixado.' });
        } catch (err) {
            setAviso({ tipo: 'erro', texto: mensagemDeErro(err, 'Não foi possível baixar agora. Tente de novo em instantes.') });
        } finally {
            setBaixando(false);
        }
    };

    const fecharExclusao = () => {
        setExcluindoAberto(false);
        setSenha('');
        setConfirmacao('');
        setErroExclusao('');
    };

    const handleExcluir = async (e) => {
        e.preventDefault();
        setErroExclusao('');
        if (!senha) {
            setErroExclusao('Digite sua senha para confirmar.');
            return;
        }
        if (confirmacao.trim().toUpperCase() !== 'EXCLUIR') {
            setErroExclusao('Digite a palavra EXCLUIR para confirmar.');
            return;
        }
        setExcluindo(true);
        try {
            await excluirMinhaConta({ senha, confirmacao });
            navigate('/', { replace: true });
        } catch (err) {
            setErroExclusao(mensagemDeErro(err, 'Não foi possível excluir a conta agora. Tente de novo em instantes.'));
            setExcluindo(false);
        }
    };

    return (
        <RetroWindow title="meus-dados.exe" accent="yellow" className={styles.secao} data-tour="perfil-privacidade">
            <div className={styles.corpo}>
                <p className={styles.texto}>
                    Os seus dados são seus. Aqui você pode baixar uma cópia de tudo o que o CECI guarda sobre
                    você ou apagar a sua conta quando quiser.{' '}
                    <Link to="/privacidade" className={styles.link}>Ler a Política de Privacidade</Link>
                </p>

                <div className={styles.acoes}>
                    <ButtonOutline onClick={handleBaixar} disabled={baixando}>
                        {baixando ? 'Preparando...' : 'Baixar meus dados'}
                    </ButtonOutline>
                </div>

                {aviso.texto && (
                    <p
                        className={aviso.tipo === 'erro' ? styles.erro : styles.ok}
                        role={aviso.tipo === 'erro' ? 'alert' : 'status'}
                    >
                        {aviso.texto}
                    </p>
                )}

                <hr className={styles.divisor} />

                {!excluindoAberto ? (
                    <div className={styles.acoes}>
                        <button type="button" className={styles.linkPerigo} onClick={() => setExcluindoAberto(true)}>
                            Excluir minha conta
                        </button>
                    </div>
                ) : (
                    <form className={styles.formExcluir} onSubmit={handleExcluir} noValidate>
                        <p className={styles.texto}>
                            <strong>Excluir a conta apaga tudo</strong>: seu nome, e-mail, progresso e conquistas.
                            Isso não pode ser desfeito. Se quiser, baixe seus dados antes.
                        </p>

                        <TextInput
                            id="excluir-senha"
                            label="Sua senha"
                            type="password"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            autoComplete="current-password"
                            disabled={excluindo}
                        />
                        <TextInput
                            id="excluir-confirmacao"
                            label='Para confirmar, digite a palavra EXCLUIR'
                            value={confirmacao}
                            onChange={(e) => setConfirmacao(e.target.value)}
                            autoComplete="off"
                            disabled={excluindo}
                        />

                        {erroExclusao && (
                            <p className={styles.erro} role="alert">{erroExclusao}</p>
                        )}

                        <div className={styles.acoes}>
                            <ButtonOutline type="button" onClick={fecharExclusao} disabled={excluindo}>
                                Cancelar
                            </ButtonOutline>
                            <ButtonPrimary type="submit" disabled={excluindo}>
                                {excluindo ? 'Excluindo...' : 'Excluir minha conta'}
                            </ButtonPrimary>
                        </div>
                    </form>
                )}
            </div>
        </RetroWindow>
    );
}