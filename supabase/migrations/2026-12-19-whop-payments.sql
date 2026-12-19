-- ============================================================================
-- Whop payments — payment log + credit fulfilment
-- 2026-12-19
--
-- Adds public.payment_transactions (the log that makes a payment impossible to
-- credit twice) and public.whop_apply_payment(), the one place that adds
-- credits. The Edge Function whop-payments calls it with the service role after
-- Whop's signed webhook says the payment succeeded.
--
-- Why a function instead of two REST calls from the Edge Function:
-- inserting the payment row and adding the credits must happen together. If
-- the insert wins and the credit fails, a retry would see "already paid" and
-- the designer would lose the pack. This function does both in one
-- transaction, and the unique payment_id decides the race.
--
-- Columns used on public.profiles (checked against the live project, not
-- assumed): id, email, full_name, plan, is_owner, active, credits.
-- ============================================================================

create table if not exists public.payment_transactions (
  id bigserial primary key,
  payment_id text unique not null,
  user_email text not null,
  plan_id text not null default '',
  plan_name text not null default '',
  amount_usd numeric(10, 2) not null default 0,
  credits_added integer not null default 0,
  provider text not null default 'whop',
  status text not null default 'completed',
  created_at timestamptz default now()
);

create index if not exists payment_transactions_email_idx
  on public.payment_transactions (lower(user_email));

create index if not exists payment_transactions_created_idx
  on public.payment_transactions (created_at desc);

alter table public.payment_transactions enable row level security;

-- A designer may read their own payment history. The email comes from the
-- caller's own JWT, never from a client-supplied value.
drop policy if exists "transactions read own" on public.payment_transactions;
create policy "transactions read own"
  on public.payment_transactions for select
  to authenticated
  using (lower(user_email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- No INSERT / UPDATE / DELETE policy: only the service role writes here, and
-- it bypasses RLS.

-- ----------------------------------------------------------------------------
-- Apply one Whop payment: log it and add the credits, atomically.
--
-- Returns:
--   { credited: true,  credits_added: n, credits: <new balance>, user_email }
--   { credited: false, duplicate: true }              ← this payment was already applied
--   { credited: false, reason: 'user_not_found', ... } ← paid, but no profile has that email
-- ----------------------------------------------------------------------------
create or replace function public.whop_apply_payment(
  p_payment_id text,
  p_user_email text,
  p_plan_id text default '',
  p_plan_name text default '',
  p_amount_usd numeric default 0,
  p_credits integer default 0,
  p_provider text default 'whop'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tx_id bigint;
  v_credits integer;
  v_email text;
  v_credits_in integer;
begin
  v_email := lower(btrim(coalesce(p_user_email, '')));
  v_credits_in := greatest(0, coalesce(p_credits, 0));

  if p_payment_id is null or btrim(p_payment_id) = '' then
    raise exception 'missing_payment_id' using errcode = 'P0001';
  end if;
  if v_email = '' then
    raise exception 'missing_email' using errcode = 'P0001';
  end if;

  -- The unique payment_id decides the race: exactly one caller inserts.
  insert into public.payment_transactions (
    payment_id, user_email, plan_id, plan_name, amount_usd, credits_added, provider, status
  )
  values (
    btrim(p_payment_id), v_email, coalesce(p_plan_id, ''), coalesce(p_plan_name, ''),
    coalesce(p_amount_usd, 0), v_credits_in, coalesce(p_provider, 'whop'), 'completed'
  )
  on conflict (payment_id) do nothing
  returning id into v_tx_id;

  if v_tx_id is null then
    return jsonb_build_object('credited', false, 'duplicate', true);
  end if;

  update public.profiles
     set credits = coalesce(credits, 0) + v_credits_in,
         active = true,
         plan = coalesce(nullif(btrim(coalesce(p_plan_id, '')), ''), plan)
   where lower(email) = v_email
  returning credits into v_credits;

  if v_credits is null then
    -- Money arrived for an address that has no profile. Keep the log row (the
    -- owner can see it and credit by hand), and say so plainly.
    return jsonb_build_object(
      'credited', false,
      'reason', 'user_not_found',
      'user_email', v_email,
      'transaction_id', v_tx_id
    );
  end if;

  return jsonb_build_object(
    'credited', true,
    'user_email', v_email,
    'credits_added', v_credits_in,
    'credits', v_credits,
    'transaction_id', v_tx_id
  );
end;
$$;

revoke all on function public.whop_apply_payment(text, text, text, text, numeric, integer, text)
  from public, anon, authenticated;
grant execute on function public.whop_apply_payment(text, text, text, text, numeric, integer, text)
  to service_role;

-- ----------------------------------------------------------------------------
-- Owner view: recent payments (used by the admin panel later).
-- ----------------------------------------------------------------------------
create or replace function public.admin_list_payments(p_limit integer default 100)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  rows jsonb;
begin
  if not public.is_owner() then
    raise exception 'not_owner' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into rows
    from (
      select id, payment_id, user_email, plan_id, plan_name, amount_usd,
             credits_added, provider, status, created_at
        from public.payment_transactions
       order by created_at desc
       limit greatest(1, least(coalesce(p_limit, 100), 500))
    ) x;

  return rows;
end;
$$;

revoke all on function public.admin_list_payments(integer) from public, anon;
grant execute on function public.admin_list_payments(integer) to authenticated;
