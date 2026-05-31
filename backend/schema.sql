-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Transcripts table
create table if not exists public.transcripts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  text text not null,
  confidence numeric(5,1) default 0,
  duration_seconds numeric(8,1) default 0,
  filename text,
  language text default 'en-US',
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.transcripts enable row level security;

-- Policy: users can only see their own transcripts
create policy "Users can view own transcripts"
  on public.transcripts for select
  using (auth.uid() = user_id);

create policy "Users can insert own transcripts"
  on public.transcripts for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own transcripts"
  on public.transcripts for delete
  using (auth.uid() = user_id);

-- Index for fast queries
create index if not exists transcripts_user_id_idx on public.transcripts(user_id);
create index if not exists transcripts_created_at_idx on public.transcripts(created_at desc);
