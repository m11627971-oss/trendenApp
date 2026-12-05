-- trenden: post view counter. Paste into Supabase SQL Editor and press Run.
alter table public.posts add column if not exists views bigint not null default 0;

create table if not exists public.post_views (
  post_id bigint references public.posts(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (post_id, user_id)
);
alter table public.post_views enable row level security;

create or replace function public.add_view(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then
    update public.posts set views = views + 1 where id = p_id;
  else
    insert into public.post_views (post_id, user_id) values (p_id, auth.uid()) on conflict do nothing;
    get diagnostics n = row_count;
    if n > 0 then
      update public.posts set views = views + 1 where id = p_id and user_id <> auth.uid();
    end if;
  end if;
end $$;

grant execute on function public.add_view(bigint) to anon, authenticated;
