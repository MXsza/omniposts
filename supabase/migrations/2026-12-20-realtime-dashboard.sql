-- ============================================================================
-- Realtime for the dashboard cards.
-- The designer's own profile row (credits / plan / activation) and their
-- invitation rows are published on the realtime channel, so the numbers move
-- while the dashboard is open. Realtime applies the same RLS policies, so a
-- client only ever receives its own rows.
-- REPLICA IDENTITY FULL is needed for DELETE events to carry the row the RLS
-- check looks at.
-- ============================================================================

do $$
begin
  begin
    alter publication supabase_realtime add table public.invitations;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.profiles;
  exception when duplicate_object then null;
  end;
end $$;

alter table public.invitations replica identity full;
alter table public.profiles replica identity full;
