-- ============================================================================
-- Per-template preview links — the owner pastes a live preview URL for each
-- template in the admin panel, and every visitor who taps the eye button gets
-- that URL (falling back to the built-in template when the field is empty).
-- Stored in public.platform_settings under the key tpl_preview:<template id>
-- so the link is shared with all visitors, not just the owner's browser.
-- Only admin_set_setting() writes them, and it re-checks is_owner itself.
-- ============================================================================

create or replace function public.admin_set_setting(p_key text, p_value text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  prof public.profiles;
  clean text;
  is_preview boolean;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  select * into prof from public.profiles where id = auth.uid();
  if not found or not prof.is_owner then
    raise exception 'not_owner' using errcode = 'P0001';
  end if;
  is_preview := (p_key ~ '^tpl_preview:[a-z0-9_]{2,40}$');
  if p_key is null or not (p_key in ('vodafone_cash_number', 'whatsapp_number') or is_preview) then
    raise exception 'bad_key' using errcode = 'P0001';
  end if;
  clean := btrim(coalesce(p_value, ''));
  if is_preview and clean <> '' and clean !~* '^https?://[^[:space:]]+$' then
    raise exception 'bad_url' using errcode = 'P0001';
  end if;
  insert into public.platform_settings (key, value, updated_at)
  values (p_key, clean, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  return jsonb_build_object('key', p_key, 'value', clean);
end;
$$;

grant execute on function public.admin_set_setting(text, text) to authenticated;
