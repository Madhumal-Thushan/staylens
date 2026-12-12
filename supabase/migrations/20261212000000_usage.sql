-- Daily counters so Google lookups cannot run past the free amounts.
create table public.api_usage (
  day date not null,
  caller text not null,
  action text not null,
  count int not null default 0,
  primary key (day, caller, action)
);

-- No policies: only the server can touch it.
alter table public.api_usage enable row level security;

create function public.take_quota(p_caller text, p_action text, p_per_caller int, p_total int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'utc')::date;
  mine int;
  everyone int;
begin
  -- One request at a time per action, so two cannot both take the last one.
  perform pg_advisory_xact_lock(hashtext(p_action));
  delete from public.api_usage where day < today - 1;

  select coalesce(sum(count) filter (where caller = p_caller), 0), coalesce(sum(count), 0)
    into mine, everyone
    from public.api_usage
    where day = today and action = p_action;

  if mine >= p_per_caller or everyone >= p_total then
    return false;
  end if;

  insert into public.api_usage (day, caller, action, count) values (today, p_caller, p_action, 1)
    on conflict (day, caller, action) do update set count = public.api_usage.count + 1;
  return true;
end;
$$;

revoke all on function public.take_quota(text, text, int, int) from public, anon, authenticated;
grant execute on function public.take_quota(text, text, int, int) to service_role;
