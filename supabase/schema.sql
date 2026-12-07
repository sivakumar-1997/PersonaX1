-- Optional Supabase PostgreSQL schema for external deployments
-- Run this in the Supabase SQL Editor if migrating persistence from Firestore to Supabase.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.icp_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  product_name text not null check (char_length(product_name) between 2 and 120),
  product_url text not null check (char_length(product_url) between 4 and 300),
  features_and_pricing text not null check (char_length(features_and_pricing) between 10 and 3000),
  existing_customers text not null check (char_length(existing_customers) between 4 and 2000),
  summary jsonb not null,
  personas jsonb not null,
  example_companies jsonb not null default '[]'::jsonb,
  reasoning_breakdown jsonb not null,
  sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_icp_profiles_owner_created
  on public.icp_profiles (owner_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.icp_profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can view own ICP profiles"
  on public.icp_profiles for select
  using (auth.uid() = owner_id);

create policy "Users can create own ICP profiles"
  on public.icp_profiles for insert
  with check (auth.uid() = owner_id);

create policy "Users can delete own ICP profiles"
  on public.icp_profiles for delete
  using (auth.uid() = owner_id);
