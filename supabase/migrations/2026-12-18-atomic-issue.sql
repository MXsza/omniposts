-- ============================================================================
-- Migration 2026-12-18 — issuing an invitation is now ONE atomic operation
--
-- Run this on a project that already has the 2026-12-18 auth/credits schema.
-- It is also folded into supabase/schema.sql for fresh installs.
--
-- What changes and why:
--   * public.issue_invitation(tpl_id, title, payload) writes the invitation row
--     and spends the credit in a single transaction, and returns the new row id
--     only after both are committed. A failure leaves no row and no charge.
--   * public.consume_credit() is dropped. It spent the credit in its own call,
--     so a publish that failed afterwards cost the designer a credit and gave
--     back no link.
--   * the "owner insert invitations" RLS policy is dropped, so no client can
--     create an invitation row directly: the only insert path left is the
--     function above, which always charges. Editing an existing row keeps its
--     UPDATE policy and stays free.
-- ============================================================================

create or replace function public.issue_invitation(
  p_tpl_id text,
  p_title text,
  p_payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  prof public.profiles;
  new_id uuid;
  left_credits integer;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  -- Lock the profile row first so two parallel publishes cannot both read the
  -- same balance and both spend the last credit.
  select * into prof from public.profiles where id = auth.uid() for update;
  if not found then
    raise exception 'no_profile' using errcode = 'P0002';
  end if;

  if p_tpl_id is null or not exists (select 1 from public.templates t where t.id = p_tpl_id) then
    raise exception 'unknown_template' using errcode = 'P0001';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
    raise exception 'bad_payload' using errcode = 'P0001';
  end if;

  if prof.is_owner then
    left_credits := prof.credits;
  else
    if not prof.active then
      raise exception 'inactive' using errcode = 'P0001';
    end if;
    if prof.credits <= 0 then
      raise exception 'no_credits' using errcode = 'P0001';
    end if;
    update public.profiles
       set credits = credits - 1
     where id = prof.id
     returning credits into left_credits;
  end if;

  insert into public.invitations (owner_id, tpl_id, title, payload, is_published)
  values (auth.uid(), p_tpl_id, coalesce(nullif(btrim(p_title), ''), p_tpl_id), p_payload, true)
  returning id into new_id;

  return jsonb_build_object('id', new_id, 'credits', left_credits);
end;
$$;

revoke all on function public.issue_invitation(text, text, jsonb) from public, anon;
grant execute on function public.issue_invitation(text, text, jsonb) to authenticated;

drop policy if exists "owner insert invitations" on public.invitations;

drop function if exists public.consume_credit();

-- Verification (run separately):
--   select proname, prosecdef from pg_proc where proname in ('issue_invitation','consume_credit');
--   select policyname, cmd from pg_policies where tablename = 'invitations';
