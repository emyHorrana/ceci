-- ==============================================================================
-- CECI - MIGRATION: RASTREAMENTO ADAPTATIVO POR HABILIDADE (GENÉRICO POR MÓDULO)
-- Arquivo: server/lib/migrations/2026-12-habilidades-adaptativas.sql
--
-- Migration 100% aditiva: NÃO altera nem quebra `perfis_aluno`, `progresso_usuario`
-- ou os módulos existentes (Mouse atual 1-1..1-6, Teclado e Hardware).
-- Prepara o banco para acompanhar habilidades individuais (ex: D01.1, D07.3 no Mouse,
-- e futuramente códigos equivalentes em Teclado e Hardware), autorrelatos opcionais
-- e telemetria técnica de interação.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. `perfis_habilidade`
-- Um registro por (user_id, modulo, habilidade_codigo).
-- Permite rastrear evolução real por habilidade, sem rotular a pessoa como
-- "iniciante" ou "avançada" globalmente.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.perfis_habilidade (
  id                bigserial PRIMARY KEY,
  user_id           uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  modulo            text NOT NULL,
  habilidade_codigo text NOT NULL,
  dominio           double precision NOT NULL DEFAULT 0.30,
  estado            text NOT NULL DEFAULT 'nao_iniciada',
  tentativas        integer NOT NULL DEFAULT 0,
  acertos           integer NOT NULL DEFAULT 0,
  erros             integer NOT NULL DEFAULT 0,
  dias_distintos    integer NOT NULL DEFAULT 0,
  datas_acerto      text[] NOT NULL DEFAULT '{}',
  ultimo_tipo_erro  text,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_perfis_habilidade UNIQUE (user_id, modulo, habilidade_codigo),
  CONSTRAINT chk_perfis_habilidade_dominio CHECK (dominio >= 0 AND dominio <= 1),
  CONSTRAINT chk_perfis_habilidade_estado CHECK (
    estado IN ('nao_iniciada', 'em_desenvolvimento', 'consolidando', 'dominada')
  )
);

CREATE INDEX IF NOT EXISTS idx_perfis_habilidade_user_modulo
  ON public.perfis_habilidade (user_id, modulo);

ALTER TABLE public.perfis_habilidade ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "usuario_le_proprios_perfis_habilidade" ON public.perfis_habilidade;
CREATE POLICY "usuario_le_proprios_perfis_habilidade"
  ON public.perfis_habilidade
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 2. `autorrelatos_aluno`
-- Guarda respostas de itens "Pessoa" (ex: postura, superfície, ajustes D19) e
-- confirmações de itens "Site + pergunta" (ex: mouse vs. touchpad, botões trocados).
-- Nunca bloqueia o avanço da trilha.
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.autorrelatos_aluno (
  id                bigserial PRIMARY KEY,
  user_id           uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  modulo            text NOT NULL,
  licao_id          text NOT NULL,
  habilidade_codigo text,
  resposta          text NOT NULL,
  contexto_json     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_autorrelatos_aluno_user_modulo
  ON public.autorrelatos_aluno (user_id, modulo, created_at DESC);

ALTER TABLE public.autorrelatos_aluno ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "usuario_le_proprios_autorrelatos" ON public.autorrelatos_aluno;
CREATE POLICY "usuario_le_proprios_autorrelatos"
  ON public.autorrelatos_aluno
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 3. `atividade_usuario`: colunas aditivas para sinais técnicos e habilidades
-- Mantém 100% de compatibilidade com as inserções atuais.
-- Atenção ética: armazenar apenas sinais técnicos de interação (ex: botão usado,
-- deslocamento do clique, intervalo de duplo clique), nunca inferências de saúde,
-- idade ou emoções.
-- ------------------------------------------------------------------------------
ALTER TABLE public.atividade_usuario
  ADD COLUMN IF NOT EXISTS detalhes jsonb;

ALTER TABLE public.atividade_usuario
  ADD COLUMN IF NOT EXISTS habilidades text[];
