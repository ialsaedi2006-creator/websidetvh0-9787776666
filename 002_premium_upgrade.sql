-- Upgrade for existing databases (safe to run more than once).
-- New installs: schema.sql already contains these columns.
alter table public.services add column if not exists image_url text;

alter table public.attorneys
  add column if not exists qualifications_ar text[] not null default '{}',
  add column if not exists qualifications_en text[] not null default '{}',
  add column if not exists languages_ar text[] not null default '{}',
  add column if not exists languages_en text[] not null default '{}',
  add column if not exists email text check (email is null or email like '%@%'),
  add column if not exists linkedin_url text check (linkedin_url is null or linkedin_url like 'https://%');

-- Lets the dashboard chart requests without exposing data to the public (RLS still applies).
create index if not exists appointments_created_idx on public.appointments (created_at);
create index if not exists contact_created_idx on public.contact_messages (created_at);
