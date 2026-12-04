-- Social Research Desk: initial database setup (Phase 4).
--
-- Two tables:
--   clients              the clients a user researches for
--   research_references  saved references (articles, social posts, notes)
--
-- Privacy: Row Level Security (RLS) is on for both tables. A signed-in user
-- can only read, add, change and delete their OWN rows. Signed-out visitors
-- get no access at all.
--
-- How to apply: Supabase dashboard > SQL Editor > New query > paste > Run.

-- ---------------------------------------------------------------------------
-- Clients
-- ---------------------------------------------------------------------------
create table public.clients (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 200),
  industry    text not null default '' check (char_length(industry) <= 200),
  website     text not null default '' check (char_length(website) <= 2000),
  description text not null default '' check (char_length(description) <= 5000),
  created_at  timestamptz not null default now(),
  -- Lets references point at (client, owner) so a reference can never be
  -- attached to someone else's client.
  unique (id, user_id)
);

-- One client name per user (not case sensitive).
create unique index clients_user_name_key on public.clients (user_id, lower(btrim(name)));

-- ---------------------------------------------------------------------------
-- References
-- ---------------------------------------------------------------------------
create table public.research_references (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  client_id     uuid not null,
  title         text not null check (char_length(btrim(title)) between 1 and 500),
  url           text not null check (url ~* '^https?://' and char_length(url) <= 2000),
  type          text not null check (char_length(type) between 1 and 100),
  tags          text[] not null default '{}' check (cardinality(tags) <= 50),
  why           text not null default '' check (char_length(why) <= 10000),
  selected_text text not null default '' check (char_length(selected_text) <= 20000),
  author        text not null default '' check (char_length(author) <= 300),
  -- Social posts only (empty for articles and other pages)
  platform      text not null default '' check (platform in ('', 'LinkedIn', 'X', 'Instagram', 'Facebook', 'TikTok', 'YouTube', 'Threads')),
  account       text not null default '' check (char_length(account) <= 300),
  post_format   text not null default '' check (char_length(post_format) <= 50),
  screenshot_url text check (screenshot_url is null or char_length(screenshot_url) <= 2000),
  source        text not null default 'manual' check (source in ('extension', 'manual')),
  created_at    timestamptz not null default now(),
  -- Deleting a client deletes its references (decided by the product owner 2026-12-04).
  foreign key (client_id, user_id) references public.clients (id, user_id) on delete cascade
);

create index research_references_user_created_idx on public.research_references (user_id, created_at desc);
create index research_references_client_idx on public.research_references (client_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: users only see and change their own rows
-- ---------------------------------------------------------------------------
alter table public.clients enable row level security;
alter table public.research_references enable row level security;

create policy "Users can read their own clients" on public.clients
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can add their own clients" on public.clients
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can change their own clients" on public.clients
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users can delete their own clients" on public.clients
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Users can read their own references" on public.research_references
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can add their own references" on public.research_references
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can change their own references" on public.research_references
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users can delete their own references" on public.research_references
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Signed-out visitors (the "anon" role) get no access to these tables at all.
revoke all on public.clients, public.research_references from anon;
grant select, insert, update, delete on public.clients, public.research_references to authenticated;

-- ---------------------------------------------------------------------------
-- Starting clients: every new account begins with the Ethinos team's clients.
-- (For your own install, edit this list or drop the trigger.)
-- ---------------------------------------------------------------------------
create function public.add_starting_clients()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.clients (user_id, name) values
    (new.id, 'Amazon Ads'),
    (new.id, 'Capgemini India'),
    (new.id, 'Ankit Jindal'),
    (new.id, 'GDAI'),
    (new.id, 'Kirloskar Electric'),
    (new.id, 'Ester Industries'),
    (new.id, 'Experian India'),
    (new.id, 'Crown Information Management'),
    (new.id, 'Mastek'),
    (new.id, 'Nasscom');
  return new;
end;
$$;

revoke execute on function public.add_starting_clients() from public, anon, authenticated;

create trigger on_auth_user_created_add_starting_clients
  after insert on auth.users
  for each row execute function public.add_starting_clients();
