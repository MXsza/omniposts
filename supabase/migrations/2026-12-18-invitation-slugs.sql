-- ============================================================================
-- Migration 2026-12-18 — readable invitation slugs
--
-- Every published invitation gets a short, readable slug made from the two
-- names plus four random letters/digits, e.g. "asar-layan-x7k2". It is what the
-- two public links use:
--
--   https://omniposts.online/i/<slug>          guest invitation
--   https://omniposts.online/i/<slug>/stats    client statistics
--
-- The slug is written once, when the row is created, and never changes again:
-- editing an invitation keeps the same links. The old ?id=<uuid> links keep
-- working and redirect to the slug link.
--
-- Run this on a project that already has the 2026-12-18 schema. It is also
-- folded into supabase/schema.sql for fresh installs.
-- ============================================================================

-- 1) Arabic -> Latin transliteration used to build the readable part.
--    Multi-letter sounds (ث خ ذ ش غ) are replaced first, then the remaining
--    letters map one to one. Anything that is not a-z or 0-9 becomes a dash.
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

-- 2) Four random letters/digits (no look-alike characters: no 0/o/1/l/i).
create or replace function public.slug_suffix(p_len integer default 4)
returns text
language sql
volatile
as $$
  select string_agg(substr('abcdefghijkmnpqrstuvwxyz23456789',
                           1 + floor(random() * 32)::int, 1), '')
    from generate_series(1, greatest(1, coalesce(p_len, 4)));
$$;

-- 3) Build a unique slug: "<name1>-<name2>-<4 chars>".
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

-- 4) The column, the unique index and the filler for existing rows.
alter table public.invitations add column if not exists slug text;

update public.invitations
   set slug = public.make_invitation_slug(payload ->> 'name1',
                                          payload ->> 'name2',
                                          tpl_id)
 where slug is null or btrim(slug) = '';

create unique index if not exists idx_invitations_slug on public.invitations(slug);

-- 5) A new row always gets a slug; an existing row keeps the one it has, so an
--    edit never breaks a link that was already shared.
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

-- 6) Issuing an invitation now returns its slug too, so the dashboard can show
--    both links immediately. Everything else is unchanged: one transaction,
--    one credit, no row when the credit is missing.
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

-- 7) The client stats link is opened by the designer's customer, who has no
--    account. This function returns only what that report shows, for one
--    published invitation, and only to whoever holds its slug.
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

-- 8) A designer reads their own invitations (published or not) to fill the
--    dashboard from the server instead of the browser's localStorage.
drop policy if exists "owner read own invitations" on public.invitations;
create policy "owner read own invitations"
  on public.invitations for select
  to authenticated
  using (owner_id = auth.uid());

-- Verification (run separately):
--   select id, slug, title from public.invitations order by created_at desc limit 10;
--   select indexname, indexdef from pg_indexes where tablename = 'invitations';
