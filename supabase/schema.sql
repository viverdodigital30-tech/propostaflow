-- PropostaHub: Schema multi-empresa com Row Level Security (RLS) otimizado e Storage de logos
-- Segue as boas práticas do Supabase Postgres (TO authenticated, (select auth.uid()), índices e políticas de upsert).

create extension if not exists pgcrypto;

-- 1. Empresas (workspaces de cada conta)
create table if not exists public.empresas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  nome text not null,
  slug text not null,
  segmento text not null default 'servicos',
  slogan text not null default '',
  documento text not null default '',
  contato text not null default '',
  cidade text not null default '',
  logo_url text not null default '',
  tema_padrao text not null default 'light-editorial',
  estilo_fonte text not null default 'moderno',
  cor_marca text not null default '#1d4ed8',
  validade_padrao integer not null default 15,
  pagamento_padrao text not null default '',
  condicoes_padrao text not null default '',
  assinatura_padrao text not null default '',
  artigo_marca text not null default 'sem',
  email_comercial text not null default '',
  telefone_comercial text not null default '',
  site_url text not null default '',
  cep text not null default '',
  endereco text not null default '',
  redes_sociais jsonb not null default '{}'::jsonb,
  rodape_texto text not null default '',
  ocultar_selo boolean not null default false,
  dominio_customizado text not null default '',
  estilo_card jsonb not null default '{"raio":"medio","borda":"suave","sombra":"sutil"}'::jsonb,
  exemplo boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 2. Clientes (por empresa)
create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  tipo_pessoa text not null default 'pj',
  nome text not null,
  empresa text not null default '',
  email text not null default '',
  telefone text not null default '',
  documento text not null default '',
  observacoes text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 3. Catálogo de serviços e produtos (por empresa)
create table if not exists public.servicos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  tipo_item text not null default 'servico',
  nome text not null,
  descricao text not null default '',
  preco numeric(12,2) not null default 0,
  cobranca text not null default 'unico',
  unidade text not null default 'un',
  categoria text not null default '',
  imagem_url text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 4. Modelos próprios da empresa
create table if not exists public.modelos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  nome text not null,
  descricao text not null default '',
  titulo text not null default '',
  apresentacao text not null default '',
  problema text not null default '',
  solucao text not null default '',
  itens jsonb not null default '[]'::jsonb,
  desconto numeric(5,2) not null default 0,
  prazo text not null default '',
  pagamento text not null default '',
  validade integer not null default 15,
  condicoes text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 5. Propostas comerciais (por empresa)
create table if not exists public.propostas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  codigo text not null default '',
  modelo text not null default 'servicos',
  tema text not null default 'light-editorial',
  estilo_fonte text not null default 'moderno',
  cor_marca text not null default '#1d4ed8',
  status text not null default 'rascunho',
  titulo text not null default '',
  empresa_nome text not null default '',
  empresa_slogan text not null default '',
  empresa_documento text not null default '',
  empresa_cidade text not null default '',
  empresa_logo text not null default '',
  empresa_contato text not null default '',
  assinatura_nome text not null default '',
  cliente_nome text not null default '',
  cliente_empresa text not null default '',
  cliente_telefone text not null default '',
  apresentacao text not null default '',
  problema text not null default '',
  solucao text not null default '',
  itens jsonb not null default '[]'::jsonb,
  desconto numeric(5,2) not null default 0,
  prazo text not null default '',
  pagamento text not null default '',
  validade integer not null default 15,
  emitida_em text not null default '',
  condicoes text not null default '',
  exemplo boolean not null default false,
  aprovacao_interna text not null default 'dispensada',
  aprovacao_nota text not null default '',
  aprovada_internamente_em timestamptz,
  ocultar_selo boolean not null default false,
  rodape_texto text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 7. Membros e convites da equipe (por empresa)
create table if not exists public.membros_equipe (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  nome text not null default '',
  email text not null,
  papel text not null default 'vendedor',
  status text not null default 'pendente',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 8. Perfil e preferências da conta do usuário
create table if not exists public.perfis_conta (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  nome_exibicao text not null default '',
  telefone text not null default '',
  data_nascimento text not null default '',
  avatar_url text not null default '',
  ocultar_botao_flutuante boolean not null default false,
  receber_novidades_email boolean not null default true,
  resumo_semanal_email boolean not null default true,
  preferencias_notificacao jsonb not null default '{}'::jsonb,
  codigo_resgatado text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 6. Logs administrativos de atividades (por empresa)
create table if not exists public.logs_atividade (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  acao text not null default 'editou',
  entidade text not null default 'proposta',
  item_nome text not null default '',
  detalhes text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Índices para consultas rápidas por conta, empresa, chaves estrangeiras e ordenação
create index if not exists idx_empresas_owner on public.empresas(owner_id, atualizado_em desc);
create index if not exists idx_clientes_empresa on public.clientes(owner_id, empresa_id, atualizado_em desc);
create index if not exists idx_clientes_empresa_id on public.clientes(empresa_id);
create index if not exists idx_servicos_empresa on public.servicos(owner_id, empresa_id, atualizado_em desc);
create index if not exists idx_servicos_empresa_id on public.servicos(empresa_id);
create index if not exists idx_modelos_empresa on public.modelos(owner_id, empresa_id, atualizado_em desc);
create index if not exists idx_modelos_empresa_id on public.modelos(empresa_id);
create index if not exists idx_propostas_empresa on public.propostas(owner_id, empresa_id, atualizado_em desc);
create index if not exists idx_propostas_empresa_id on public.propostas(empresa_id);
create index if not exists idx_logs_atividade_empresa on public.logs_atividade(owner_id, empresa_id, criado_em desc);
create index if not exists idx_logs_atividade_empresa_id on public.logs_atividade(empresa_id);

-- Permissões explícitas na Data API apenas para usuários autenticados
grant select, insert, update, delete on public.empresas to authenticated;
grant select, insert, update, delete on public.clientes to authenticated;
grant select, insert, update, delete on public.servicos to authenticated;
grant select, insert, update, delete on public.modelos to authenticated;
grant select, insert, update, delete on public.propostas to authenticated;
grant select, insert, update, delete on public.logs_atividade to authenticated;

-- Row Level Security (isolamento rigoroso por conta autenticada com (select auth.uid()))
alter table public.empresas enable row level security;
alter table public.clientes enable row level security;
alter table public.servicos enable row level security;
alter table public.modelos enable row level security;
alter table public.propostas enable row level security;
alter table public.logs_atividade enable row level security;

drop policy if exists "empresas_owner_all" on public.empresas;
create policy "empresas_owner_all" on public.empresas
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "clientes_owner_all" on public.clientes;
create policy "clientes_owner_all" on public.clientes
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "servicos_owner_all" on public.servicos;
create policy "servicos_owner_all" on public.servicos
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "modelos_owner_all" on public.modelos;
create policy "modelos_owner_all" on public.modelos
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "propostas_owner_all" on public.propostas;
create policy "propostas_owner_all" on public.propostas
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "logs_atividade_owner_all" on public.logs_atividade;
create policy "logs_atividade_owner_all" on public.logs_atividade
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

-- Bucket público de Storage para logotipos das empresas (INSERT + SELECT + UPDATE + DELETE para upsert funcionar)
insert into storage.buckets (id, name, public)
values ('logos', 'logos', true)
on conflict (id) do nothing;

drop policy if exists "logos_leitura_publica" on storage.objects;
create policy "logos_leitura_publica" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'logos');

drop policy if exists "logos_upload_proprio" on storage.objects;
create policy "logos_upload_proprio" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'logos'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );

drop policy if exists "logos_edicao_propria" on storage.objects;
create policy "logos_edicao_propria" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'logos'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'logos'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );

drop policy if exists "logos_exclusao_propria" on storage.objects;
create policy "logos_exclusao_propria" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'logos'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );


-- ============================================================================
-- 9. BLINDAGEM DE SEGURANCA MULTI-TENANT E VERIFICACAO DE E-MAIL (OTP HASH)
-- ============================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.contas_verificadas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  verificado_em timestamptz not null default now()
);
revoke all on table private.contas_verificadas from public, anon, authenticated;

create table if not exists private.codigos_verificacao (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  salt text not null,
  codigo_hash text not null,
  tentativas integer not null default 0,
  usado boolean not null default false,
  expira_em timestamptz not null,
  criado_em timestamptz not null default now()
);
create index if not exists idx_private_codigos_user on private.codigos_verificacao(user_id, criado_em desc);
revoke all on table private.codigos_verificacao from public, anon, authenticated;

create or replace function public.conta_email_verificada()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.contas_verificadas cv
    where cv.user_id = (select auth.uid())
  );
$$;
revoke all on function public.conta_email_verificada() from public, anon;
grant execute on function public.conta_email_verificada() to authenticated, service_role;

alter table public.empresas force row level security;
alter table public.clientes force row level security;
alter table public.servicos force row level security;
alter table public.modelos force row level security;
alter table public.propostas force row level security;
alter table public.logs_atividade force row level security;
alter table public.membros_equipe force row level security;
alter table public.perfis_conta force row level security;


-- 11. ASSINATURAS E COBRANÇA RECORRENTE (SYNC PAY) ----------------------------
create table if not exists public.assinaturas_conta (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  provedor text not null default 'syncpay',
  plano text not null default 'gratis' check (plano in ('gratis', 'starter', 'pro', 'enterprise')),
  ciclo text not null default 'mensal' check (ciclo in ('mensal', 'anual')),
  status text not null default 'trial' check (status in ('trial', 'pendente', 'ativa', 'atrasada', 'cancelada')),
  cpf_cnpj text not null default '',
  telefone text not null default '',
  syncpay_identifier text,
  syncpay_plan_token text,
  syncpay_subscription_token text,
  syncpay_pix_code text,
  syncpay_pix_qr text,
  ultima_fatura_url text,
  valor numeric(12,2) not null default 0,
  proximo_vencimento date,
  ultimo_pagamento_em timestamptz,
  cancelada_em timestamptz,
  plano_anterior text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table public.assinaturas_conta enable row level security;
alter table public.assinaturas_conta force row level security;
revoke all on public.assinaturas_conta from anon;
grant select on public.assinaturas_conta to authenticated;

create policy "assinaturas_conta_owner_select"
  on public.assinaturas_conta
  for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create table if not exists public.syncpay_planos_cache (
  chave text primary key,
  plano text not null,
  ciclo text not null,
  valor numeric(12,2) not null,
  periodicidade_dias integer not null,
  plan_token text not null,
  checkout_url text not null,
  criado_em timestamptz not null default now()
);

alter table public.syncpay_planos_cache enable row level security;
alter table public.syncpay_planos_cache force row level security;
revoke all on public.syncpay_planos_cache from public, anon, authenticated;
