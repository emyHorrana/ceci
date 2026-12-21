// App.jsx
// Componente raiz da aplicação CECI.

import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import Entrada    from './pages/Entrada';
import Login      from './pages/Login';
import RecuperarSenha from './pages/RecuperarSenha';
import RedefinirSenha from './pages/RedefinirSenha';
import Cadastro   from './pages/Cadastro';
import Dashboard  from './pages/Dashboard';
import Modulos    from './pages/Modulos';
import Conquistas from './pages/Conquistas';
import Perfil     from './pages/Perfil';
import Laboratorio from './pages/Laboratorio';
import MiniModulo from './pages/MiniModulo';
import LicaoHabilidade from './pages/LicaoHabilidade';
import UnidadeCheckpoint from './pages/UnidadeCheckpoint';
import BoasVindas from './pages/BoasVindas';
import SobreNos from './pages/SobreNos';
import Privacidade from './pages/Privacidade';
import Termos from './pages/Termos';
import { UserProvider }     from './context/UserContext';
import { ProgressProvider } from './context/ProgressContext';
import { useContext } from 'react';
import { TextSizeProvider } from './context/TextSizeContext';
import { TourProvider } from './context/TourProvider';
import { TourContext } from './context/TourContext';
import { TextSizeControl }  from './components/Accessibility/TextSizeControl';
import { AchievementNotification } from './components/Achievement/AchievementNotification';
import { ProgressContext } from './context/ProgressContext';

// Som de clique: deixou de ser global (ver useSomClique.js) - agora só
// toca dentro dos jogos, onde cada um chama o hook por conta própria
// (GameMoment.jsx cobre as lições, Laboratorio.jsx cobre o treino livre).

function GlobalAchievementToast() {
  const { achievementNotification, dismissAchievementNotification } = useContext(ProgressContext);
  const { tourAtivo } = useContext(TourContext) || {};
  if (tourAtivo || !achievementNotification) return null;
  return (
      <AchievementNotification
          conquista={achievementNotification}
          onClose={dismissAchievementNotification}
      />
  );
}

// Títulos das páginas (WCAG 2.4.2). Em um app de página única o título da
// aba não muda sozinho ao navegar; sem isso, leitores de tela anunciam
// sempre o mesmo "CECI" e a pessoa não sabe em qual tela está.
const TITULOS = {
  '/': 'CECI',
  '/login': 'Entrar | CECI',
  '/recuperar-senha': 'Recuperar senha | CECI',
  '/redefinir-senha': 'Nova senha | CECI',
  '/boas-vindas': 'Boas-vindas | CECI',
  '/cadastro': 'Criar conta | CECI',
  '/dashboard': 'Início | CECI',
  '/modulos': 'Módulos | CECI',
  '/conquistas': 'Conquistas | CECI',
  '/perfil': 'Meu perfil | CECI',
  '/laboratorio': 'Laboratório | CECI',
  '/sobre-nos': 'Sobre nós | CECI',
  '/privacidade': 'Política de Privacidade | CECI',
  '/termos': 'Termos de Uso | CECI',
};

function tituloDaRota(pathname) {
  if (TITULOS[pathname]) return TITULOS[pathname];
  if (pathname.startsWith('/mini-modulo/')) return 'Lição | CECI';
  if (pathname.startsWith('/trilha/')) return 'Lição | CECI';
  if (pathname.startsWith('/unidade/')) return 'Desafio da unidade | CECI';
  return 'CECI';
}

// Link "Pular para o conteúdo" (só aparece ao focar pelo teclado) +
// ao trocar de página: atualiza o título da aba e leva o foco para o
// conteúdo principal, para leitor de tela/teclado não "ficar preso" no
// menu da tela anterior. Não mexe no foco na primeira carga.
function RouteAcessibilidade() {
  const { pathname } = useLocation();
  const { tourAtivo } = useContext(TourContext) || {};
  const tourAtivoRef = useRef(tourAtivo);
  const primeira = useRef(true);

  useEffect(() => {
    tourAtivoRef.current = tourAtivo;
  }, [tourAtivo]);

  useEffect(() => {
    document.title = tituloDaRota(pathname);
    const main = document.querySelector('main');
    if (main) {
      main.id = 'conteudo';
      main.tabIndex = -1;
      if (!primeira.current && !tourAtivoRef.current) main.focus({ preventScroll: true });
    }
    primeira.current = false;
  }, [pathname]);

  const pular = (e) => {
    e.preventDefault();
    const main = document.querySelector('main');
    if (main) {
      main.tabIndex = -1;
      main.focus();
      main.scrollIntoView();
    }
  };

  return (
      <a href="#conteudo" className="skip-link" onClick={pular}>
        Pular para o conteúdo
      </a>
  );
}

function App() {
  return (
      <TextSizeProvider>
        <UserProvider>
          <ProgressProvider>
            <BrowserRouter>
              <TourProvider>
                {/* Fora das <Routes> de propósito - precisa aparecer em
                  QUALQUER tela (login, boas-vindas, dashboard, lição),
                  não só nas internas. Ver comentário em
                  TextSizeControl.jsx. */}
                <RouteAcessibilidade />
                <TextSizeControl />
                <GlobalAchievementToast />

                <Routes>
                {/* Página inicial: decide entre boas-vindas (quem nunca
                  passou pelo onboarding), login (quem já passou mas
                  não tem sessão) ou dashboard (sessão ativa). Ver
                  pages/Entrada.jsx. */}
                <Route path="/"          element={<Entrada />} />

                {/* Login: acessível diretamente também (ex: link "Já tem
                  conta?" no fim do onboarding, ou favoritos antigos) */}
                <Route path="/login"     element={<Login />} />

                {/* Recuperação de senha com mensagem acolhedora */}
                <Route path="/recuperar-senha" element={<RecuperarSenha />} />

                {/* Destino do link do e-mail de recuperação: define a nova senha */}
                <Route path="/redefinir-senha" element={<RedefinirSenha />} />

                {/* Boas-vindas: apresentação da Ceci + diagnóstico inicial.
                  Acesso direto continua livre (ex: repetir o onboarding
                  de propósito), mas a entrada normal do app passa pela
                  raiz "/" acima, que só mostra essa tela pra quem ainda
                  não concluiu o onboarding. */}
                <Route path="/boas-vindas" element={<BoasVindas />} />

                {/* Cadastro: criação de nova conta */}
                <Route path="/cadastro"  element={<Cadastro />} />

                {/* Dashboard: visão geral do progresso do aluno */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Módulos: listagem dos módulos do currículo */}
                <Route path="/modulos"   element={<Modulos />} />

                {/* Conquistas: catálogo completo (desbloqueadas e não) */}
                <Route path="/conquistas" element={<Conquistas />} />

                {/* Perfil: dados básicos (editáveis) + resumo de
                  conquistas/streak. Já existia como item de
                  navegação na sidebar (AppLayout.jsx), sem rota. */}
                <Route path="/perfil" element={<Perfil />} />

                {/* Laboratório: área de prática livre e infinita (mouse/
                  teclado), fora da trilha de módulos - ver comentário
                  no topo de pages/Laboratorio.jsx. */}
                <Route path="/laboratorio" element={<Laboratorio />} />

                {/* Mini-módulo: estudo de uma lição específica */}
                {/* Ex: /mini-modulo/1-1  →  módulo 1, mini-módulo 1 */}
                <Route path="/mini-modulo/:miniModuloId" element={<MiniModulo />} />

                {/* Nova trilha adaptativa por habilidade (atrás de feature flag) */}
                <Route path="/trilha/:modulo" element={<LicaoHabilidade />} />
                <Route path="/trilha/:modulo/:licaoId" element={<LicaoHabilidade />} />

                <Route path="/sobre-nos" element={<SobreNos />} />

                {/* Páginas legais: públicas, sem login e sem "aceito". */}
                <Route path="/privacidade" element={<Privacidade />} />
                <Route path="/termos" element={<Termos />} />

                {/* Desafio de fim de Unidade: jogo mais difícil
                  (associação/quiz) que dá o veredito de domínio da
                  Unidade inteira. Ver data/unidades.js (campo
                  `checkpoint`) e pages/UnidadeCheckpoint.jsx. */}
                <Route path="/unidade/:unidadeId/checkpoint" element={<UnidadeCheckpoint />} />
                </Routes>
              </TourProvider>
            </BrowserRouter>
          </ProgressProvider>
        </UserProvider>
      </TextSizeProvider>
  );
}

export default App;