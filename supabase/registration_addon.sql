create table if not exists public.resident_applications(id uuid primary key default gen_random_uuid(),full_name text not null,mobile text not null,email text,college_name text,course text,requested_room text,status text not null default 'new' check(status in ('new','contacted','approved','declined')),created_at timestamptz not null default now());
alter table public.resident_applications enable row level security;
drop policy if exists "public can submit registration" on public.resident_applications;
create policy "public can submit registration" on public.resident_applications for insert to anon,authenticated with check(status='new' and length(full_name) between 2 and 120 and length(mobile) between 8 and 20);
drop policy if exists "admin reviews registrations" on public.resident_applications;
create policy "admin reviews registrations" on public.resident_applications for select using(public.is_admin());
drop policy if exists "admin updates registrations" on public.resident_applications;
create policy "admin updates registrations" on public.resident_applications for update using(public.is_admin()) with check(public.is_admin());
