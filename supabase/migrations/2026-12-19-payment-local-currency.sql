-- ============================================================================
-- Local-currency payments: keep the money Whop reported, and credit a buyer
-- who paid in a local currency on the strength of Whop's own USD figure.
--
-- Additive only:
--   * two nullable columns on public.payment_transactions
--   * public.whop_apply_payment() replaced with the same behaviour plus the
--     two new amounts (the old 11-argument version is dropped, not kept as an
--     overload, so a call can never silently hit the old signature)
--   * public.admin_list_payments() replaced to return the two new columns
--
-- Nothing else is touched: no other table, column, policy or grant changes.
-- ============================================================================

alter table public.payment_transactions
  add column if not exists amount_charged numeric(12, 2),
  add column if not exists usd_total numeric(12, 2);

comment on column public.payment_transactions.amount_charged is
  'What the buyer paid, in the currency they paid in (Whop payment.amount_charged).';
comment on column public.payment_transactions.usd_total is
  'Whop''s own USD value of the charge (payment.usd_total), used to credit local-currency payments.';

drop function if exists public.whop_apply_payment(text, text, text, text, numeric, integer, text, uuid, text, numeric, text);

create or replace function public.whop_apply_payment(
  p_payment_id text,
  p_user_email text,
  p_plan_id text default '',
  p_plan_name text default '',
  p_amount_usd numeric default 0,
  p_credits integer default 0,
  p_provider text default 'whop',
  p_user_id uuid default null,
  p_status text default 'completed',
  p_expected_usd numeric default null,
  p_currency text default 'usd',
  p_amount_charged numeric default null,
  p_usd_total numeric default null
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
  v_profile_email text;
  v_credits_in integer;
  v_profile_id uuid;
  v_status text;
begin
  v_email := lower(btrim(coalesce(p_user_email, '')));
  v_credits_in := greatest(0, coalesce(p_credits, 0));
  v_status := coalesce(nullif(btrim(coalesce(p_status, '')), ''), 'completed');

  if p_payment_id is null or btrim(p_payment_id) = '' then
    raise exception 'missing_payment_id' using errcode = 'P0001';
  end if;

  -- Who paid: the account id in the metadata first, the email second.
  if p_user_id is not null then
    select id, lower(coalesce(email, ''))
      into v_profile_id, v_profile_email
      from public.profiles
     where id = p_user_id;
  end if;

  if v_profile_id is null and v_email <> '' then
    select id, lower(coalesce(email, ''))
      into v_profile_id, v_profile_email
      from public.profiles
     where lower(email) = v_email
     limit 1;
  end if;

  if v_email = '' and v_profile_email is not null then
    v_email := v_profile_email;
  end if;

  -- A payment we meant to credit but could not match to an account is kept as
  -- user_not_found, never as completed.
  if v_status = 'completed' and v_profile_id is null then
    v_status := 'user_not_found';
  end if;

  -- The unique payment_id decides the race: exactly one caller inserts.
  insert into public.payment_transactions (
    payment_id, user_id, user_email, plan_id, plan_name, amount_usd, expected_usd,
    currency, credits_added, provider, status, amount_charged, usd_total
  )
  values (
    btrim(p_payment_id), v_profile_id, v_email, coalesce(p_plan_id, ''),
    coalesce(p_plan_name, ''), coalesce(p_amount_usd, 0), p_expected_usd,
    lower(coalesce(nullif(btrim(coalesce(p_currency, '')), ''), 'usd')),
    -- Nothing was added to the account unless the payment is completed, so the
    -- log says 0 for a parked payment.
    case when v_status = 'completed' then v_credits_in else 0 end,
    coalesce(p_provider, 'whop'), v_status,
    p_amount_charged, p_usd_total
  )
  on conflict (payment_id) do nothing
  returning id into v_tx_id;

  if v_tx_id is null then
    return jsonb_build_object('credited', false, 'duplicate', true);
  end if;

  -- needs_review / amount_mismatch / user_not_found: logged, not credited.
  if v_status <> 'completed' then
    return jsonb_build_object(
      'credited', false,
      'status', v_status,
      'user_email', v_email,
      'transaction_id', v_tx_id
    );
  end if;

  update public.profiles
     set credits = coalesce(credits, 0) + v_credits_in,
         active = true,
         plan = coalesce(nullif(btrim(coalesce(p_plan_id, '')), ''), plan)
   where id = v_profile_id
  returning credits into v_credits;

  if v_credits is null then
    update public.payment_transactions set status = 'user_not_found' where id = v_tx_id;
    return jsonb_build_object(
      'credited', false,
      'status', 'user_not_found',
      'user_email', v_email,
      'transaction_id', v_tx_id
    );
  end if;

  return jsonb_build_object(
    'credited', true,
    'status', 'completed',
    'user_id', v_profile_id,
    'user_email', v_email,
    'credits_added', v_credits_in,
    'credits', v_credits,
    'transaction_id', v_tx_id
  );
end;
$$;

revoke all on function public.whop_apply_payment(text, text, text, text, numeric, integer, text, uuid, text, numeric, text, numeric, numeric)
  from public, anon, authenticated;
grant execute on function public.whop_apply_payment(text, text, text, text, numeric, integer, text, uuid, text, numeric, text, numeric, numeric)
  to service_role;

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
      select id, payment_id, user_id, user_email, plan_id, plan_name, amount_usd,
             expected_usd, currency, amount_charged, usd_total, credits_added,
             provider, status, created_at
        from public.payment_transactions
       order by created_at desc
       limit greatest(1, least(coalesce(p_limit, 100), 500))
    ) x;

  return rows;
end;
$$;
