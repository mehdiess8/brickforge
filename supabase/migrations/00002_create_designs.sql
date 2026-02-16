-- Designs table for storing user LEGO designs
create table public.designs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  data jsonb default '{}'::jsonb not null,
  thumbnail_path text,
  part_count integer default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.designs enable row level security;

-- Policies
create policy "Users can view own designs"
  on public.designs for select
  using (auth.uid() = user_id);

create policy "Users can insert own designs"
  on public.designs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own designs"
  on public.designs for update
  using (auth.uid() = user_id);

create policy "Users can delete own designs"
  on public.designs for delete
  using (auth.uid() = user_id);

-- Index for dashboard queries (sorted by updated_at)
create index designs_user_updated_idx on public.designs (user_id, updated_at desc);
