const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabaseClient');
const requireAuth = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createClient } = require('@supabase/supabase-js');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const { criarUsuarioSchema, atualizarPerfilSchema, excluirContaSchema } = require('../lib/validationSchemas');

// Tabelas com dados do usuário e a coluna que aponta para ele.
// Usado tanto na exportação quanto na exclusão: se uma tabela nova com
// dados pessoais for criada, é só incluir aqui.
const TABELAS_DO_USUARIO = [
  { tabela: 'perfis_aluno', coluna: 'user_id', chave: 'perfis_aluno' },
  { tabela: 'atividade_usuario', coluna: 'usuario_id', chave: 'atividade_usuario' },
  { tabela: 'progresso_usuario', coluna: 'usuario_id', chave: 'progresso_usuario' },
  { tabela: 'conquistas', coluna: 'usuario_id', chave: 'conquistas' },
];

const keyPorUsuario = (req) => (req.user?.id ? `user_${req.user.id}` : ipKeyGenerator(req.ip));

// Exportar e excluir são operações raras: limite baixo por usuário.
const exportarLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  keyGenerator: keyPorUsuario,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitos pedidos de exportação. Tente novamente mais tarde.' },
});

// Também protege contra tentativa de adivinhar a senha pela rota de exclusão.
const excluirLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  keyGenerator: keyPorUsuario,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de exclusão. Tente novamente mais tarde.' },
});

// Exportar todos os dados do usuário logado (direito de acesso/portabilidade, LGPD art. 18).
// IMPORTANTE: registrada ANTES de '/:id', senão 'exportar' seria tratado como id.
router.get('/exportar', requireAuth, exportarLimiter, async (req, res) => {
  const id = req.user.id;
  try {
    const { data: usuario, error: erroUsuario } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', id)
        .maybeSingle();
    if (erroUsuario) throw erroUsuario;

    const dados = {};
    for (const { tabela, coluna, chave } of TABELAS_DO_USUARIO) {
      const { data, error } = await supabase.from(tabela).select('*').eq(coluna, id);
      if (error) throw error;
      dados[chave] = data || [];
    }

    const nome = `ceci-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
    res.setHeader('Content-Disposition', `attachment; filename="${nome}"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      gerado_em: new Date().toISOString(),
      conta: {
        id,
        email: req.user.email || null,
        criada_em: req.user.created_at || null,
        ultimo_acesso: req.user.last_sign_in_at || null,
      },
      perfil: usuario || null,
      ...dados,
    });
  } catch (err) {
    console.error('[GET /api/usuario/exportar] Erro ao exportar dados:', err);
    return res.status(500).json({ error: 'Não foi possível preparar seus dados agora. Tente novamente em instantes.' });
  }
});

// Excluir a conta e todos os dados do usuário logado (direito de eliminação, LGPD art. 18).
// Exige a senha atual e a palavra EXCLUIR. É idempotente: se falhar no meio,
// pode ser repetida (a senha ainda vale enquanto o usuário existir em auth).
router.delete('/', requireAuth, excluirLimiter, validate({ body: excluirContaSchema }), async (req, res) => {
  const id = req.user.id;
  const email = req.user.email;

  if (!email) {
    return res.status(400).json({ error: 'Esta conta não tem e-mail para confirmar a identidade.' });
  }

  // 1) Reautenticação: confere a senha com um cliente descartável (sem guardar sessão).
  try {
    const verificador = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await verificador.auth.signInWithPassword({ email, password: req.body.senha });
    if (error || data?.user?.id !== id) {
      return res.status(403).json({ error: 'Senha incorreta.' });
    }
  } catch (err) {
    console.error('[DELETE /api/usuario] Erro ao confirmar senha:', err);
    return res.status(500).json({ error: 'Não foi possível confirmar sua senha agora. Tente novamente.' });
  }

  // 2) Apaga os dados e, por último, a conta de acesso.
  try {
    for (const { tabela, coluna } of TABELAS_DO_USUARIO) {
      const { error } = await supabase.from(tabela).delete().eq(coluna, id);
      if (error) throw error;
    }
    const { error: erroUsuario } = await supabase.from('usuarios').delete().eq('id', id);
    if (erroUsuario) throw erroUsuario;

    const { error: erroAuth } = await supabase.auth.admin.deleteUser(id);
    if (erroAuth) throw erroAuth;

    return res.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/usuario] Erro ao excluir conta:', err);
    return res.status(500).json({ error: 'Não foi possível concluir a exclusão agora. Tente novamente em instantes.' });
  }
});

// Buscar dados do usuário logado
// Ignora qualquer :id vindo da URL por segurança: busca sempre o perfil do usuário autenticado no token (req.user.id).
router.get(['/:id', '/'], requireAuth, async (req, res) => {
  const id = req.user.id;

  const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .single();

  if (error) {
    // Usuário autenticado mas ainda sem linha na tabela usuarios - auto-provisiona com tipo 'aluno'
    if (error.code === 'PGRST116') {
      const nomePadrao = req.user.user_metadata?.nome || (req.user.email ? req.user.email.split('@')[0] : 'Usuário');
      const { data: criado, error: erroCriacao } = await supabase
          .from('usuarios')
          .insert([{ id, nome: nomePadrao, email: req.user.email || '', tipo: 'aluno' }])
          .select()
          .single();

      if (!erroCriacao && criado) {
        return res.json(criado);
      }

      return res.json({
        id,
        nome: nomePadrao,
        email: req.user.email || '',
        guest_mode: false,
        tipo: 'aluno',
      });
    }
    console.error('[GET /api/usuario] Erro no Supabase ao buscar dados do usuário:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar perfil do usuário.' });
  }

  res.json(data);
});

// Criar perfil na tabela usuarios após cadastro
// Ignora id e email vindos do corpo da requisição: utiliza req.user.id e req.user.email do token autenticado.
// O tipo nunca vem do cliente (default 'aluno' no banco).
router.post('/', requireAuth, validate({ body: criarUsuarioSchema }), async (req, res) => {
  const id = req.user.id;
  const email = req.user.email || req.body.email || '';
  const nome = (req.body.nome || req.user.user_metadata?.nome || 'Usuário').trim();

  const { data, error } = await supabase
      .from('usuarios')
      .upsert([{ id, nome, email }], { onConflict: 'id' })
      .select()
      .single();

  if (error) {
    console.error('[POST /api/usuario] Erro no Supabase ao criar perfil:', error);
    return res.status(500).json({ error: 'Erro interno ao salvar perfil do usuário.' });
  }
  res.json(data);
});

// Atualizar perfil
// Permite apenas campos autorizados via allowlist (ex: 'nome').
// O id vem exclusivamente do token autenticado (req.user.id), ignorando a URL.
// Bloqueia qualquer tentativa de alteração de id, tipo, email, created_at, etc.
router.put(['/:id/perfil', '/perfil'], requireAuth, validate({ body: atualizarPerfilSchema }), async (req, res) => {
  const id = req.user.id;
  const updates = {
    nome: req.body.nome.trim(),
  };

  const { data, error } = await supabase
      .from('usuarios')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

  if (error) {
    console.error('[PUT /api/usuario/perfil] Erro no Supabase ao atualizar perfil:', error);
    return res.status(500).json({ error: 'Erro interno ao atualizar perfil do usuário.' });
  }
  res.json(data);
});

module.exports = router;