-- Painel do Fundador + Configuração de Rastreamento de Anúncios (Meta Pixel, GA4, Google Ads e UTMs)
create table if not exists public.config_rastreamento (
  id text primary key default 'principal',
  meta_pixel_id text not null default '',
  ga4_measurement_id text not null default '',
  google_ads_id text not null default '',
  google_ads_label_cadastro text not null default '',
  google_ads_label_compra text not null default '',
  atualizado_em timestamptz not null default now()
);

insert into public.config_rastreamento (id)
values ('principal')
on conflict (id) do nothing;

alter table public.config_rastreamento enable row level security;
alter table public.config_rastreamento force row level security;

drop policy if exists "leitura_publica_config_rastreamento" on public.config_rastreamento;
create policy "leitura_publica_config_rastreamento"
  on public.config_rastreamento
  for select
  to anon, authenticated
  using (true);

alter table public.perfis_conta
  add column if not exists utm_source text not null default '',
  add column if not exists utm_medium text not null default '',
  add column if not exists utm_campaign text not null default '',
  add column if not exists utm_content text not null default '',
  add column if not exists utm_term text not null default '',
  add column if not exists referrer text not null default '';

create or replace function public.resumo_painel_fundador_interno()
returns table (
  user_id uuid,
  email text,
  nome text,
  telefone text,
  email_verificado boolean,
  criado_em timestamptz,
  ultimo_login_em timestamptz,
  plano text,
  ciclo text,
  status_assinatura text,
  valor numeric,
  ultimo_pagamento_em timestamptz,
  proximo_vencimento date,
  cancelada_em timestamptz,
  atualizado_assinatura_em timestamptz,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  total_empresas bigint,
  total_propostas bigint,
  total_clientes bigint
)
language sql
security definer
set search_path = ''
as $$
  with emp as (
    select e.owner_id, count(*)::bigint as qtd
    from public.empresas e
    group by e.owner_id
  ),
  prop as (
    select pr.owner_id, count(*)::bigint as qtd
    from public.propostas pr
    group by pr.owner_id
  ),
  cli as (
    select cl.owner_id, count(*)::bigint as qtd
    from public.clientes cl
    group by cl.owner_id
  ),
  perf as (
    select distinct on (pc.owner_id)
      pc.owner_id,
      pc.nome_exibicao,
      pc.telefone,
      pc.utm_source,
      pc.utm_medium,
      pc.utm_campaign,
      pc.utm_content
    from public.perfis_conta pc
    order by pc.owner_id, pc.atualizado_em desc nulls last
  )
  select
    u.id as user_id,
    coalesce(u.email, '') as email,
    coalesce(nullif(trim(pf.nome_exibicao), ''), nullif(trim(u.raw_user_meta_data->>'nome'), ''), split_part(coalesce(u.email, ''), '@', 1)) as nome,
    coalesce(nullif(trim(a.telefone), ''), nullif(trim(pf.telefone), ''), '') as telefone,
    (
      coalesce((u.raw_user_meta_data->>'email_verificado_codigo')::boolean, false)
      or coalesce((u.raw_user_meta_data->>'email_verificado')::boolean, false)
      or u.email_confirmed_at is not null
    ) as email_verificado,
    u.created_at as criado_em,
    u.last_sign_in_at as ultimo_login_em,
    coalesce(a.plano, 'gratis') as plano,
    coalesce(a.ciclo, 'mensal') as ciclo,
    coalesce(a.status, 'trial') as status_assinatura,
    coalesce(a.valor, 0)::numeric as valor,
    a.ultimo_pagamento_em,
    a.proximo_vencimento,
    a.cancelada_em,
    a.atualizado_em as atualizado_assinatura_em,
    coalesce(pf.utm_source, '') as utm_source,
    coalesce(pf.utm_medium, '') as utm_medium,
    coalesce(pf.utm_campaign, '') as utm_campaign,
    coalesce(pf.utm_content, '') as utm_content,
    coalesce(emp.qtd, 0) as total_empresas,
    coalesce(prop.qtd, 0) as total_propostas,
    coalesce(cli.qtd, 0) as total_clientes
  from auth.users u
  left join perf pf on pf.owner_id = u.id
  left join public.assinaturas_conta a on a.owner_id = u.id
  left join emp on emp.owner_id = u.id
  left join prop on prop.owner_id = u.id
  left join cli on cli.owner_id = u.id
  order by u.created_at desc;
$$;

revoke all on function public.resumo_painel_fundador_interno() from public, anon, authenticated;
grant execute on function public.resumo_painel_fundador_interno() to service_role;
