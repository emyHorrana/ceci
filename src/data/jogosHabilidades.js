// src/data/jogosHabilidades.js
// Mapeia os jogos e demonstrações JÁ EXISTENTES (trazidos da trilha antiga em
// `src/data/modulos.js`) para as lições da nova estrutura baseada em habilidades.
//
// Objetivo:
// - Reaproveitar imediatamente o que já está pronto (`MouseGame`,
//   `MouseDemonstracaoGame`, `ClicarAlvoGame`, `ScrollAteUmPontoGame`,
//   `ArrastarSoltarGame`, `SelecionarArrastandoGame`, `AlvoMovelGame`) junto ao
//   conteúdo teórico novo.
// - Lições que NÃO estão listadas aqui continuam no fallback (`QuizGame` ou
//   `ChecklistConfirmacaoGame`), deixando explícito o que ainda é TODO.

import { MouseGame } from '../components/Game/games/MouseGame';
import { MouseDemonstracaoGame } from '../components/Game/games/MouseDemonstracaoGame';
import { ClicarAlvoGame } from '../components/Game/games/ClicarAlvoGame';
import { ScrollAteUmPontoGame } from '../components/Game/games/ScrollAteUmPontoGame';
import { ArrastarSoltarGame } from '../components/Game/games/ArrastarSoltarGame';
import { SelecionarArrastandoGame } from '../components/Game/games/SelecionarArrastandoGame';
import { AlvoMovelGame } from '../components/Game/games/AlvoMovelGame';
import { PressionarTeclaGame } from '../components/Game/games/PressionarTeclaGame';
import { PressionarLetraGame } from '../components/Game/games/PressionarLetraGame';
import { TeclaCaractereGame } from '../components/Game/games/TeclaCaractereGame';
import { DigitarTextoGame } from '../components/Game/games/DigitarTextoGame';
import { AtalhoTecladoGame } from '../components/Game/games/AtalhoTecladoGame';
import { MonitorEGabineteGame } from '../components/Game/games/MonitorEGabineteGame';
import { PortaTraseiraGame } from '../components/Game/games/PortaTraseiraGame';
import { AjustarVolumeGame } from '../components/Game/games/AjustarVolumeGame';
import { FoneGame } from '../components/Game/games/FoneGame';
import { WebcamLuzGame } from '../components/Game/games/WebcamLuzGame';
import { IdentificarCaboGame } from '../components/Game/games/IdentificarCaboGame';

const iconeExplorador = '/imagens/explorador.png';
const iconeLixeira = '/imagens/lixeira.png';
const iconeGoogle = '/imagens/google.png';
const iconeFundo = '/imagens/fundo.png';

export const JOGOS_HABILIDADES = {
  mouse: MouseGame,
  'mouse-demonstracao': MouseDemonstracaoGame,
  clicar: ClicarAlvoGame,
  scroll: ScrollAteUmPontoGame,
  arrastar: ArrastarSoltarGame,
  'selecionar-arrastando': SelecionarArrastandoGame,
  'alvo-movel': AlvoMovelGame,
  pressionar: PressionarTeclaGame,
  'pressionar-letra': PressionarLetraGame,
  'tecla-caractere': TeclaCaractereGame,
  digitar: DigitarTextoGame,
  atalho: AtalhoTecladoGame,
  'monitor-gabinete': MonitorEGabineteGame,
  'porta-traseira': PortaTraseiraGame,
  volume: AjustarVolumeGame,
  fone: FoneGame,
  'webcam-luz': WebcamLuzGame,
  'identificar-cabo': IdentificarCaboGame,
};

/**
 * Atividades reaproveitadas da trilha antiga, indexadas pelo ID da lição.
 * Cada entrada pode definir:
 *  - `demonstracao`: { titulo, instructions, jogo, jogoProps }
 *  - `pratica`:      { titulo, instructions, jogo, jogoProps }
 *
 * TODO (próximas mecânicas):
 * - Simulações de interface (menus com submenus, janelas, barra de tarefas,
 *   explorador de arquivos, formulários, copiar/colar).
 * - Exploração livre (rastro do cursor) e minigames de trajeto guiado.
 * - Variações específicas de `ClicarAlvoGame` (só passar / hover, tamanho
 *   variável com permanência, clique com tecla modificadora Ctrl/Shift).
 */
export const ATIVIDADES_POR_LICAO = {
  // --- Identificação de partes e botões do mouse (1-1 antigo) ---
  'mouse-d01.1': {
    demonstracao: {
      titulo: 'Demonstração: Conhecendo os comandos do mouse',
      instructions:
        'Experimente clicar com o botão ESQUERDO, com o botão DIREITO e girar a rodinha (scroll) na área abaixo.',
      jogo: 'mouse-demonstracao',
      jogoProps: { acao: 'todas' },
    },
    pratica: {
      titulo: 'Identificando a roda (scroll)',
      instructions: 'Clique na roda (scroll) do mouse na imagem abaixo.',
      jogo: 'mouse',
      jogoProps: { alvoCorreto: 'roda' },
    },
  },
  'mouse-d02.1': {
    demonstracao: {
      titulo: 'Demonstração: O botão esquerdo',
      instructions: 'Clique em qualquer lugar da área abaixo com o botão ESQUERDO do seu mouse.',
      jogo: 'mouse-demonstracao',
      jogoProps: { acao: 'esquerdo' },
    },
    pratica: {
      titulo: 'Identificando o botão esquerdo',
      instructions: 'Clique no botão ESQUERDO do mouse na imagem abaixo.',
      jogo: 'mouse',
      jogoProps: { alvoCorreto: 'esquerdo' },
    },
  },
  'mouse-d02.2': {
    demonstracao: {
      titulo: 'Demonstração: O botão direito',
      instructions: 'Clique em qualquer lugar da área abaixo com o botão DIREITO do seu mouse.',
      jogo: 'mouse-demonstracao',
      jogoProps: { acao: 'direito' },
    },
    pratica: {
      titulo: 'Prática: Opções com botão direito',
      instructions: 'Clique com o botão DIREITO do mouse sobre o arquivo para ver as opções extras.',
      jogo: 'clicar',
      jogoProps: {
        tipoClique: 'direito',
        alvos: [{ id: 'doc', label: '📄 Meus Documentos.docx', correto: true }],
      },
    },
  },
  'mouse-d02.4': {
    demonstracao: {
      titulo: 'Demonstração: A roda (scroll)',
      instructions: 'Gire a rodinha (scroll) do seu mouse para cima ou para baixo.',
      jogo: 'mouse-demonstracao',
      jogoProps: { acao: 'scroll' },
    },
    pratica: {
      titulo: 'Identificando a roda (scroll)',
      instructions: 'Clique na roda (scroll) do mouse na imagem abaixo.',
      jogo: 'mouse',
      jogoProps: { alvoCorreto: 'roda' },
    },
  },

  // --- Movimento do cursor, clique simples e precisão (1-2 e 1-6 antigos) ---
  'mouse-d05.1': {
    pratica: {
      titulo: 'Agora é sua vez!',
      instructions: 'Encontre o cursor e clique no botão abaixo com o botão esquerdo do mouse.',
      jogo: 'clicar',
      jogoProps: {
        alvos: [{ id: 'aqui', label: '👆 Clique aqui', correto: true }],
      },
    },
  },
  'mouse-d05.6': {
    pratica: {
      titulo: 'Com mais opções na tela',
      instructions: 'Clique só na opção certa, sem pressa.',
      jogo: 'clicar',
      jogoProps: {
        layout: 'grade',
        alvos: [
          { id: 'errado1', label: '👆 Não é aqui', correto: false },
          { id: 'errado2', label: '👆 Também não', correto: false },
          { id: 'certo', label: '👆 Clique aqui', correto: true },
          { id: 'errado3', label: '👆 Nem aqui', correto: false },
        ],
      },
    },
  },
  'mouse-d06.1': {
    pratica: {
      titulo: 'Prática: Mira e precisão em grade',
      instructions: 'Clique com precisão apenas no ícone do "Navegador" entre os vários programas.',
      jogo: 'clicar',
      jogoProps: {
        layout: 'grade',
        alvos: [
          { id: 'calculadora', label: '🔢 Calculadora', correto: false },
          { id: 'navegador', label: '🌐 Navegador', correto: true },
          { id: 'relogio', label: '⏰ Relógio', correto: false },
          { id: 'notas', label: '📝 Bloco de notas', correto: false },
          { id: 'lixeira', label: '🗑️ Lixeira', correto: false },
          { id: 'painel', label: '⚙️ Configurações', correto: false },
        ],
      },
    },
  },
  'mouse-d06.4': {
    pratica: {
      titulo: 'Prática: Fechar janela (botão pequeno)',
      instructions: 'Com calma e precisão, clique no botão de fechar (✕).',
      jogo: 'clicar',
      jogoProps: {
        layout: 'linha',
        alvos: [
          { id: 'minimizar', label: '— Minimizar', correto: false },
          { id: 'maximizar', label: '□ Maximizar', correto: false },
          { id: 'fechar', label: '✕ Fechar janela', correto: true },
        ],
      },
    },
  },
  'mouse-d06.6': {
    pratica: {
      titulo: 'Desafio: Coordenação com alvo móvel',
      instructions: 'Acompanhe o alvo com o cursor e clique nele quando conseguir alcançá-lo.',
      jogo: 'alvo-movel',
      jogoProps: { velocidade: 35 },
    },
  },
  'mouse-d07.1': {
    pratica: {
      titulo: 'Seu primeiro clique',
      instructions: 'Clique no botão abaixo com o botão esquerdo do mouse.',
      jogo: 'clicar',
      jogoProps: {
        alvos: [{ id: 'aqui', label: '👆 Clique aqui', correto: true }],
      },
    },
  },
  'mouse-d07.4': {
    pratica: {
      titulo: 'Prática: Selecionar com botão esquerdo',
      instructions: 'Clique com o botão ESQUERDO do mouse no ícone do aplicativo "Fotos" para selecioná-lo.',
      jogo: 'clicar',
      jogoProps: {
        tipoClique: 'esquerdo',
        layout: 'grade',
        alvos: [
          { id: 'musica', label: '🎵 Músicas', correto: false },
          { id: 'fotos', label: '🖼️ Fotos', correto: true },
          { id: 'calculadora', label: '🔢 Calculadora', correto: false },
        ],
      },
    },
  },
  'mouse-d07.5': {
    pratica: {
      titulo: 'Mais uma vez, com atenção',
      instructions: 'Dessa vez tem mais de uma opção na tela — clique só na certa.',
      jogo: 'clicar',
      jogoProps: {
        layout: 'grade',
        alvos: [
          { id: 'errado', label: '👆 Não é aqui', correto: false },
          { id: 'certo', label: '👆 Clique aqui', correto: true },
        ],
      },
    },
  },

  // --- Duplo clique (1-3 antigo) ---
  'mouse-d08.1': {
    pratica: {
      titulo: 'Pratique o duplo clique',
      instructions: 'Dê um duplo clique (dois cliques rápidos, sem mover o mouse) no ícone do Google para abri-lo.',
      jogo: 'clicar',
      jogoProps: {
        duploClique: true,
        fundo: iconeFundo,
        alvos: [{ id: 'google', label: 'Google', icone: iconeGoogle, correto: true }],
      },
    },
  },
  'mouse-d08.3': {
    pratica: {
      titulo: 'Duplo clique no ícone certo',
      instructions: 'Dê um duplo clique só no ícone do Google — não no Explorador de Arquivos ao lado.',
      jogo: 'clicar',
      jogoProps: {
        duploClique: true,
        layout: 'grade',
        fundo: iconeFundo,
        alvos: [
          { id: 'explorador', label: 'Explorador de Arquivos', icone: iconeExplorador, correto: false },
          { id: 'google', label: 'Google', icone: iconeGoogle, correto: true },
        ],
      },
    },
  },

  // --- Clique direito e menu de contexto (1-1 antigo) ---
  'mouse-d09.1': {
    pratica: {
      titulo: 'Prática: Opções com botão direito',
      instructions: 'Clique com o botão DIREITO do mouse sobre o arquivo para ver as opções extras.',
      jogo: 'clicar',
      jogoProps: {
        tipoClique: 'direito',
        alvos: [{ id: 'doc', label: '📄 Meus Documentos.docx', correto: true }],
      },
    },
  },
  'mouse-d09.4': {
    pratica: {
      titulo: 'Prática: Abrindo um documento',
      instructions:
        'Clique com o botão DIREITO no arquivo para abrir o menu e depois clique com o botão ESQUERDO na opção "Abrir".',
      jogo: 'clicar',
      jogoProps: {
        alvos: [{ id: 'arquivo', label: '📄 Relatório.pdf', correto: true }],
        menuContexto: {
          instrucaoMenu: 'Escolha a ação desejada com o botão esquerdo:',
          opcoes: [
            { id: 'abrir', label: 'Abrir', correto: true },
            { id: 'renomear', label: 'Renomear', correto: false },
            { id: 'excluir', label: 'Excluir', correto: false },
          ],
        },
      },
    },
  },

  // --- Scroll (1-4 antigo) ---
  'mouse-d12.1': {
    demonstracao: {
      titulo: 'Demonstração: A roda (scroll)',
      instructions: 'Gire a rodinha (scroll) do seu mouse para cima ou para baixo.',
      jogo: 'mouse-demonstracao',
      jogoProps: { acao: 'scroll' },
    },
    pratica: {
      titulo: 'Primeiro contato com o scroll',
      instructions: 'Role a área abaixo até parar em qualquer ponto dentro da faixa marcada — ela é bem larga.',
      jogo: 'scroll',
      jogoProps: { zonaAlvo: { inicio: 20, fim: 80 } },
    },
  },
  'mouse-d12.4': {
    pratica: {
      titulo: 'Pratique o scroll para baixo',
      instructions: 'Role a área abaixo (com a rodinha do mouse) até parar dentro da faixa marcada no meio.',
      jogo: 'scroll',
      jogoProps: { zonaAlvo: { inicio: 45, fim: 55 } },
    },
  },
  'mouse-d12.6': {
    pratica: {
      titulo: 'Pratique o scroll com precisão',
      instructions: 'Role com mais calma até parar exatamente na faixa mais estreita abaixo.',
      jogo: 'scroll',
      jogoProps: { zonaAlvo: { inicio: 70, fim: 76 }, alturaConteudoPx: 1200 },
    },
  },

  // --- Selecionar arrastando (1-5 antigo) ---
  'mouse-d13.3': {
    pratica: {
      titulo: 'Selecione o trecho certo',
      instructions: 'Arraste sobre as palavras "computador está lento" para selecioná-las.',
      jogo: 'selecionar-arrastando',
      jogoProps: {
        modo: 'texto',
        itens: [
          { id: 'hoje', rotulo: 'Hoje', alvoSelecao: false },
          { id: 'o', rotulo: 'o', alvoSelecao: false },
          { id: 'computador', rotulo: 'computador', alvoSelecao: true },
          { id: 'esta', rotulo: 'está', alvoSelecao: true },
          { id: 'lento', rotulo: 'lento', alvoSelecao: true },
        ],
      },
    },
  },
  'mouse-d13.6': {
    pratica: {
      titulo: 'Selecione as fotos',
      instructions: 'Arraste sobre as 3 fotos (sem incluir os documentos) para selecioná-las todas de uma vez.',
      jogo: 'selecionar-arrastando',
      jogoProps: {
        modo: 'arquivos',
        itens: [
          { id: 'doc1', rotulo: '📄 Documento', alvoSelecao: false },
          { id: 'foto1', rotulo: '🖼️ Foto', alvoSelecao: true },
          { id: 'foto2', rotulo: '🖼️ Foto', alvoSelecao: true },
          { id: 'foto3', rotulo: '🖼️ Foto', alvoSelecao: true },
          { id: 'doc2', rotulo: '📄 Documento', alvoSelecao: false },
        ],
      },
    },
  },

  // --- Arrastar e soltar (1-5 antigo) ---
  'mouse-d10.5': {
    pratica: {
      titulo: 'Pratique arrastar e soltar',
      instructions: 'Arraste o documento abaixo até a pasta do Explorador de Arquivos.',
      jogo: 'arrastar',
      jogoProps: {
        fundo: iconeFundo,
        item: { id: 'documento', label: '📄 Documento' },
        zonas: [{ id: 'pasta', label: 'Explorador de Arquivos', icone: iconeExplorador, correta: true }],
      },
    },
  },
  'mouse-d14.1': {
    pratica: {
      titulo: 'Pratique arrastar até a lixeira',
      instructions: 'Arraste a foto até a lixeira, para apagá-la.',
      jogo: 'arrastar',
      jogoProps: {
        fundo: iconeFundo,
        item: { id: 'foto', label: '🖼️ Foto' },
        zonas: [{ id: 'lixeira', label: 'Lixeira', icone: iconeLixeira, correta: true }],
      },
    },
  },
  'mouse-d14.3': {
    pratica: {
      titulo: 'Com atenção: tem duas opções agora',
      instructions: 'Arraste a música até a lixeira — repare que agora tem mais de um lugar na tela.',
      jogo: 'arrastar',
      jogoProps: {
        fundo: iconeFundo,
        item: { id: 'musica', label: '🎵 Música' },
        zonas: [
          { id: 'pasta', label: 'Explorador de Arquivos', icone: iconeExplorador, correta: false },
          { id: 'lixeira', label: 'Lixeira', icone: iconeLixeira, correta: true },
        ],
      },
    },
  },

  // --- Janelas (1-6 antigo) ---
  'mouse-d15.1': {
    pratica: {
      titulo: 'Prática: Fechar janela',
      instructions: 'Com calma e precisão, clique no botão de fechar (✕) da janela.',
      jogo: 'clicar',
      jogoProps: {
        layout: 'linha',
        alvos: [
          { id: 'minimizar', label: '— Minimizar', correto: false },
          { id: 'maximizar', label: '□ Maximizar', correto: false },
          { id: 'fechar', label: '✕ Fechar janela', correto: true },
        ],
      },
    },
  },

  // =========================================================================
  // MÓDULO TECLADO — reaproveitamento de componentes existentes
  //
  // TODO (jogos teclado):
  // - Criar/adaptar atividades interativas específicas para as demais lições de
  //   teclado (ex.: mapa visual das 4 áreas do teclado, foco de campo/cursor de
  //   texto, navegação com Tab entre campos, teclas F1–F12, simulação de
  //   digitação de senha com olho de visualização, texto fluente com
  //   DigitacaoTextoGame e ajustes de acessibilidade).
  // - Lições sem entrada abaixo usam automaticamente o fallback
  //   (ChecklistConfirmacaoGame / QuizGame) até receberem mecânica dedicada.
  // =========================================================================
  'teclado-t02.4': {
    pratica: {
      titulo: 'Prática: Barra de espaço',
      instructions: 'Encontre e aperte a barra de espaço no seu teclado.',
      jogo: 'pressionar',
      jogoProps: { tecla: 'espaco' },
    },
  },
  'teclado-t02.6': {
    pratica: {
      titulo: 'Prática: Tecla de seta',
      instructions: 'Encontre e aperte a seta para a direita no seu teclado.',
      jogo: 'pressionar',
      jogoProps: { tecla: 'seta-direita' },
    },
  },
  'teclado-t03.4': {
    pratica: {
      titulo: 'Prática: Letra minúscula',
      instructions: 'Digite a letra "a" minúscula.',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: 'a', dica: 'Aperte a tecla A sozinha, sem segurar Shift.' },
    },
  },
  'teclado-t03.5': {
    pratica: {
      titulo: 'Prática: Segundo símbolo da tecla',
      instructions: 'Digite o símbolo @ usando o Shift.',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: '@', dica: 'Segure Shift e aperte o número 2.' },
    },
  },
  'teclado-t05.1': {
    pratica: {
      titulo: 'Prática: Posição de descanso',
      instructions: 'Use o dedo indicador esquerdo para apertar a tecla F.',
      jogo: 'pressionar-letra',
      jogoProps: { letra: 'f', dedo: 'indicador esquerdo (sinta o relevo)' },
    },
  },
  'teclado-t06.1': {
    pratica: {
      titulo: 'Prática: Primeira sílaba',
      instructions: 'Digite a sílaba indicada abaixo e confirme.',
      jogo: 'digitar',
      jogoProps: {
        label: 'Digite a sílaba "ba"',
        placeholder: 'Digite aqui',
        validar: (valor) => valor.toLowerCase() === 'ba',
        mensagemErro: 'Confira se digitou exatamente "ba".',
      },
    },
  },
  'teclado-t06.4': {
    pratica: {
      titulo: 'Prática: Primeira palavra',
      instructions: 'Digite a palavra abaixo com calma.',
      jogo: 'digitar',
      jogoProps: {
        label: 'Digite a palavra "casa"',
        placeholder: 'Digite aqui',
        validar: (valor) => valor.toLowerCase() === 'casa',
        mensagemErro: 'Confira as letras da palavra "casa".',
      },
    },
  },
  'teclado-t06.6': {
    pratica: {
      titulo: 'Prática: Espaço entre palavras',
      instructions: 'Digite duas palavras separadas por um espaço.',
      jogo: 'digitar',
      jogoProps: {
        label: 'Digite "bom dia"',
        placeholder: 'Digite aqui',
        validar: (valor) => valor.toLowerCase() === 'bom dia',
        mensagemErro: 'Lembre-se do espaço entre "bom" e "dia".',
      },
    },
  },
  'teclado-t07.1': {
    pratica: {
      titulo: 'Prática: Maiúscula com Shift',
      instructions: 'Digite a letra A maiúscula segurando Shift.',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: 'A', dica: 'Segure Shift e aperte a tecla A.' },
    },
  },
  'teclado-t07.4': {
    pratica: {
      titulo: 'Prática: Caps Lock',
      instructions: 'Encontre e aperte a tecla Caps Lock.',
      jogo: 'pressionar',
      jogoProps: { tecla: 'capslock' },
    },
  },
  'teclado-t08.1': {
    pratica: {
      titulo: 'Prática: Ponto final',
      instructions: 'Digite o ponto final (.).',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: '.', dica: 'Aperte a tecla do ponto final.' },
    },
  },
  'teclado-t08.2': {
    pratica: {
      titulo: 'Prática: Ponto de interrogação',
      instructions: 'Digite o ponto de interrogação (?).',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: '?', dica: 'Segure Shift e aperte a tecla com o desenho ?.' },
    },
  },
  'teclado-t09.1': {
    pratica: {
      titulo: 'Prática: Acento agudo',
      instructions: 'Digite a letra "á" com acento agudo.',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: 'á', dica: 'Aperte o acento agudo (´), solte e depois aperte a letra a.' },
    },
  },
  'teclado-t09.3': {
    pratica: {
      titulo: 'Prática: Til (~)',
      instructions: 'Digite a letra "ã" usando o til.',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: 'ã', dica: 'Aperte o til (~), solte e depois aperte a letra a.' },
    },
  },
  'teclado-t09.5': {
    pratica: {
      titulo: 'Prática: Cedilha (ç)',
      instructions: 'Digite a letra "ç".',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: 'ç', dica: 'Aperte diretamente a tecla Ç.' },
    },
  },
  'teclado-t10.1': {
    pratica: {
      titulo: 'Prática: Endereço de e-mail',
      instructions: 'Digite um endereço de e-mail de exemplo.',
      jogo: 'digitar',
      jogoProps: {
        label: 'Digite um e-mail (ex.: maria@email.com)',
        placeholder: 'nome@exemplo.com',
        tipo: 'email',
        validar: (valor) => /\S+@\S+\.\S+/.test(valor),
        mensagemErro: 'Confira se o e-mail tem @ e um ponto depois (ex.: maria@email.com).',
      },
    },
  },
  'teclado-t11.1': {
    pratica: {
      titulo: 'Prática: Número na fileira de cima',
      instructions: 'Digite o número 5.',
      jogo: 'tecla-caractere',
      jogoProps: { alvo: '5', dica: 'Aperte o número 5 na fileira acima das letras.' },
    },
  },
  'teclado-t13.1': {
    pratica: {
      titulo: 'Prática: Mudar de linha com Enter',
      instructions: 'Encontre e aperte a tecla Enter.',
      jogo: 'pressionar',
      jogoProps: { tecla: 'enter' },
    },
  },
  'teclado-t13.2': {
    pratica: {
      titulo: 'Prática: Apagar com Backspace',
      instructions: 'Encontre e aperte a tecla Backspace.',
      jogo: 'pressionar',
      jogoProps: { tecla: 'backspace' },
    },
  },
  'teclado-t15.1': {
    pratica: {
      titulo: 'Prática: Atalho Copiar (Ctrl + C)',
      instructions: 'Segure Ctrl e aperte a letra C.',
      jogo: 'atalho',
      jogoProps: { letra: 'c' },
    },
  },
  'teclado-t15.4': {
    pratica: {
      titulo: 'Prática: Atalho Desfazer (Ctrl + Z)',
      instructions: 'Segure Ctrl e aperte a letra Z.',
      jogo: 'atalho',
      jogoProps: { letra: 'z' },
    },
  },
  'teclado-t15.6': {
    pratica: {
      titulo: 'Prática: Atalho Salvar (Ctrl + S)',
      instructions: 'Segure Ctrl e aperte a letra S.',
      jogo: 'atalho',
      jogoProps: { letra: 's' },
    },
  },
  'teclado-t17.4': {
    pratica: {
      titulo: 'Prática: Sair com Esc',
      instructions: 'Encontre e aperte a tecla Esc.',
      jogo: 'pressionar',
      jogoProps: { tecla: 'esc' },
    },
  },
  'teclado-t21.4': {
    pratica: {
      titulo: 'Prática: Voltar atrás com Ctrl + Z',
      instructions: 'Segure Ctrl e aperte a letra Z para desfazer.',
      jogo: 'atalho',
      jogoProps: { letra: 'z' },
    },
  },

  // --- Hardware: jogos e demonstrações reaproveitados de src/data/modulos.js ---
  // TODO (próximas mecânicas de Hardware):
  // - Simulações interativas de portas USB/vídeo (HDMI/VGA/DisplayPort),
  //   pareamento Bluetooth, ejeção segura de pen drive e montagem da estação (H23-L2).
  // - Lições não listadas abaixo usam o fallback (`QuizGame` / `ChecklistConfirmacaoGame`).
  'H01-L1': {
    pratica: {
      titulo: 'Hardware ou software?',
      instructions: 'Destas três opções, apenas uma é hardware (algo físico, que dá pra tocar). Clique nela.',
      jogo: 'clicar',
      jogoProps: {
        layout: 'grade',
        alvos: [
          { id: 'navegador', label: '🌐 Navegador de internet', correto: false },
          { id: 'impressora', label: '🖨️ Impressora', correto: true },
          { id: 'aplicativo-fotos', label: '🖼️ Aplicativo de fotos', correto: false },
        ],
      },
    },
  },
  'H06-L1': {
    pratica: {
      titulo: 'Reconhecendo cabos',
      instructions: 'Clique no cabo USB entre as opções abaixo.',
      jogo: 'identificar-cabo',
      jogoProps: {},
    },
  },
  'H09-L1': {
    pratica: {
      titulo: 'Encontre o botão de ligar do monitor',
      instructions:
        'Entre as duas peças abaixo, clique no botão que liga a TELA (o monitor) — repare que não é o pedestal, e não é o botão da outra peça ao lado.',
      jogo: 'monitor-gabinete',
      jogoProps: { alvoCorreto: 'monitor' },
    },
  },
  'H10-L1': {
    pratica: {
      titulo: 'Encontre a entrada certa',
      instructions:
        'Arraste o plugue do fone até a entrada certa — repare no símbolo de fone de ouvido ao lado dela, bem parecido com a entrada de energia, que é redonda também.',
      jogo: 'fone',
      jogoProps: {},
    },
  },
  'H10-L3': {
    pratica: {
      titulo: 'Ache a luz indicadora',
      instructions: 'Clique na luzinha que indica que a webcam está ligada — não na lente da câmera.',
      jogo: 'webcam-luz',
      jogoProps: {},
    },
  },
  'H15-L1': {
    pratica: {
      titulo: 'Encontre o botão de ligar do gabinete',
      instructions:
        'Clique no botão que liga o COMPUTADOR (o gabinete) — repare que é diferente do botão do monitor.',
      jogo: 'monitor-gabinete',
      jogoProps: { alvoCorreto: 'gabinete' },
    },
  },
  'H17-L1': {
    pratica: {
      titulo: 'Qual é a forma certa?',
      instructions: 'Escolha a forma correta de desligar o computador.',
      jogo: 'clicar',
      jogoProps: {
        layout: 'grade',
        alvos: [
          { id: 'menu', label: '🖥️ Usar o menu Desligar do sistema', correto: true },
          { id: 'tomada', label: '🔌 Tirar o cabo da tomada direto', correto: false },
          { id: 'segurar', label: '⏻ Segurar o botão de ligar até apagar', correto: false },
        ],
      },
    },
  },
  'H18-L1': {
    pratica: {
      titulo: 'Pratique a conexão',
      instructions: 'Arraste o cabo do mouse até a porta certa — repare no formato de cada uma.',
      jogo: 'porta-traseira',
      jogoProps: {},
    },
  },
  'H22-L1': {
    pratica: {
      titulo: 'Ajuste o volume',
      instructions:
        'Use os botões - e + até o volume chegar exatamente no nível 6. Se passar do ponto, é só usar o - pra voltar — não tem problema.',
      jogo: 'volume',
      jogoProps: { alvo: 6, min: 0, max: 10 },
    },
  },
  'H24-L1': {
    pratica: {
      titulo: 'Esse hábito está certo?',
      instructions: 'Arraste o hábito abaixo até o rótulo certo.',
      jogo: 'arrastar',
      jogoProps: {
        item: { id: 'pano-seco', label: '🧽 Limpar com pano seco e macio' },
        zonas: [
          { id: 'certo', label: '✅ Jeito certo', correta: true },
          { id: 'errado', label: '❌ Jeito errado', correta: false },
        ],
      },
    },
  },
};

export function getAtividadeLicao(licaoId) {
  return ATIVIDADES_POR_LICAO[licaoId] || null;
}
