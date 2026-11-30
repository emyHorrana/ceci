// privacidade.js
// Dados e textos das páginas /privacidade e /termos.
//
// Tudo que está aqui foi escrito para bater com o que o código realmente
// faz (ver README/rascunho de revisão). Se o app passar a coletar algo
// novo (analytics, câmera, chat, etc.), ATUALIZE este arquivo e a data
// abaixo ANTES de publicar a mudança.

export const EMAIL_CONTATO = 'ceciteam26@gmail.com';

// Última revisão dos textos.
export const ATUALIZADO_EM = '28 de novembro de 2026';

export const NOME_PROJETO = 'CECI';
export const RESPONSAVEL = 'a equipe do projeto CECI (estudantes do Inatel, desenvolvido para a Fetin e para o programa Cas@Viva)';

// Texto curto usado nos avisos discretos (cadastro e boas-vindas).
export const AVISO_CURTO = 'Para criar sua conta guardamos seu nome, e-mail e seu progresso nas lições, só para o CECI funcionar. Não usamos câmera, microfone nem localização, e não vendemos nada.';

// ---------------------------------------------------------------------
// POLÍTICA DE PRIVACIDADE
// Cada bloco: { id, titulo, paragrafos?: string[], itens?: string[] }
// ---------------------------------------------------------------------

export const PRIVACIDADE_RESUMO = [
    'Guardamos o mínimo: seu nome, seu e-mail e o seu progresso nas lições.',
    'Usamos isso só para o CECI funcionar e se adaptar ao seu ritmo. Não há propaganda e não vendemos dados.',
    'O CECI não usa câmera, microfone nem localização, e não observa o que você faz fora do aplicativo.',
    'Você pode baixar seus dados ou excluir sua conta quando quiser, direto na página "Meu perfil".',
];

export const PRIVACIDADE_SECOES = [
    {
        id: 'quem-somos',
        titulo: 'Quem cuida dos seus dados',
        paragrafos: [
            `Os dados pessoais tratados no CECI são de responsabilidade do projeto CECI, mantido por ${RESPONSAVEL}. Em termos da lei (LGPD), somos o "controlador" dos dados.`,
            'O CECI é um projeto educacional em fase de testes. Caso o projeto passe a ser oferecido em parceria com uma instituição (por exemplo, em turmas do Cas@Viva), este texto será atualizado e você será avisado.',
        ],
    },
    {
        id: 'o-que-guardamos',
        titulo: 'O que guardamos e por quê',
        paragrafos: ['Só guardamos o que é necessário para o CECI funcionar:'],
        itens: [
            'Nome e e-mail: para criar sua conta, entrar no aplicativo e recuperar a senha. A senha fica protegida (guardada de forma embaralhada) e nem nós conseguimos ler.',
            'Seu progresso: quais lições você fez, pontos, dias seguidos e conquistas, para você continuar de onde parou.',
            'Seu desempenho nas lições: acertos, erros, tempo de resposta e outros sinais simples do seu jeito de aprender (por exemplo, se você teve calma ou precisou de mais tempo). Isso serve só para o CECI escolher atividades no seu nível, nem fáceis demais, nem difíceis demais. Não é uma nota e não é mostrado a ninguém.',
            'Respostas do início (boas-vindas): quando você faz a apresentação inicial, algumas respostas ajudam a ajustar o ponto de partida. Parte delas fica só no seu navegador até você criar a conta.',
            'Preferências do aparelho: por exemplo, o tamanho do texto que você escolheu. Ficam só no seu navegador.',
        ],
    },
    {
        id: 'o-que-nao-fazemos',
        titulo: 'O que não fazemos',
        itens: [
            'Não usamos câmera, microfone nem localização.',
            'Não usamos anúncios, nem programas de rastreamento ou estatística de terceiros.',
            'Não vendemos nem compartilhamos seus dados para propaganda.',
            'Não registramos o que você faz em outros sites ou aplicativos.',
            'Não tomamos decisões sobre você fora do CECI: a adaptação das lições serve apenas para sugerir atividades dentro do aplicativo.',
        ],
    },
    {
        id: 'base-legal',
        titulo: 'Por que podemos usar seus dados',
        paragrafos: [
            'Usamos seus dados para executar o serviço que você pediu ao criar a conta (a conta, o progresso e a adaptação das lições). Por isso, esse uso não depende de um "aceito" a cada tela.',
            'Se um dia quisermos usar seus dados para algo opcional e diferente disso (por exemplo, pesquisa sobre o aprendizado), vamos pedir a sua permissão de forma separada, e você poderá recusar sem perder o acesso ao CECI.',
        ],
    },
    {
        id: 'com-quem',
        titulo: 'Com quem os dados passam',
        paragrafos: [
            'Para o CECI funcionar usamos serviços de empresas que guardam e entregam as informações em nosso nome. Elas só tratam os dados para isso:',
        ],
        itens: [
            'Supabase: guarda sua conta, seu progresso e faz o login.',
            'Vercel: hospeda o site e o servidor do aplicativo.',
            'Google (Gemini): ajuda a reescrever textos de lições de um jeito mais simples. Enviamos a ele apenas o texto da lição e o nível pedido, e nunca seu nome, e-mail ou outros dados pessoais.',
        ],
        fecho: [
            'Esses serviços podem ficar em servidores fora do Brasil. Nesse caso, a transferência é feita para a execução do serviço, com empresas que adotam medidas de segurança e proteção de dados.',
            'Também podemos precisar informar dados se uma autoridade exigir, nos termos da lei.',
        ],
    },
    {
        id: 'quanto-tempo',
        titulo: 'Por quanto tempo guardamos',
        paragrafos: [
            'Guardamos seus dados enquanto sua conta existir, para você poder continuar aprendendo e usar o treino livre quando quiser, mesmo depois de terminar o curso.',
            'Ainda não definimos um prazo de inatividade para apagar contas, porque o projeto é novo. Quando definirmos, avisaremos aqui e por e-mail antes de apagar qualquer conta.',
            'Se você excluir a conta, apagamos seus dados do aplicativo. Cópias de segurança dos nossos fornecedores podem demorar um pouco mais para sumir por completo.',
        ],
    },
    {
        id: 'seus-direitos',
        titulo: 'Seus direitos',
        paragrafos: ['A lei garante a você, entre outras coisas, o direito de:'],
        itens: [
            'saber quais dados temos sobre você e receber uma cópia;',
            'corrigir dados errados (você mesmo pode mudar seu nome em "Meu perfil");',
            'pedir a exclusão dos seus dados;',
            'pedir informações sobre com quem os dados são compartilhados;',
            'retirar uma permissão que tenha dado, se houver alguma;',
            'reclamar à Autoridade Nacional de Proteção de Dados (ANPD).',
        ],
        fecho: [
            'Para baixar seus dados ou excluir a conta, não precisa falar com ninguém: vá em "Meu perfil" e use a seção "Meus dados". Para qualquer outro pedido, ou se tiver dificuldade, escreva para nós (veja "Fale com a gente").',
        ],
    },
    {
        id: 'seguranca',
        titulo: 'Como protegemos',
        paragrafos: [
            'Usamos conexão protegida (HTTPS), senhas guardadas de forma embaralhada, regras que impedem uma pessoa de ver os dados de outra e limites contra uso abusivo. Nenhum sistema é totalmente livre de riscos. Se acontecer um incidente que possa prejudicar você, avisaremos você e as autoridades como a lei determina.',
            'Você também ajuda: use uma senha que só você conheça e saia da conta em computadores compartilhados.',
        ],
    },
    {
        id: 'menores',
        titulo: 'Crianças e adolescentes',
        paragrafos: [
            'O CECI foi pensado para pessoas adultas que estão começando no computador, mas não há problema se alguém mais jovem quiser aprender também. Quem tem menos de 18 anos deve usar com o conhecimento de um responsável, que pode nos escrever a qualquer momento para ver ou apagar os dados.',
            'O CECI não tem chat, não permite contato entre usuários e não tem propaganda. Para pessoas mais jovens aplicamos o mesmo princípio: guardar só o necessário e usar sempre no melhor interesse delas.',
        ],
    },
    {
        id: 'mudancas',
        titulo: 'Se este texto mudar',
        paragrafos: [
            'Quando houver mudança que afete seus dados, atualizaremos esta página e a data abaixo. Em mudanças importantes, avisaremos também dentro do aplicativo ou por e-mail.',
        ],
    },
];

// ---------------------------------------------------------------------
// TERMOS DE USO
// ---------------------------------------------------------------------

export const TERMOS_RESUMO = [
    'O CECI é gratuito e feito para ajudar você a aprender computador no seu ritmo.',
    'Use com tranquilidade: não existe nota, prova valendo ou punição por errar.',
    'Cuide da sua senha e use o CECI para aprender, sem prejudicar o aplicativo ou outras pessoas.',
    'Você pode parar de usar e excluir sua conta quando quiser.',
];

export const TERMOS_SECOES = [
    {
        id: 'o-que-e',
        titulo: 'O que é o CECI',
        paragrafos: [
            'O CECI é uma plataforma educacional gratuita, feita por estudantes do Inatel, que ensina o básico de computador por meio de lições e atividades que se adaptam ao ritmo de cada pessoa.',
            'É um projeto em desenvolvimento: lições podem mudar, ser corrigidas ou ganhar novos conteúdos, e o serviço pode ficar fora do ar por algum tempo.',
        ],
    },
    {
        id: 'sua-conta',
        titulo: 'Sua conta',
        itens: [
            'Para guardar seu progresso, você cria uma conta com nome, e-mail e senha.',
            'Informe dados verdadeiros e mantenha a senha em segredo. O que for feito com a sua conta é de sua responsabilidade.',
            'Cada pessoa deve ter sua própria conta, para que o CECI se adapte de verdade ao seu ritmo.',
            'Quem tem menos de 18 anos deve usar com conhecimento de um responsável.',
        ],
    },
    {
        id: 'uso-adequado',
        titulo: 'Como usar',
        paragrafos: ['Pedimos que você não:'],
        itens: [
            'tente invadir, derrubar ou sobrecarregar o aplicativo;',
            'use a conta de outra pessoa ou tente acessar dados que não são seus;',
            'use o CECI para fins ilegais ou para prejudicar alguém;',
            'copie automaticamente o conteúdo em grande escala (robôs).',
        ],
        fecho: ['Contas usadas de forma abusiva podem ser limitadas ou encerradas.'],
    },
    {
        id: 'conteudo',
        titulo: 'Conteúdo do CECI',
        paragrafos: [
            'Os textos, as lições, os personagens e as imagens do CECI pertencem aos seus autores. Você pode usá-los para aprender, mas não pode copiá-los ou vendê-los como se fossem seus.',
        ],
    },
    {
        id: 'sem-garantias',
        titulo: 'O que não prometemos',
        paragrafos: [
            'O CECI é oferecido como está, com o cuidado de quem quer ajudar, mas sem garantia de funcionamento ininterrupto e sem substituir um curso presencial. Os indicadores de "nível" e de "domínio" servem só para orientar as atividades e não são avaliação oficial nem certificado.',
        ],
    },
    {
        id: 'encerrar',
        titulo: 'Parar de usar',
        paragrafos: [
            'Você pode parar de usar o CECI e excluir sua conta quando quiser, em "Meu perfil" > "Meus dados". Também podemos encerrar o serviço ou contas em caso de uso abusivo, avisando quando possível.',
        ],
    },
    {
        id: 'privacidade-termos',
        titulo: 'Seus dados',
        paragrafos: [
            'O tratamento dos seus dados pessoais está explicado na Política de Privacidade.',
        ],
    },
    {
        id: 'mudancas-termos',
        titulo: 'Mudanças e lei aplicável',
        paragrafos: [
            'Estes termos podem ser atualizados; a versão mais recente fica sempre nesta página, com a data. Eles seguem as leis do Brasil.',
        ],
    },
];