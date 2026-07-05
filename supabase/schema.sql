create extension if not exists pgcrypto;

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  treatment text not null check (
    treatment in (
      'Cosmetic Dentistry',
      'Invisalign',
      'Dental Implants',
      'Teeth Whitening',
      'Emergency Appointment',
      'Root Canal Therapy'
    )
  ),
  date date not null,
  time text not null,
  message text default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled', 'completed'))
);

create unique index if not exists appointments_unique_active_slot
on public.appointments (date, time)
where status <> 'cancelled';

alter table public.appointments enable row level security;

create policy "Allow public appointment creation"
on public.appointments
for insert
to anon
with check (true);

create policy "Allow public availability reads"
on public.appointments
for select
to anon
using (true);

create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  email text not null unique
);

create policy "Admins can manage appointments"
on public.appointments
for all
to authenticated
using (
  exists (
    select 1 from public.admin_profiles
    where admin_profiles.id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.admin_profiles
    where admin_profiles.id = auth.uid()
  )
);
