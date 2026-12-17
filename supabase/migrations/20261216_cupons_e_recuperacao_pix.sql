-- Parte 3: Cupons promocionais reais + Recuperação automática de PIX abandonado

-- 1. Tabela de cupons promocionais (gerenciada exclusivamente pelo Painel do Fundador via service_role)
create table if not exists public.cupons_promocionais (
  codigo text primary key,
  descricao text not null default '',
  percentual_desconto integer not null check (percentual_desconto >= 1 and percentual_desconto <= 90),
  ativo boolean not null default true,
  max_usos integer check (max_usos is null or max_usos >= 1),
  usos_atuais integer not null default 0,
  valido_ate timestamptz,
  criado_em timestamptz not null default now()
);

alter table public.cupons_promocionais enable row level security;
alter table public.cupons_promocionais force row level security;

-- Nenhuma policy pública: leitura e escrita apenas pelas Edge Functions com service_role

-- 2. Incluir PIX abandonado (> 2h e < 48h pendente) na função de destinatários de retenção
create or replace function public.listar_destinatarios_retencao_interno()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_resultado jsonb;
begin
  with candidatos_trial as (
    select
      u.id as user_id,
      u.email,
      coalesce(nullif(trim(u.raw_user_meta_data->>'nome'), ''), split_part(u.email, '@', 1)) as nome,
      case
        when ((u.created_at at time zone 'America/Sao_Paulo')::date + 14 - v_hoje) = 5 then 'trial_5d'
        when ((u.created_at at time zone 'America/Sao_Paulo')::date + 14 - v_hoje) = 3 then 'trial_3d'
        when ((u.created_at at time zone 'America/Sao_Paulo')::date + 14 - v_hoje) = 0 then 'trial_0d'
        else null
      end as tipo_email,
      to_char((u.created_at at time zone 'America/Sao_Paulo')::date, 'YYYY-MM-DD') as referencia_ciclo,
      ''::text as plano_anterior,
      ((u.created_at at time zone 'America/Sao_Paulo')::date + 14 - v_hoje) as dias_restantes
    from auth.users u
    inner join private.contas_verificadas cv on cv.user_id = u.id
    left join public.assinaturas_conta a on a.owner_id = u.id
    where u.email is not null
      and (a.id is null or a.status not in ('ativa', 'cancelada'))
      and ((u.created_at at time zone 'America/Sao_Paulo')::date + 14 - v_hoje) in (5, 3, 0)
  ),
  candidatos_cancelados as (
    select
      u.id as user_id,
      u.email,
      coalesce(nullif(trim(u.raw_user_meta_data->>'nome'), ''), split_part(u.email, '@', 1)) as nome,
      case
        when (v_hoje - (a.cancelada_em at time zone 'America/Sao_Paulo')::date) = 0 then 'cancelamento_imediato'
        when (v_hoje - (a.cancelada_em at time zone 'America/Sao_Paulo')::date) between 3 and 6 then 'reativacao_3d'
        when (v_hoje - (a.cancelada_em at time zone 'America/Sao_Paulo')::date) between 10 and 15 then 'reativacao_10d'
        else null
      end as tipo_email,
      to_char((a.cancelada_em at time zone 'America/Sao_Paulo')::date, 'YYYY-MM-DD') as referencia_ciclo,
      coalesce(nullif(a.plano_anterior, ''), 'Pro') as plano_anterior,
      0 as dias_restantes
    from public.assinaturas_conta a
    inner join auth.users u on u.id = a.owner_id
    where u.email is not null
      and a.status = 'cancelada'
      and a.cancelada_em is not null
      and (
        (v_hoje - (a.cancelada_em at time zone 'America/Sao_Paulo')::date) = 0
        or (v_hoje - (a.cancelada_em at time zone 'America/Sao_Paulo')::date) between 3 and 6
        or (v_hoje - (a.cancelada_em at time zone 'America/Sao_Paulo')::date) between 10 and 15
      )
  ),
  candidatos_pix_abandonado as (
    select
      u.id as user_id,
      u.email,
      coalesce(nullif(trim(u.raw_user_meta_data->>'nome'), ''), split_part(u.email, '@', 1)) as nome,
      'pix_abandonado'::text as tipo_email,
      to_char((a.atualizado_em at time zone 'America/Sao_Paulo')::date, 'YYYY-MM-DD') as referencia_ciclo,
      coalesce(nullif(a.plano, ''), 'starter') as plano_anterior,
      0 as dias_restantes
    from public.assinaturas_conta a
    inner join auth.users u on u.id = a.owner_id
    where u.email is not null
      and a.status = 'pendente'
      and coalesce(a.valor, 0) > 0
      and a.atualizado_em <= now() - interval '2 hours'
      and a.atualizado_em >= now() - interval '48 hours'
  ),
  todos as (
    select * from candidatos_trial where tipo_email is not null
    union all
    select * from candidatos_cancelados where tipo_email is not null
    union all
    select * from candidatos_pix_abandonado
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'user_id', t.user_id,
        'email', t.email,
        'nome', t.nome,
        'tipo_email', t.tipo_email,
        'referencia_ciclo', t.referencia_ciclo,
        'plano_anterior', t.plano_anterior,
        'dias_restantes', t.dias_restantes
      )
    ),
    '[]'::jsonb
  )
  into v_resultado
  from todos t
  where not exists (
    select 1
    from private.emails_ciclo_vida e
    where e.user_id = t.user_id
      and e.tipo_email = t.tipo_email
      and e.referencia_ciclo = t.referencia_ciclo
  );

  return v_resultado;
end;
$$;

revoke all on function public.listar_destinatarios_retencao_interno() from public, anon, authenticated;
grant execute on function public.listar_destinatarios_retencao_interno() to service_role;

-- 3. Ajusta o cron para checar a cada 2 horas (garante disparo rápido de PIX abandonado; trial/cancelamento continuam 1x por ciclo via deduplicação)
do $$
begin
  perform cron.unschedule('propostaflow_retencao_diaria');
exception
  when others then null;
end;
$$;

select cron.schedule(
  'propostaflow_retencao_diaria',
  '0 */2 * * *',
  $$select private.disparar_cron_retencao();$$
);
