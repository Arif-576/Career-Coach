create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  course_key text not null,
  title text not null check (char_length(title) between 2 and 200),
  url text not null,
  status text not null default 'saved' check (status in ('saved','started','completed')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_key)
);
create index if not exists learning_progress_user_updated_idx on public.learning_progress(user_id, updated_at desc);
alter table public.learning_progress enable row level security;
