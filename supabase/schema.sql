create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 2 and 24),
  role text not null default 'member' check (role in ('owner','member')),
  created_at timestamptz not null default now()
);

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days'),
  used_at timestamptz,
  used_by uuid references auth.users(id) on delete set null
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'username',''), split_part(new.email,'@',1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.invites enable row level security;

create policy "Users can read own profile" on public.profiles
for select to authenticated using (auth.uid() = id);

create policy "Users can update own username" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id and role = 'member');

create policy "Owner can read profiles" on public.profiles
for select to authenticated using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'owner'));

create policy "Owner can manage invites" on public.invites
for all to authenticated using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'owner'))
with check (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'owner'));

create index if not exists invites_token_idx on public.invites(token);
create index if not exists invites_used_at_idx on public.invites(used_at);
