create table public.yasmintype_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision bigint not null check (revision > 0),
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.yasmintype_progress enable row level security;

revoke all on public.yasmintype_progress from anon, authenticated;
grant select on public.yasmintype_progress to authenticated;

create policy "Users read their own progress"
  on public.yasmintype_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.save_yasmintype_progress(p_progress jsonb, p_expected_revision bigint)
returns table (revision bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved_revision bigint;
begin
  if auth.uid() is null or p_expected_revision is null or p_expected_revision < 0
    or p_progress is null or jsonb_typeof(p_progress) <> 'object'
    or pg_column_size(p_progress) > 1000000 then
    raise exception 'Invalid progress or unauthenticated request';
  end if;

  if p_expected_revision = 0 then
    insert into public.yasmintype_progress as p (user_id, revision, progress)
    values (auth.uid(), 1, p_progress)
    on conflict (user_id) do nothing
    returning p.revision into saved_revision;
  else
    update public.yasmintype_progress as p
    set progress = p_progress, revision = p.revision + 1, updated_at = now()
    where p.user_id = auth.uid() and p.revision = p_expected_revision
    returning p.revision into saved_revision;
  end if;

  if saved_revision is not null then
    return query select saved_revision;
  end if;
end;
$$;

revoke all on function public.save_yasmintype_progress(jsonb, bigint) from public, anon;
grant execute on function public.save_yasmintype_progress(jsonb, bigint) to authenticated;
