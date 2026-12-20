-- ============================================================================
-- Migration 2026-12-20 — one reply per guest device per invitation
--
-- A guest who taps the RSVP button twice (or re-sends after a reload) used to
-- create a second row. The fix is not a unique name: two different guests can
-- share a name ("محمد"), and they must both be able to reply.
--
-- So the browser keeps a random token of its own and sends it with the reply.
-- A second reply with the same token for the same invitation is ignored by the
-- database, and a different device (a different token) is never affected.
--
-- Old rows have no token (NULL), and NULLs never collide in a unique index,
-- so nothing existing is touched or refused.
-- ============================================================================

alter table public.rsvps add column if not exists client_token text;

create unique index if not exists rsvps_invitation_client_token_key
  on public.rsvps (invitation_id, client_token);

-- Verification (run separately):
--   select count(*), count(client_token) from public.rsvps;
--   select indexname from pg_indexes where tablename = 'rsvps';
