-- Enable pgvector extension (in extensions schema, which Supabase exposes to search_path)
create extension if not exists vector with schema extensions;

-- Ensure the vector type is accessible
set search_path = public, extensions;

-- StableText2Brick dataset table
create table public.brick_structures (
  id uuid primary key default gen_random_uuid(),
  structure_id text unique not null,
  category text not null,
  caption text not null,
  bricks text not null,
  brick_count integer not null,
  embedding vector(1536) not null,
  created_at timestamptz default now()
);

-- IVFFlat index for fast cosine similarity search
create index brick_structures_embedding_idx
  on public.brick_structures using ivfflat (embedding vector_cosine_ops) with (lists = 100);

create index brick_structures_category_idx on public.brick_structures (category);

-- Public read access (dataset is MIT licensed)
alter table public.brick_structures enable row level security;
create policy "Public read" on public.brick_structures for select using (true);

-- Vector similarity search function
create or replace function match_brick_structures(
  query_embedding vector(1536),
  match_count int default 5
)
returns table (
  id uuid,
  category text,
  caption text,
  bricks text,
  brick_count int,
  similarity float
)
language sql stable as $$
  select
    bs.id,
    bs.category,
    bs.caption,
    bs.bricks,
    bs.brick_count,
    1 - (bs.embedding <=> query_embedding) as similarity
  from public.brick_structures bs
  order by bs.embedding <=> query_embedding
  limit match_count;
$$;
