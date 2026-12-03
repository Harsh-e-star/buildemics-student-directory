create table if not exists public.student_profiles (
  owner uuid primary key references auth.users(id) on delete cascade,
  slug text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  consent boolean not null default false,
  consent_at timestamptz,
  draft jsonb not null default '{}',
  published jsonb,
  published_at timestamptz,
  verified boolean not null default false,
  last_generation_at timestamptz,
  revision integer not null default 0,
  check (consent or published is null),
  check ((published is null) = (published_at is null)),
  check (published is null or slug is not null)
);
alter table public.student_profiles enable row level security;
revoke all on public.student_profiles from public, anon, authenticated;
grant select, insert, update, delete on public.student_profiles to service_role;
create index if not exists student_profiles_directory_idx
  on public.student_profiles (verified desc, published_at desc, slug)
  where consent and published is not null;
