-- ============================================================================
-- Omniposts.online — Production Supabase Schema + Row Level Security (RLS)
-- Run this entire file inside Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1) Templates catalog table
create table if not exists public.templates (
  id text primary key,
  category text not null,
  name_ar text not null,
  name_en text not null,
  cover_url text,
  template_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2) Invitations table (stores each designer's customized invitation JSON)
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  tpl_id text not null references public.templates(id) on update cascade,
  title text not null,
  payload jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) RSVPs & Wishes table (linked to invitation)
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 120),
  status text not null check (status in ('yes', 'no')),
  guest_count integer not null default 1 check (guest_count between 1 and 20),
  wish text check (char_length(coalesce(wish, '')) <= 600),
  created_at timestamptz not null default now()
);

create index if not exists idx_rsvps_invitation_id on public.rsvps(invitation_id);
create index if not exists idx_invitations_owner_id on public.invitations(owner_id);

-- ============================================================================
-- ENABLE STRICT ROW LEVEL SECURITY (RLS) — Safe for public anon key!
-- ============================================================================
alter table public.templates enable row level security;
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;

-- Templates: anyone can read active templates
drop policy if exists "public read active templates" on public.templates;
create policy "public read active templates"
  on public.templates for select
  to anon, authenticated
  using (is_active = true);

-- Invitations: guests (anon) can read ONLY published invitations (fetched by UUID)
drop policy if exists "public read published invitations" on public.invitations;
create policy "public read published invitations"
  on public.invitations for select
  to anon, authenticated
  using (is_published = true);

-- Authenticated designers can update / delete ONLY their own invitations.
-- There is deliberately NO insert policy: a new invitation row can only be
-- created by public.issue_invitation(), which spends the credit in the same
-- transaction. That closes the old "insert without paying" path.
drop policy if exists "owner insert invitations" on public.invitations;

drop policy if exists "owner update invitations" on public.invitations;
create policy "owner update invitations"
  on public.invitations for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "owner delete invitations" on public.invitations;
create policy "owner delete invitations"
  on public.invitations for delete
  to authenticated
  using (auth.uid() = owner_id);

-- RSVPs: anyone (anon) can submit an RSVP to a published invitation
drop policy if exists "public submit rsvp" on public.rsvps;
create policy "public submit rsvp"
  on public.rsvps for insert
  to anon, authenticated
  with check (
    exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.is_published = true
    )
  );

-- Owners can read all RSVPs on their invitations
drop policy if exists "owner read rsvps" on public.rsvps;
create policy "owner read rsvps"
  on public.rsvps for select
  to authenticated
  using (
    exists (
      select 1 from public.invitations i
      where i.id = rsvps.invitation_id and i.owner_id = auth.uid()
    )
  );

-- ============================================================================
-- READABLE SLUGS — the two public links use a slug, not the row uuid:
--   https://omniposts.online/i/<slug>          guest invitation
--   https://omniposts.online/i/<slug>/stats    client statistics
-- The slug is written once, when the row is created, and never changes again.
-- Old ?id=<uuid> links keep working and redirect to the slug link.
-- ============================================================================

-- Arabic -> Latin transliteration used to build the readable part of a slug.
create or replace function public.slugify_text(p_text text)
returns text
language plpgsql
immutable
as $$
declare
  s text := lower(coalesce(p_text, ''));
begin
  s := replace(s, 'أ', 'a'); s := replace(s, 'إ', 'i'); s := replace(s, 'آ', 'a');
  s := replace(s, 'ٱ', 'a'); s := replace(s, 'ة', 'h'); s := replace(s, 'ى', 'y');
  s := replace(s, 'ئ', 'y'); s := replace(s, 'ؤ', 'w'); s := replace(s, 'ء', '');
  s := replace(s, 'ث', 'th'); s := replace(s, 'خ', 'kh'); s := replace(s, 'ذ', 'dh');
  s := replace(s, 'ش', 'sh'); s := replace(s, 'غ', 'gh'); s := replace(s, 'ض', 'd');
  s := replace(s, 'ظ', 'z'); s := replace(s, 'ع', 'a'); s := replace(s, 'ح', 'h');
  s := replace(s, 'ق', 'q'); s := replace(s, 'ص', 's'); s := replace(s, 'ط', 't');
  s := translate(s, 'ابتجدرزسفكلمنهوي', 'abtjdrzsfklmnhwy');
  s := regexp_replace(s, '[^a-z0-9]+', '-', 'g');
  s := regexp_replace(s, '-+', '-', 'g');
  return btrim(s, '-');
end;
$$;

-- Four random letters/digits, without look-alike characters (no 0/o/1/l/i).
create or replace function public.slug_suffix(p_len integer default 4)
returns text
language sql
volatile
as $$
  select string_agg(substr('abcdefghijkmnpqrstuvwxyz23456789',
                           1 + floor(random() * 32)::int, 1), '')
    from generate_series(1, greatest(1, coalesce(p_len, 4)));
$$;

-- Build a unique slug: "<name1>-<name2>-<4 chars>".
create or replace function public.make_invitation_slug(
  p_name1 text,
  p_name2 text,
  p_fallback text default null
)
returns text
language plpgsql
volatile
as $$
declare
  a text := public.slugify_text(p_name1);
  b text := public.slugify_text(p_name2);
  base text;
  candidate text;
  guard integer := 0;
begin
  if a <> '' and b <> '' then
    base := a || '-' || b;
  elsif a <> '' then
    base := a;
  else
    base := b;
  end if;
  if base = '' then base := public.slugify_text(p_fallback); end if;
  if base = '' then base := 'invitation'; end if;

  base := btrim(left(base, 48), '-');
  if base = '' then base := 'invitation'; end if;

  loop
    candidate := base || '-' || public.slug_suffix(4);
    exit when not exists (select 1 from public.invitations i where i.slug = candidate);
    guard := guard + 1;
    if guard >= 20 then
      candidate := base || '-' || public.slug_suffix(8);
      exit;
    end if;
  end loop;

  return candidate;
end;
$$;

alter table public.invitations add column if not exists slug text;

update public.invitations
   set slug = public.make_invitation_slug(payload ->> 'name1',
                                          payload ->> 'name2',
                                          tpl_id)
 where slug is null or btrim(slug) = '';

create unique index if not exists idx_invitations_slug on public.invitations(slug);

-- A new row always gets a slug; an existing row keeps the one it has, so an
-- edit never breaks a link that was already shared.
create or replace function public.set_invitation_slug()
returns trigger
language plpgsql
as $$
begin
  if new.slug is null or btrim(new.slug) = '' then
    new.slug := public.make_invitation_slug(new.payload ->> 'name1',
                                            new.payload ->> 'name2',
                                            new.tpl_id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_invitation_slug on public.invitations;
create trigger trg_invitation_slug
  before insert or update on public.invitations
  for each row
  execute function public.set_invitation_slug();

-- The client stats link is opened by the designer's customer, who has no
-- account. This returns only what that report shows, for one published
-- invitation, and only to whoever holds its slug.
create or replace function public.invitation_public_stats(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
           'id', i.id,
           'slug', i.slug,
           'tpl_id', i.tpl_id,
           'title', i.title,
           'name1', i.payload ->> 'name1',
           'name2', i.payload ->> 'name2',
           'venue', i.payload ->> 'venue',
           'datetime', i.payload ->> 'datetime',
           'rsvps', coalesce((
             select jsonb_agg(jsonb_build_object(
                      'name', r.guest_name,
                      'status', r.status,
                      'count', r.guest_count,
                      'wish', r.wish,
                      'at', r.created_at
                    ) order by r.created_at desc)
               from public.rsvps r
              where r.invitation_id = i.id
           ), '[]'::jsonb)
         )
    from public.invitations i
   where i.slug = p_slug
     and i.is_published = true;
$$;

revoke all on function public.invitation_public_stats(text) from public;
grant execute on function public.invitation_public_stats(text) to anon, authenticated;

-- A designer reads their own invitations (published or not) to fill the
-- dashboard from the server instead of the browser's localStorage.
drop policy if exists "owner read own invitations" on public.invitations;
create policy "owner read own invitations"
  on public.invitations for select
  to authenticated
  using (owner_id = auth.uid());

-- Seed the 8 active templates
insert into public.templates (id, category, name_ar, name_en, cover_url, template_url) values
  ('qasr_crystal',   'wedding', 'قصر الكريستال والورود', 'Crystal & Roses Palace', 'assets/img/qasr_crystal/cover_thumb.webp',   'templates/qasr_crystal.html'),
  ('layla_zomorod',  'wedding', 'ليلة الزمرد الملكي',    'Royal Emerald Night',    'assets/img/layla_zomorod/cover_thumb.webp',  'templates/layla_zomorod.html'),
  ('harir_burgundy', 'wedding', 'حرير البرجندي والورود', 'Burgundy Silk & Roses',  'assets/img/harir_burgundy/cover_thumb.webp', 'templates/harir_burgundy.html'),
  ('lulu_porcelain', 'wedding', 'لؤلؤ وبورسلان',         'Pearl & Porcelain',      'assets/img/lulu_porcelain/cover_thumb.webp', 'templates/lulu_porcelain.html'),
  ('harir_kuhli',    'wedding', 'حرير كحلي ملكي',        'Royal Navy Silk',        'assets/img/harir_kuhli/cover_thumb.webp',    'templates/harir_kuhli.html'),
  ('thurya_blush',   'wedding', 'ثريا بلاش',             'Blush Chandelier',       'assets/img/thurya_blush/cover_thumb.webp',   'templates/thurya_blush.html'),
  ('qasr_al_tawous', 'wedding', 'قصر الطاووس',           'Peacock Palace',         'assets/img/qasr_al_tawous/cover_thumb.webp', 'templates/qasr_al_tawous.html'),
  ('barq_al_dhahab', 'wedding', 'بريق الذهب والليل',     'Gold & Night Sparkle',   'assets/img/barq_al_dhahab/cover_thumb.webp', 'templates/barq_al_dhahab.html')
on conflict (id) do update set
  name_ar = excluded.name_ar,
  name_en = excluded.name_en,
  cover_url = excluded.cover_url,
  template_url = excluded.template_url;

-- ============================================================================
-- STORAGE BUCKET SETUP (Create in Dashboard -> Storage -> New Bucket):
--   Bucket name: invitations-assets
--   Public bucket: ON (so guests can view background/couple images fast via CDN)
-- Then add Storage RLS policy:
--   - SELECT: public (anon, authenticated)
--   - INSERT: authenticated only
-- ============================================================================

-- ============================================================================
-- AUTH: designer accounts live in Supabase Auth (auth.users) with one row in
-- public.profiles per account. Added 2026-12-18.
--
-- Rules enforced by the database, not by the website code:
--   * a new signup gets a profile with is_owner = false, active = false, credits = 0
--   * the client can only read profiles (own row, or every row for the owner)
--   * there is no policy that lets the client write is_owner, active or credits
--   * credits are spent only through public.issue_invitation()
--   * the owner changes designers only through public.admin_update_designer(),
--     which re-checks is_owner inside the database
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  plan text,
  is_owner boolean not null default false,
  active boolean not null default false,
  credits integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper used by the policies and the admin function. SECURITY DEFINER so the
-- lookup does not recurse through profiles' own RLS.
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select p.is_owner from public.profiles p where p.id = auth.uid()), false);
$$;

revoke all on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated, service_role;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

drop policy if exists "profiles owner reads all" on public.profiles;
create policy "profiles owner reads all"
  on public.profiles for select
  to authenticated
  using (public.is_owner());

-- Every new account gets a plain profile. Owner is NEVER decided here:
-- an email address is not proof that someone owns the mailbox, so the owner
-- flag is granted once, to a specific verified user id (see the note below).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, is_owner, active, credits)
  values (new.id, new.email, nullif(new.raw_user_meta_data->>'full_name', ''), false, false, 0)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Issue one invitation AND spend one credit in a single transaction.
-- This replaced public.consume_credit(): that function spent the credit in its
-- own call, so a publish that failed afterwards left the designer with one
-- credit less and no link. Here the row insert and the credit update commit
-- together or not at all, and the function returns the new row id only after
-- both are written. The owner never spends. The client cannot decrement credits
-- by any other route, and cannot insert an invitation row at all.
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
  new_slug text;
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
  returning id, slug into new_id, new_slug;

  return jsonb_build_object('id', new_id, 'slug', new_slug, 'credits', left_credits);
end;
$$;

revoke all on function public.issue_invitation(text, text, jsonb) from public, anon;
grant execute on function public.issue_invitation(text, text, jsonb) to authenticated;

-- The old split call is removed: it could charge a credit without writing a row.
drop function if exists public.consume_credit();

-- Admin panel writes. is_owner is checked here, so a non-owner client call fails
-- with "not_owner" even though it uses the same public API.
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
begin
  if not public.is_owner() then
    raise exception 'not_owner' using errcode = '42501';
  end if;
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
  return jsonb_build_object('id', row_out.id, 'email', row_out.email, 'credits', row_out.credits, 'plan', row_out.plan, 'active', row_out.active, 'is_owner', row_out.is_owner);
end;
$$;

revoke all on function public.admin_update_designer(uuid, integer, text, text, boolean) from public, anon;
grant execute on function public.admin_update_designer(uuid, integer, text, text, boolean) to authenticated;

-- ============================================================================
-- OWNER GRANT (run once, by hand, on a project that already has accounts).
-- Replace the uuid with the id of the owner's confirmed auth.users row:
--
--   select id, email, email_confirmed_at from auth.users where lower(email) = '...';
--
--   update public.profiles
--      set is_owner = true, active = true, credits = greatest(credits, 999999)
--    where id = '<owner-auth-user-uuid>'::uuid;
--
-- No trigger, function or policy grants owner from an email address.
-- ============================================================================

-- ============================================================================
-- PLATFORM SETTINGS (public read, owner-only write)
-- The site reads the Vodafone Cash number and the WhatsApp number from here.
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
  -- Per-template preview links are stored as tpl_preview:<template id>.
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

insert into public.platform_settings (key, value) values
  ('vodafone_cash_number', '01021022425'),
  ('whatsapp_number', '01021022425')
on conflict (key) do nothing;
