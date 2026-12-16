-- Run once in Supabase SQL Editor. Keeps the payment QR private to signed-in app users.
alter table public.hostel_settings
  add column if not exists upi_id text,
  add column if not exists upi_payee_name text,
  add column if not exists upi_qr_path text;

insert into public.hostel_settings (id, hostel_name)
values (1, 'My Hostel')
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hostel-payment-assets', 'hostel-payment-assets', false, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 4194304, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "signed-in users read hostel payment QR" on storage.objects;
create policy "signed-in users read hostel payment QR"
on storage.objects for select to authenticated
using (bucket_id = 'hostel-payment-assets');

drop policy if exists "admins upload hostel payment QR" on storage.objects;
create policy "admins upload hostel payment QR"
on storage.objects for insert to authenticated
with check (bucket_id = 'hostel-payment-assets' and public.is_admin());

drop policy if exists "admins replace hostel payment QR" on storage.objects;
create policy "admins replace hostel payment QR"
on storage.objects for update to authenticated
using (bucket_id = 'hostel-payment-assets' and public.is_admin())
with check (bucket_id = 'hostel-payment-assets' and public.is_admin());

drop policy if exists "admins delete hostel payment QR" on storage.objects;
create policy "admins delete hostel payment QR"
on storage.objects for delete to authenticated
using (bucket_id = 'hostel-payment-assets' and public.is_admin());
