-- ============================================================================
-- Admin dashboard numbers — manual activations log + owner-only stats
-- 2026-12-20
--
-- The owner collects by hand (Vodafone Cash / InstaPay) and activates plans
-- from the admin page. Nothing recorded that, so there was no honest way to
-- count "subscriptions that came from the Egyptian payment route".
--
-- This adds:
--   public.manual_activations — one row per manual plan activation
--   public.admin_payment_stats() — owner-only totals for the admin cards
--
-- Whop money is read from public.payment_transactions, which the Whop Edge
-- Function writes. If that table has no rows, the number is zero — the admin
-- page says so instead of inventing a figure.
-- ============================================================================

create table if not exists public.manual_activations (
  id bigserial primary key,
  user_id uuid references public.profiles(id) on delete set null,
  user_email text not null default '',
  plan text not null default '',
  credits_added integer not null default 0,
  amount_egp numeric(10, 2) not null default 0,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists manual_activations_created_idx
  on public.manual_activations (created_at desc);

alter table public.manual_activations enable row level security;
-- No policies: only the owner-checked function below and the service role
-- touch this table.

-- ----------------------------------------------------------------------------
-- admin_update_designer: same signature as before, now also logs a manual
-- activation whenever a plan is applied. The EGP figure is the plan's list
-- price so the total stays meaningful.
-- ----------------------------------------------------------------------------
create or replace function public.admin_update_designer(
  p_user uuid,
  p_credits integer default null,
  p_credits_mode text default 'set',
  p_plan text default null,
  p_active boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  row_out public.profiles;
  plan_key text;
  added integer;
begin
  if not public.is_owner() then
    raise exception 'not_owner' using errcode = '42501';
  end if;

  plan_key := nullif(btrim(coalesce(p_plan, '')), '');
  added := case
             when p_credits is null then 0
             when p_credits_mode = 'add' then greatest(0, p_credits)
             else 0
           end;

  update public.profiles
     set credits = case
                     when p_credits is null then credits
                     when p_credits_mode = 'add' then greatest(0, credits + p_credits)
                     else greatest(0, p_credits)
                   end,
         plan    = coalesce(p_plan, plan),
         active  = coalesce(p_active, active)
   where id = p_user
   returning * into row_out;

  if row_out.id is null then
    raise exception 'no_profile' using errcode = 'P0002';
  end if;

  if plan_key is not null then
    insert into public.manual_activations (user_id, user_email, plan, credits_added, amount_egp)
    values (row_out.id,
            coalesce(row_out.email, ''),
            plan_key,
            added,
            case plan_key
              when 'starter' then 990
              when 'pro' then 1990
              when 'vip' then 2990
              else 0
            end);
  end if;

  return jsonb_build_object(
    'id', row_out.id,
    'email', row_out.email,
    'credits', row_out.credits,
    'plan', row_out.plan,
    'active', row_out.active,
    'is_owner', row_out.is_owner
  );
end;
$$;

revoke all on function public.admin_update_designer(uuid, integer, text, text, boolean) from public, anon;
grant execute on function public.admin_update_designer(uuid, integer, text, text, boolean) to authenticated;

-- ----------------------------------------------------------------------------
-- admin_payment_stats: the numbers behind the admin cards, straight from the
-- tables. Owner only; a designer calling it gets not_owner.
-- ----------------------------------------------------------------------------
create or replace function public.admin_payment_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  whop_count integer := 0;
  whop_usd numeric := 0;
  man_count integer := 0;
  man_egp numeric := 0;
  man_last timestamptz;
  users_total integer := 0;
  plan_starter integer := 0;
  plan_pro integer := 0;
  plan_vip integer := 0;
  plan_custom integer := 0;
  plan_none integer := 0;
  credits_left integer := 0;
begin
  if not public.is_owner() then
    raise exception 'not_owner' using errcode = '42501';
  end if;

  select count(*),
         count(*) filter (where plan = 'starter'),
         count(*) filter (where plan = 'pro'),
         count(*) filter (where plan = 'vip'),
         count(*) filter (where plan = 'custom'),
         count(*) filter (where nullif(btrim(coalesce(plan, '')), '') is null),
         coalesce(sum(credits), 0)
    into users_total, plan_starter, plan_pro, plan_vip, plan_custom, plan_none, credits_left
    from public.profiles
   where is_owner = false;

  if to_regclass('public.payment_transactions') is not null then
    execute 'select count(*), coalesce(sum(amount_usd), 0) from public.payment_transactions where provider = ''whop'''
      into whop_count, whop_usd;
  end if;

  select count(*), coalesce(sum(amount_egp), 0), max(created_at)
    into man_count, man_egp, man_last
    from public.manual_activations;

  return jsonb_build_object(
    'users_total', users_total,
    'plans', jsonb_build_object('starter', plan_starter, 'pro', plan_pro, 'vip', plan_vip, 'custom', plan_custom, 'none', plan_none),
    'credits_left', credits_left,
    'whop_count', whop_count,
    'whop_usd', whop_usd,
    'manual_count', man_count,
    'manual_egp', man_egp,
    'manual_last', man_last
  );
end;
$$;

revoke all on function public.admin_payment_stats() from public, anon;
grant execute on function public.admin_payment_stats() to authenticated;
