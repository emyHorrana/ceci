// passosTour.js
// Roteiros do tutorial guiado (TourGuiado.jsx + TourContext.jsx).
//
// Cada passo aceita:
//   alvo              valor de data-tour do elemento destacado (null = centro)
//   rota              rota esperada (pathname + search) para este passo
//   titulo            título curto
//   texto             explicação em linguagem simples (1 ou 2 frases)
//   rotuloBotao       opcional; sobrescreve "Próximo" (ex.: "Começar")
//   marcaLabVisto     opcional; indica que o passo já apresentou o jogo do Laboratório
//   tipo              opcional; ex.: 'tamanho-texto' para seleção direta
//   obrigatorio       opcional; oculta "Próximo"/"Pular" até a interação
//   permitirCliqueAlvo opcional; libera cliques direto no elemento destacado
//   itens             opcional; lista [{ nome, desc }] para exibição organizada
//
// O tour completo adapta-se automaticamente conforme o usuário já tenha ou
// não algum jogo desbloqueado no Laboratório.

const ORDEM_EXEMPLO_LAB = ['mouse', 'arrastar', 'desenho', 'teclado', 'dedos'];
const MODOS_COM_SELETOR = new Set(['teclado', 'dedos']);

export function escolherModoLabExemplo(statusModos) {
  if (!statusModos) return null;
  return ORDEM_EXEMPLO_LAB.find((id) => statusModos[id]?.desbloqueado) || null;
}

export function ehModoComSeletor(modo) {
  return MODOS_COM_SELETOR.has(modo);
}

function passosInternosJogoLab({
  modo,
  rotaJogo,
  marcarComoVisto,
  noSeletor = ehModoComSeletor(modo),
}) {
  if (noSeletor) {
    return [
      {
        alvo: 'lab-selecao',
        rota: rotaJogo,
        titulo: 'Escolha antes de jogar',
        texto: 'Neste modo, você escolhe primeiro o nível ou o texto que quer praticar.',
        marcaLabVisto: marcarComoVisto,
      },
      {
        alvo: 'lab-placar',
        rota: rotaJogo,
        titulo: 'Seu placar',
        texto: 'Aqui aparecem seus acertos, o seu recorde e os pontos do Laboratório. Eles somam nos seus pontos do perfil.',
        marcaLabVisto: marcarComoVisto,
      },
    ];
  }

  if (modo === 'dedos') {
    return [
      {
        alvo: 'lab-enunciado',
        rota: rotaJogo,
        titulo: 'Progresso do texto',
        texto: 'Aqui no topo você acompanha quanto já digitou e quantos erros teve.',
        marcaLabVisto: marcarComoVisto,
      },
      {
        alvo: 'lab-placar',
        rota: rotaJogo,
        titulo: 'Seu placar',
        texto: 'Aqui aparecem seus textos concluídos, seu recorde de velocidade e os pontos do Laboratório.',
        marcaLabVisto: marcarComoVisto,
      },
      {
        alvo: 'lab-jogo',
        rota: rotaJogo,
        titulo: 'Área de digitação',
        texto: 'Copie o texto no seu ritmo e siga a dica de qual dedo usar logo abaixo.',
        marcaLabVisto: marcarComoVisto,
      },
      {
        alvo: 'lab-ceci',
        rota: rotaJogo,
        titulo: 'Apoio da Ceci',
        texto: 'Eu fico aqui do lado para comemorar com você ao concluir cada texto!',
        marcaLabVisto: marcarComoVisto,
      },
    ];
  }

  return [
    {
      alvo: 'lab-enunciado',
      rota: rotaJogo,
      titulo: 'O que fazer',
      texto: 'Aqui aparece o enunciado da rodada dizendo exatamente o que você precisa fazer.',
      marcaLabVisto: marcarComoVisto,
    },
    {
      alvo: 'lab-placar',
      rota: rotaJogo,
      titulo: 'Seu placar',
      texto: 'Aqui aparecem seus acertos, o seu recorde e os pontos do Laboratório. Eles somam nos seus pontos do perfil.',
      marcaLabVisto: marcarComoVisto,
    },
    {
      alvo: 'lab-jogo',
      rota: rotaJogo,
      titulo: 'Área do jogo',
      texto: 'É aqui dentro que você pratica no seu tempo, sem cronômetro e sem perder pontos se errar.',
      marcaLabVisto: marcarComoVisto,
    },
    {
      alvo: 'lab-ceci',
      rota: rotaJogo,
      titulo: 'Apoio da Ceci',
      texto: 'Eu fico aqui do lado para comemorar seus acertos e incentivar você.',
      marcaLabVisto: marcarComoVisto,
    },
  ];
}

function passosPaginaDashboard({ larguraTela = 1280 } = {}) {
  const mostrarPlacarInicio = larguraTela > 900;
  const passos = [
    {
      alvo: 'inicio-boas-vindas',
      rota: '/dashboard',
      titulo: 'Próxima aula',
      texto: 'Aqui fica o atalho para continuar de onde você parou. Clique no botão amarelo para ir direto à atividade.',
    },
  ];

  if (mostrarPlacarInicio) {
    passos.push({
      alvo: 'inicio-placar',
      rota: '/dashboard',
      titulo: 'Dias e pontos',
      texto: 'Aqui no alto você acompanha quantos dias seguidos estudou e quantos pontos já juntou.',
    });
  }

  passos.push(
    {
      alvo: 'inicio-meta',
      rota: '/dashboard',
      titulo: 'Meta diária',
      texto: 'Acompanhe quantos exercícios você já fez hoje. A barra vai enchendo a cada atividade.',
    },
    {
      alvo: 'inicio-trilha',
      rota: '/dashboard',
      titulo: 'Trilha de aprendizagem',
      texto: 'Este é o seu mapa de lições. Cada bolinha é uma aula, e o botão marcado com "JOGAR" mostra o próximo passo recomendado.',
    },
  );

  return passos;
}

function passosPaginaModulos() {
  return [
    {
      alvo: 'modulos-disponivel',
      rota: '/modulos',
      titulo: 'Módulos disponíveis',
      texto: 'Cada cartão mostra quantas aulas tem e o seu progresso. Clique em "Continuar" para estudar.',
    },
    {
      alvo: 'modulos-bloqueado',
      rota: '/modulos',
      titulo: 'Próximos módulos',
      texto: 'Os cartões com cadeado serão liberados conforme novos conteúdos ficarem disponíveis.',
    },
  ];
}

function passosPaginaConquistas({ larguraTela = 1280 } = {}) {
  const mostrarTotalConquistas = larguraTela > 768;
  const passos = [];

  if (mostrarTotalConquistas) {
    passos.push({
      alvo: 'conquistas-total',
      rota: '/conquistas',
      titulo: 'Total de conquistas',
      texto: 'Aqui você vê quantas conquistas já ganhou de todas que existem na plataforma.',
    });
  }

  passos.push({
    alvo: 'conquistas-grupo',
    rota: '/conquistas',
    titulo: 'Seus prêmios',
    texto: 'As conquistas são separadas por tipo, mostrando as que você já ganhou e as que ainda têm cadeado com o que fazer para liberar.',
  });

  return passos;
}

function passosPaginaLaboratorioHub({ temJogoDesbloqueado = false } = {}) {
  return [
    {
      alvo: 'lab-jogos',
      rota: '/laboratorio',
      titulo: 'Os jogos do Laboratório',
      texto: temJogoDesbloqueado
        ? 'Aqui ficam todos os jogos para praticar. Os liberados já têm o botão "Jogar", e os bloqueados mostram qual aula fazer para liberar.'
        : 'Estes jogos estarão disponíveis aqui no futuro! Por enquanto estão bloqueados e mostram qual aula você precisa fazer para liberar cada um.',
    },
  ];
}

function passosPaginaPerfil() {
  return [
    {
      alvo: 'perfil-dados',
      rota: '/perfil',
      titulo: 'Seus dados',
      texto: 'Aqui ficam seu nome e e-mail. Quando quiser mudar seu nome, clique em "Editar dados".',
    },
    {
      alvo: 'perfil-resumo',
      rota: '/perfil',
      titulo: 'Seu resumo',
      texto: 'Veja quantos dias seguidos você estudou, seus pontos totais e quantas conquistas já ganhou.',
    },
    {
      alvo: 'perfil-dominio',
      rota: '/perfil',
      titulo: 'Domínio por assunto',
      texto: 'Conforme você avança nas aulas, aparece aqui o quanto já domina cada assunto e o que vale revisar.',
    },
    {
      alvo: 'perfil-privacidade',
      rota: '/perfil',
      titulo: 'Seus dados e privacidade',
      texto: 'Os seus dados são seus: aqui você pode baixar uma cópia de tudo ou excluir sua conta quando quiser.',
    },
  ];
}

export function construirPassosTourPagina({
  pagina,
  larguraTela = 1280,
  temJogoDesbloqueado = false,
  modo = null,
  rotaJogo = '/laboratorio',
  noSeletor = false,
} = {}) {
  switch (pagina) {
    case 'dashboard':
      return passosPaginaDashboard({ larguraTela });
    case 'modulos':
      return passosPaginaModulos();
    case 'conquistas':
      return passosPaginaConquistas({ larguraTela });
    case 'laboratorio':
      return passosPaginaLaboratorioHub({ temJogoDesbloqueado });
    case 'laboratorio-jogo':
      return modo
        ? passosInternosJogoLab({
            modo,
            rotaJogo,
            marcarComoVisto: true,
            noSeletor,
          })
        : [];
    case 'perfil':
      return passosPaginaPerfil();
    default:
      return [];
  }
}

export function construirPassosTourCompleto({
  modoLabExemplo = null,
  rotaOrigem = '/dashboard',
  larguraTela = 1280,
  primeiroAcesso = false,
} = {}) {
  const rotaLab = modoLabExemplo ? `/laboratorio?modo=${modoLabExemplo}` : '/laboratorio';

  const passos = primeiroAcesso
    ? [
        {
          alvo: 'tamanho-texto',
          rota: rotaOrigem,
          tipo: 'tamanho-texto',
          obrigatorio: true,
          permitirCliqueAlvo: true,
          titulo: 'Oi, eu sou a Ceci!',
          texto: 'Antes de começarmos, vamos ajustar o tamanho das letras. Clique em cada opção para ver como fica e deixe marcada a mais confortável para ler. Depois, clique em "Continuar". Dá para mudar aqui em cima quando quiser.',
        },
        {
          alvo: 'inicio',
          rota: rotaOrigem,
          titulo: 'Início',
          texto: 'Agora vou mostrar onde fica cada coisa no site. Aqui no menu fica o Início: seu painel principal para ver como está indo.',
        },
      ]
    : [
        {
          alvo: null,
          rota: rotaOrigem,
          titulo: 'Oi, eu sou a Ceci!',
          texto: 'Vou mostrar rapidinho onde fica cada coisa no site e o que você encontra dentro de cada aba.',
          rotuloBotao: 'Começar',
        },
        {
          alvo: 'tamanho-texto',
          rota: rotaOrigem,
          titulo: 'Tamanho do texto',
          texto: 'Aqui no topo você pode aumentar ou diminuir as letras do site sempre que precisar.',
        },
        {
          alvo: 'inicio',
          rota: rotaOrigem,
          titulo: 'Início',
          texto: 'Seu painel: mostra como você está indo e qual é o próximo passo.',
        },
      ];

  passos.push(
    ...passosPaginaDashboard({ larguraTela }),
    {
      alvo: 'modulos',
      rota: '/dashboard',
      titulo: 'Módulos',
      texto: 'Aqui ficam todas as lições, organizadas por assunto. Comece pelo primeiro módulo e vá no seu ritmo.',
    },
    ...passosPaginaModulos(),
    {
      alvo: 'conquistas',
      rota: '/modulos',
      titulo: 'Conquistas',
      texto: 'Prêmios que você ganha conforme aprende. Dá para ver tudo o que já conquistou.',
    },
    ...passosPaginaConquistas({ larguraTela }),
    {
      alvo: 'laboratorio',
      rota: '/conquistas',
      titulo: 'Laboratório',
      texto: 'Jogos para treinar mouse e teclado, sem pressa. Eles são liberados conforme você faz as aulas.',
    },
    ...passosPaginaLaboratorioHub({ temJogoDesbloqueado: Boolean(modoLabExemplo) }),
  );

  if (modoLabExemplo) {
    passos.push(
      ...passosInternosJogoLab({
        modo: modoLabExemplo,
        rotaJogo: rotaLab,
        marcarComoVisto: true,
      }),
    );
  }

  passos.push(
    {
      alvo: 'perfil',
      rota: rotaLab,
      titulo: 'Meu perfil',
      texto: 'Seus dados, seus pontos e suas configurações ficam aqui.',
    },
    ...passosPaginaPerfil(),
    {
      alvo: 'rodape',
      rota: '/perfil',
      titulo: 'Mais informações no rodapé',
      texto: 'Ao descer até o final de qualquer guia, você encontra o rodapé com mais informações sobre o site:',
      itens: [
        { nome: 'Depoimentos', desc: 'teremos em breve.' },
        { nome: 'Mais sobre o Cas@Viva', desc: 'leva ao site do programa que inspirou o nosso projeto.' },
        { nome: 'Sobre a Fetin', desc: 'leva à feira de oportunidade onde inscrevemos, apresentamos e inclusive fomos premiadas.' },
      ],
    },
    {
      alvo: 'rodape',
      rota: '/perfil',
      titulo: 'Outros links do rodapé',
      texto: 'E logo ao lado no rodapé você também pode conferir:',
      itens: [
        { nome: 'Tema Fetin 2026', desc: 'conta qual era o tema da feira tecnológica no ano em que lançamos o site.' },
        { nome: 'Sobre nós', desc: 'conta o papel de cada uma das envolvidas no projeto.' },
        { nome: 'Privacidade e Termos', desc: 'esclarece como tratamos os dados de cada usuário.' },
      ],
    },
    {
      alvo: 'ver-tutorial',
      rota: '/perfil',
      titulo: 'Rever o tutorial',
      texto: 'Esqueceu onde fica alguma coisa? Você pode clicar em "Ver tutorial" quantas vezes quiser para rever este passeio.',
    },
    {
      alvo: 'ajuda-pagina',
      rota: '/perfil',
      titulo: 'Ajuda em cada página',
      texto: 'Se quiser rever só uma tela específica sem passar pelo tutorial inteiro, clique no botão "Ajuda da página" no alto de qualquer página.',
    },
    {
      alvo: 'sair',
      rota: '/perfil',
      titulo: 'Sair da sua conta',
      texto: 'Se estiver em um computador de uso público (de outra pessoa, de uma biblioteca ou de uma instituição, por exemplo) clique sempre em "Sair" ao terminar, para que sua conta não fique disponível para outras pessoas utilizarem.',
    },
    {
      alvo: null,
      rota: '/perfil',
      titulo: 'Tudo pronto!',
      texto: 'Agora você já conhece todo o site. Sempre que precisar, clique em "Ajuda da página" no alto da tela ou em "Ver tutorial" no menu. Bom aprendizado!',
    },
  );

  return passos;
}

export function construirPassosTourLab({ modo, rotaOrigem = '/laboratorio', noSeletor = false } = {}) {
  const rotaJogo = `/laboratorio?modo=${modo}`;
  const passosInternos = passosInternosJogoLab({
    modo,
    rotaJogo,
    marcarComoVisto: true,
    noSeletor,
  });

  return [
    {
      alvo: null,
      rota: rotaOrigem,
      titulo: 'Novo jogo no Laboratório!',
      texto: 'Você desbloqueou um treino livre para praticar no seu ritmo! Quer conhecer rapidinho como esta tela funciona por dentro?',
      rotuloBotao: 'Começar',
    },
    ...passosInternos,
    {
      alvo: null,
      rota: rotaJogo,
      titulo: 'Tudo pronto para jogar!',
      texto: rotaOrigem === rotaJogo
        ? 'Agora é só tentar no seu ritmo. Você também pode rever este passo a passo clicando em "Ver tutorial" no menu.'
        : 'Você já conhece como um jogo funciona por dentro! Escolha um jogo liberado e pratique no seu ritmo.',
    },
  ];
}
