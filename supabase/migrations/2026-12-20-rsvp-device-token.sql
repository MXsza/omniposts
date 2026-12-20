-- ============================================================================
-- Migration 2026-12-20 — one reply per guest device per name per invitation
--
-- A guest who taps the RSVP button twice (or re-sends after a reload) used to
-- create a second row. The fix is not a unique name alone: two different guests
-- can share a name ("محمد"), and one family phone is often handed to more than
-- one guest. So the key is the pair, not either half:
--
--   * same device token + same name  → the same reply sent twice: ignored
--   * same device token + other name → a second guest on that phone: recorded
--   * other device                   → never affected
--
-- Old rows have no token (NULL), and NULLs never collide in a unique index,
-- so nothing existing is touched or refused.
-- ============================================================================

-- The first version of this guard keyed on the device alone, which locked a
-- second guest out of the same phone. Replace it with the name-aware key.
drop index if exists public.rsvps_invitation_client_token_key;

create unique index if not exists rsvps_invitation_client_token_name_key
  on public.rsvps (invitation_id, client_token, lower(btrim(guest_name)));

-- Verification (run separately):
--   select indexname, indexdef from pg_indexes where tablename = 'rsvps';
