-- Public aggregate for the catalog's "most used" order: how many published
-- invitations each template has produced. Counts only — never invitation rows.
create or replace function public.template_usage_counts()
returns table (tpl_id text, uses bigint)
language sql
security definer
set search_path = public
stable
as $$
  select i.tpl_id, count(*)::bigint
  from public.invitations i
  where i.is_published = true
  group by i.tpl_id;
$$;

revoke all on function public.template_usage_counts() from public;
grant execute on function public.template_usage_counts() to anon, authenticated;
