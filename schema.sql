-- =====================================================================
-- Al-Raya Law Firm — Supabase schema, security policies and functions
-- Run this once in the Supabase SQL editor, then run seed.sql.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Admins ---------------------------------------------------
-- Only users listed here can use the dashboard. Add a user after
-- creating them in Authentication → Users:
--   insert into public.admins (user_id) values ('<auth user uuid>');
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Content tables -------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  icon text not null default 'scale',
  title_ar text not null, title_en text not null default '',
  summary_ar text not null default '', summary_en text not null default '',
  body_ar text not null default '', body_en text not null default '',
  image_url text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.attorneys (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_ar text not null, name_en text not null default '',
  role_ar text not null default '', role_en text not null default '',
  bio_ar text not null default '', bio_en text not null default '',
  specialties_ar text[] not null default '{}', specialties_en text[] not null default '{}',
  years_experience int check (years_experience is null or years_experience between 0 and 70),
  photo_url text,
  qualifications_ar text[] not null default '{}', qualifications_en text[] not null default '{}',
  languages_ar text[] not null default '{}', languages_en text[] not null default '{}',
  email text check (email is null or email like '%@%'),
  linkedin_url text check (linkedin_url is null or linkedin_url like 'https://%'),
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_ar text not null, name_en text not null default '',
  is_published boolean not null default true
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category_id uuid references public.categories (id) on delete set null,
  title_ar text not null, title_en text not null default '',
  excerpt_ar text not null default '', excerpt_en text not null default '',
  content_ar text not null default '', content_en text not null default '',
  cover_url text,
  published_at timestamptz not null default now(),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_label_ar text not null, client_label_en text not null default '',
  quote_ar text not null, quote_en text not null default '',
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Client data (sensitive) ------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  phone text not null check (phone ~ '^05[0-9]{8}$'),
  email text not null check (char_length(email) <= 150 and email like '%@%'),
  service_id uuid references public.services (id) on delete set null,
  attorney_id uuid references public.attorneys (id) on delete set null,
  preferred_date date not null,
  preferred_time time not null,
  meeting_type text not null check (meeting_type in ('office', 'online', 'phone')),
  details text not null check (char_length(details) between 10 and 2000),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  admin_notes text,
  locale text not null default 'ar' check (locale in ('ar', 'en'))
);

-- Conflict prevention: one active booking per attorney per slot.
create unique index if not exists appointments_no_double_booking
  on public.appointments (attorney_id, preferred_date, preferred_time)
  where attorney_id is not null and status in ('pending', 'confirmed');

create index if not exists appointments_date_idx on public.appointments (preferred_date);
create index if not exists appointments_created_idx on public.appointments (created_at);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (char_length(email) <= 150 and email like '%@%'),
  phone text check (phone is null or phone ~ '^05[0-9]{8}$'),
  subject text not null check (char_length(subject) between 2 and 150),
  message text not null check (char_length(message) between 10 and 3000),
  is_read boolean not null default false
);

-- ---------- Abuse protection for public inserts -------------------------
create or replace function public.limit_public_inserts()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare recent int;
begin
  if public.is_admin() then return new; end if;
  if tg_table_name = 'appointments' then
    -- anonymous inserts can't set workflow fields
    new.status := 'pending';
    new.admin_notes := null;
    new.created_at := now();
    if new.preferred_date <= (now() at time zone 'Asia/Riyadh')::date
       or new.preferred_date > (now() at time zone 'Asia/Riyadh')::date + 60
       or extract(dow from new.preferred_date) in (5, 6) then
      raise exception 'invalid_date' using errcode = '22023';
    end if;
    select count(*) into recent from public.appointments
      where phone = new.phone and created_at > now() - interval '1 hour';
  else
    new.is_read := false;
    new.created_at := now();
    select count(*) into recent from public.contact_messages
      where email = new.email and created_at > now() - interval '1 hour';
  end if;
  if recent >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists appointments_limit on public.appointments;
create trigger appointments_limit before insert on public.appointments
  for each row execute function public.limit_public_inserts();
drop trigger if exists contact_limit on public.contact_messages;
create trigger contact_limit before insert on public.contact_messages
  for each row execute function public.limit_public_inserts();

-- Returns only booked times (no personal data) so the booking form can grey them out.
create or replace function public.get_booked_slots(p_attorney uuid, p_date date)
returns setof text
language sql stable security definer set search_path = public
as $$
  select to_char(preferred_time, 'HH24:MI') from public.appointments
  where attorney_id = p_attorney and preferred_date = p_date
    and status in ('pending', 'confirmed');
$$;
revoke all on function public.get_booked_slots(uuid, date) from public;
grant execute on function public.get_booked_slots(uuid, date) to anon, authenticated;

-- ---------- Row Level Security ----------------------------------------
alter table public.admins enable row level security;
alter table public.services enable row level security;
alter table public.attorneys enable row level security;
alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.testimonials enable row level security;
alter table public.appointments enable row level security;
alter table public.contact_messages enable row level security;

-- Admins table: an admin may see the list; changes only through the SQL editor.
drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins for select using (public.is_admin());

-- Public content: everyone reads published rows; admins do everything.
do $$
declare t text;
begin
  foreach t in array array['services', 'attorneys', 'categories', 'articles', 'testimonials'] loop
    execute format('drop policy if exists %1$s_public_read on public.%1$s', t);
    execute format('create policy %1$s_public_read on public.%1$s for select using (is_published or public.is_admin())', t);
    execute format('drop policy if exists %1$s_admin_write on public.%1$s', t);
    execute format('create policy %1$s_admin_write on public.%1$s for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Client data: the public may only INSERT. Reading/updating/deleting is admin-only.
drop policy if exists appointments_public_insert on public.appointments;
create policy appointments_public_insert on public.appointments for insert to anon, authenticated with check (true);
drop policy if exists appointments_admin on public.appointments;
create policy appointments_admin on public.appointments for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists contact_public_insert on public.contact_messages;
create policy contact_public_insert on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists contact_admin on public.contact_messages;
create policy contact_admin on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

-- Column privileges: anon can't read client tables at all.
revoke select, update, delete on public.appointments from anon;
revoke select, update, delete on public.contact_messages from anon;

-- ---------- Office settings (single row) ----------
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  phone text not null default '' check (char_length(phone) <= 30),
  whatsapp text not null default '' check (whatsapp ~ '^[0-9]{0,15}$'),
  email text not null default '' check (email = '' or email like '%@%'),
  address_ar text not null default '', address_en text not null default '',
  hours_ar text not null default '', hours_en text not null default '',
  map_query text not null default '',
  x_url text not null default '' check (x_url = '' or x_url like 'https://%'),
  linkedin_url text not null default '' check (linkedin_url = '' or linkedin_url like 'https://%'),
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings for select using (true);
drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_write on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

insert into public.site_settings (id, phone, whatsapp, email, address_ar, address_en, hours_ar, hours_en, map_query, x_url, linkedin_url)
values (1, '+966 11 000 0000', '966500000000', 'info@alraya-law.sa',
  'طريق الملك فهد، حي العليا، الرياض، المملكة العربية السعودية', 'King Fahd Road, Al Olaya District, Riyadh, Saudi Arabia',
  'الأحد – الخميس: 9:00 ص – 5:00 م', 'Sunday – Thursday: 9:00 AM – 5:00 PM',
  'King Fahd Road, Al Olaya, Riyadh', 'https://x.com/', 'https://www.linkedin.com/')
on conflict (id) do nothing;

-- ---------- Storage for photos and article covers -----------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects for select using (bucket_id = 'media');
drop policy if exists media_admin_write on storage.objects;
create policy media_admin_write on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
