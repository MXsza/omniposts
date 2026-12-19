-- ============================================================================
-- platform_settings — public key/value settings the site reads at runtime
-- (the Vodafone Cash number and the WhatsApp number that receives transfers).
-- Anyone may read; only the owner may write, through admin_set_setting().
-- ============================================================================

create table if not exists public.platform_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.platform_settings enable row level security;

drop policy if exists "public read platform settings" on public.platform_settings;
create policy "public read platform settings"
  on public.platform_settings for select
  to anon, authenticated
  using (true);

-- No insert/update/delete policy: writes happen only inside this function,
-- which re-checks is_owner itself and only accepts the known keys.
create or replace function public.admin_set_setting(p_key text, p_value text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  prof public.profiles;
  clean text;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  select * into prof from public.profiles where id = auth.uid();
  if not found or not prof.is_owner then
    raise exception 'not_owner' using errcode = 'P0001';
  end if;
  if p_key is null or p_key not in ('vodafone_cash_number', 'whatsapp_number') then
    raise exception 'bad_key' using errcode = 'P0001';
  end if;
  clean := btrim(coalesce(p_value, ''));
  insert into public.platform_settings (key, value, updated_at)
  values (p_key, clean, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  return jsonb_build_object('key', p_key, 'value', clean);
end;
$$;

grant execute on function public.admin_set_setting(text, text) to authenticated;

insert into public.platform_settings (key, value) values
  ('vodafone_cash_number', '01021022425'),
  ('whatsapp_number', '01021022425')
on conflict (key) do nothing;
