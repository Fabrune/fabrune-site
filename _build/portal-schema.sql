-- Fabrune client portal: Supabase schema.
-- Run once in Supabase: SQL Editor -> New query -> paste all -> Run.
-- Clients can only READ rows that belong to their own company (row level security).
-- Jesper edits everything in Table Editor (the dashboard bypasses RLS).

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  org_nr text,
  created_at timestamptz not null default now()
);

-- Which logged-in users belong to which client. One client can have several users.
create table public.client_members (
  client_id uuid not null references public.clients(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (client_id, user_id)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  name text not null,
  service text,                       -- e.g. 'Automation & AI'
  status text not null default 'planned' check (status in ('planned','active','review','paused','done')),
  progress int check (progress between 0 and 100),  -- empty = calculated from tasks
  summary text,
  start_date date,
  target_date date,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  note text,
  status text not null default 'todo' check (status in ('todo','doing','done')),
  due date,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  body text,
  created_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  number text not null,
  description text,
  issued date not null default current_date,
  due date,
  total numeric(12,2),                -- amount incl. VAT, SEK
  status text not null default 'unpaid' check (status in ('unpaid','paid','overdue','credited')),
  file_path text,                     -- path in storage bucket 'portal', e.g. '<client id>/faktura-2026-0007.pdf'
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  kind text,                          -- 'Proposal', 'Agreement', 'Report' ...
  file_path text,                     -- path in storage bucket 'portal'
  created_at timestamptz not null default now()
);

-- Helper: the client ids of the logged-in user.
create or replace function public.my_client_ids() returns setof uuid
language sql stable security definer set search_path = public as
$$ select client_id from public.client_members where user_id = auth.uid() $$;

alter table public.clients enable row level security;
alter table public.client_members enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.updates enable row level security;
alter table public.invoices enable row level security;
alter table public.documents enable row level security;

create policy "read own client" on public.clients for select to authenticated using (id in (select public.my_client_ids()));
create policy "read own membership" on public.client_members for select to authenticated using (user_id = auth.uid());
create policy "read own projects" on public.projects for select to authenticated using (client_id in (select public.my_client_ids()));
create policy "read own tasks" on public.tasks for select to authenticated
  using (project_id in (select id from public.projects where client_id in (select public.my_client_ids())));
create policy "read own updates" on public.updates for select to authenticated
  using (project_id in (select id from public.projects where client_id in (select public.my_client_ids())));
create policy "read own invoices" on public.invoices for select to authenticated using (client_id in (select public.my_client_ids()));
create policy "read own documents" on public.documents for select to authenticated using (client_id in (select public.my_client_ids()));

-- Explicit read access for logged-in users (rows are still filtered by the policies above).
grant usage on schema public to authenticated;
grant select on public.clients, public.client_members, public.projects, public.tasks, public.updates, public.invoices, public.documents to authenticated;
grant execute on function public.my_client_ids() to authenticated;

-- Private file bucket. Files go in a folder named after the client id: '<client id>/file.pdf'.
insert into storage.buckets (id, name, public) values ('portal', 'portal', false) on conflict (id) do nothing;
create policy "read own files" on storage.objects for select to authenticated
  using (bucket_id = 'portal' and (storage.foldername(name))[1] in (select id::text from public.my_client_ids()));
