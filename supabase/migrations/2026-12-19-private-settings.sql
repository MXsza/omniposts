-- ============================================================================
-- private_settings — server-only key/value store
-- 2026-12-19
--
-- One job: hold the Whop webhook signing secret (whop_webhook_secret) and the
-- webhook id (whop_webhook_id) so the secret never sits in the frontend, in
-- git, or in a file anyone has to copy by hand. The Edge Function writes it
-- through the service role when it creates the webhook, and reads it back with
-- the service role when a webhook arrives.
--
-- RLS is on with NO policies and the anon/authenticated grants are revoked, so
-- only the service role (which bypasses RLS) can read or write it.
-- ============================================================================

create table if not exists public.private_settings (
  key text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

alter table public.private_settings enable row level security;

revoke all on public.private_settings from public;
revoke all on public.private_settings from anon;
revoke all on public.private_settings from authenticated;
