// TourProvider.jsx
// Estado global do tutorial guiado (TourGuiado).
// Fica acima das rotas em App.jsx para o tutorial poder navegar entre as guias
// (Início, Módulos, Conquistas, Laboratório e Meu perfil) mantendo o desfoque
// e o passo atual sem desmontar a cada troca de página.
//
// Também dispara automaticamente:
//   1) O tour completo na primeira visita ao /dashboard;
//   2) Um mini-tour pela tela interna do Laboratório na primeira vez que o
//      usuário entra no Laboratório após desbloquear algum jogo. Mesmo se ele
//      pular esse mini-tour, o botão "Ver tutorial" continua incluindo o jogo.

import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserContext } from './UserContext';
import { ProgressContext } from './ProgressContext';
import { TourContext } from './TourContext';
import { getPerfisAluno } from '../services/algorithmService';
import { obterStatusModosLaboratorio } from '../services/laboratorioService';
import { isAdmin } from '../utils/roles';
import { TourGuiado } from '../components/Tour/TourGuiado';
import {
  construirPassosTourCompleto,
  construirPassosTourLab,
  construirPassosTourPagina,
  ehModoComSeletor,
  escolherModoLabExemplo,
} from '../components/Tour/passosTour';

const ROTAS_COM_MENU = new Set(['/dashboard', '/modulos', '/conquistas', '/laboratorio', '/perfil']);
const ATRASO_FALLBACK_PERFIS_MS = 1500;

function chaveTourCompleto(userId) {
  return `ceci_tour_visto_${userId || 'convidado'}`;
}

function tourJaVisto(userId) {
  try {
    return localStorage.getItem(chaveTourCompleto(userId)) === '1';
  } catch {
    return true;
  }
}

function marcarTourVisto(userId) {
  try {
    localStorage.setItem(chaveTourCompleto(userId), '1');
  } catch {
    // sem armazenamento: apenas não persiste entre sessões
  }
}

function chaveTourLabJogo(userId) {
  return `ceci_tour_lab_jogo_visto_${userId || 'convidado'}`;
}

function tourLabJogoJaVisto(userId) {
  try {
    return localStorage.getItem(chaveTourLabJogo(userId)) === '1';
  } catch {
    return true;
  }
}

function marcarTourLabJogoVisto(userId) {
  try {
    localStorage.setItem(chaveTourLabJogo(userId), '1');
  } catch {
    // sem armazenamento: apenas não persiste entre sessões
  }
}

export function TourProvider({ children }) {
  const { user, initializing } = useContext(UserContext);
  const { progress } = useContext(ProgressContext) || {};
  const navigate = useNavigate();
  const location = useLocation();

  const userId = user?.id || null;
  const rotaAtual = `${location.pathname}${location.search}`;
  const emRotaComMenu = ROTAS_COM_MENU.has(location.pathname);

  const [sessao, setSessao] = useState(null);
  const [dispensadoCompletoUserId, setDispensadoCompletoUserId] = useState(null);
  const [dispensadoLabUserId, setDispensadoLabUserId] = useState(null);
  const [perfisEstado, setPerfisEstado] = useState({ userId: null, carregado: false, dados: null });

  const contadorIdRef = useRef(0);
  const ultimaRotaRef = useRef(location.pathname);

  // Carrega domínios do algoritmo adaptativo para saber com precisão quais jogos do Laboratório estão liberados
  useEffect(() => {
    const rotaAnterior = ultimaRotaRef.current;
    ultimaRotaRef.current = location.pathname;

    if (!userId || isAdmin(user) || !emRotaComMenu) return undefined;

    const veioDeAula = rotaAnterior.startsWith('/mini-modulo/') || rotaAnterior.startsWith('/unidade/');
    const precisaBuscar = perfisEstado.userId !== userId || veioDeAula || location.pathname === '/laboratorio';
    if (!precisaBuscar) return undefined;

    let ativo = true;
    getPerfisAluno(userId)
      .then((dados) => {
        if (ativo) setPerfisEstado({ userId, carregado: true, dados });
      })
      .catch(() => {
        if (ativo) setPerfisEstado((prev) => ({ userId, carregado: true, dados: prev.userId === userId ? prev.dados : null }));
      });

    return () => {
      ativo = false;
    };
  }, [user, userId, emRotaComMenu, location.pathname, perfisEstado.userId, progress?.totalPoints, progress?.achievements?.length]);

  const obterStatusLabAtual = useCallback(() => {
    const dados = perfisEstado.userId === userId ? perfisEstado.dados : null;
    return obterStatusModosLaboratorio({
      userId,
      user,
      dominiosPorUnidade: dados?.dominiosPorUnidade || {},
      origemPorUnidade: dados?.origemPorUnidade || {},
      miniModulosComAtividade: dados?.miniModulosComAtividade || [],
    });
  }, [userId, user, perfisEstado]);

  const abrirTourCompleto = useCallback(() => {
    const statusModos = obterStatusLabAtual();
    const modoLabExemplo = escolherModoLabExemplo(statusModos);
    const primeiroAcesso = !tourJaVisto(userId);
    contadorIdRef.current += 1;
    setSessao({
      id: contadorIdRef.current,
      tipo: 'completo',
      passos: construirPassosTourCompleto({
        modoLabExemplo,
        rotaOrigem: rotaAtual,
        larguraTela: window.innerWidth,
        primeiroAcesso,
      }),
      rotaOrigem: rotaAtual,
    });
  }, [obterStatusLabAtual, rotaAtual, userId]);

  const abrirTourPagina = useCallback((pagina, opcoes = {}) => {
    const statusModos = obterStatusLabAtual();
    const modoLabExemplo = escolherModoLabExemplo(statusModos);
    const rotaJogo = opcoes.modo ? `/laboratorio?modo=${opcoes.modo}` : rotaAtual;
    const noSeletor = opcoes.modo
      ? ehModoComSeletor(opcoes.modo) && !document.querySelector('[data-tour="lab-jogo"]')
      : false;

    const passos = construirPassosTourPagina({
      pagina,
      larguraTela: window.innerWidth,
      temJogoDesbloqueado: Boolean(modoLabExemplo),
      modo: opcoes.modo,
      rotaJogo,
      noSeletor,
    });

    if (!passos.length) return;

    contadorIdRef.current += 1;
    setSessao({
      id: contadorIdRef.current,
      tipo: 'pagina',
      passos,
      rotaOrigem: rotaAtual,
    });
  }, [obterStatusLabAtual, rotaAtual]);

  const aoPassarPasso = useCallback((passo) => {
    if (passo?.marcaLabVisto && userId) {
      marcarTourLabJogoVisto(userId);
      setDispensadoLabUserId(userId);
    }
  }, [userId]);

  const fecharTour = useCallback(() => {
    if (!sessao) return;
    if (sessao.tipo === 'completo') {
      marcarTourVisto(userId);
      if (userId) setDispensadoCompletoUserId(userId);
    } else if (sessao.tipo === 'labJogo') {
      marcarTourLabJogoVisto(userId);
      if (userId) setDispensadoLabUserId(userId);
    }
    const destino = sessao.rotaOrigem;
    setSessao(null);
    if (destino && destino !== rotaAtual) {
      navigate(destino);
    }
  }, [sessao, userId, rotaAtual, navigate]);

  // Abertura automática:
  // 1) Tour completo na primeira visita ao /dashboard
  // 2) Tour da tela interna do Laboratório quando algum jogo já está desbloqueado
  useEffect(() => {
    if (initializing || !userId || sessao || !emRotaComMenu) return undefined;

    const perfisProntos = isAdmin(user) || (perfisEstado.carregado && perfisEstado.userId === userId);

    const deveAbrirCompleto =
      location.pathname === '/dashboard'
      && dispensadoCompletoUserId !== userId
      && !tourJaVisto(userId);

    const deveAvaliarLab =
      location.pathname === '/laboratorio'
      && dispensadoLabUserId !== userId
      && !tourLabJogoJaVisto(userId);

    if (!deveAbrirCompleto && !deveAvaliarLab) return undefined;

    const iniciar = () => {
      const statusModos = obterStatusLabAtual();

      if (deveAbrirCompleto) {
        const modoLabExemplo = escolherModoLabExemplo(statusModos);
        contadorIdRef.current += 1;
        setSessao({
          id: contadorIdRef.current,
          tipo: 'completo',
          passos: construirPassosTourCompleto({
            modoLabExemplo,
            rotaOrigem: '/dashboard',
            larguraTela: window.innerWidth,
            primeiroAcesso: true,
          }),
          rotaOrigem: '/dashboard',
        });
        return;
      }

      if (deveAvaliarLab) {
        const params = new URLSearchParams(location.search);
        const modoUrl = params.get('modo');

        let modoAlvo;
        let noSeletor;
        if (modoUrl) {
          if (!statusModos[modoUrl]?.desbloqueado) return;
          modoAlvo = modoUrl;
          noSeletor = ehModoComSeletor(modoAlvo) && !document.querySelector('[data-tour="lab-jogo"]');
        } else {
          modoAlvo = escolherModoLabExemplo(statusModos);
          if (!modoAlvo) return;
          noSeletor = ehModoComSeletor(modoAlvo);
        }

        const origem = `${location.pathname}${location.search}`;
        contadorIdRef.current += 1;
        setSessao({
          id: contadorIdRef.current,
          tipo: 'labJogo',
          passos: construirPassosTourLab({ modo: modoAlvo, rotaOrigem: origem, noSeletor }),
          rotaOrigem: origem,
        });
      }
    };

    if (perfisProntos) {
      const id = requestAnimationFrame(iniciar);
      return () => cancelAnimationFrame(id);
    }

    const timer = setTimeout(iniciar, ATRASO_FALLBACK_PERFIS_MS);
    return () => clearTimeout(timer);
  }, [
    initializing,
    user,
    userId,
    sessao,
    emRotaComMenu,
    location.pathname,
    location.search,
    perfisEstado,
    dispensadoCompletoUserId,
    dispensadoLabUserId,
    obterStatusLabAtual,
  ]);

  const sessaoVisivel = userId && emRotaComMenu ? sessao : null;
  const tourAtivo = Boolean(sessaoVisivel);

  return (
    <TourContext.Provider value={{ tourAtivo, abrirTourCompleto, abrirTourPagina }}>
      {children}
      {sessaoVisivel && (
        <TourGuiado
          key={sessaoVisivel.id}
          passos={sessaoVisivel.passos}
          rotaAtual={rotaAtual}
          onNavegar={navigate}
          onPasso={aoPassarPasso}
          onFechar={fecharTour}
        />
      )}
    </TourContext.Provider>
  );
}
