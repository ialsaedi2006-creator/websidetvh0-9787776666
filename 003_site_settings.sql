-- Office details editable from the dashboard (single row). Safe to run more than once.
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
