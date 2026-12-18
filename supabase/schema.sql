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

-- Authenticated designers can create / update / delete ONLY their own invitations
drop policy if exists "owner insert invitations" on public.invitations;
create policy "owner insert invitations"
  on public.invitations for insert
  to authenticated
  with check (auth.uid() = owner_id);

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

-- Seed the 7 active templates
insert into public.templates (id, category, name_ar, name_en, cover_url, template_url) values
  ('qasr_crystal',   'wedding', 'قصر الكريستال والورود', 'Crystal & Roses Palace', 'assets/img/qasr_crystal/cover_thumb.webp',   'templates/qasr_crystal.html'),
  ('layla_zomorod',  'wedding', 'ليلة الزمرد الملكي',    'Royal Emerald Night',    'assets/img/layla_zomorod/cover_thumb.webp',  'templates/layla_zomorod.html'),
  ('harir_burgundy', 'wedding', 'حرير البرجندي والورود', 'Burgundy Silk & Roses',  'assets/img/harir_burgundy/cover_thumb.webp', 'templates/harir_burgundy.html'),
  ('lulu_porcelain', 'wedding', 'لؤلؤ وبورسلان',         'Pearl & Porcelain',      'assets/img/lulu_porcelain/cover_thumb.webp', 'templates/lulu_porcelain.html'),
  ('harir_kuhli',    'wedding', 'حرير كحلي ملكي',        'Royal Navy Silk',        'assets/img/harir_kuhli/cover_thumb.webp',    'templates/harir_kuhli.html'),
  ('thurya_blush',   'wedding', 'ثريا بلاش',             'Blush Chandelier',       'assets/img/thurya_blush/cover_thumb.webp',   'templates/thurya_blush.html'),
  ('qasr_al_tawous', 'wedding', 'قصر الطاووس',           'Peacock Palace',         'assets/img/qasr_al_tawous/cover_thumb.webp', 'templates/qasr_al_tawous.html')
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
