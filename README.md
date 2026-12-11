# Hostel Desk

A mobile-friendly hostel management MVP built with Next.js, Supabase Auth, Postgres and private Supabase Storage.

## Open in VS Code

1. In GitHub, open this repository and choose **Code → Open with Visual Studio Code**, or download/clone it and open the folder in VS Code.
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key. Keep `.env.local` private.
3. Run `Setup-Hostel-Desk.bat` once, then `Start-Hostel-Desk.bat`; open `http://localhost:3000/login` in your regular browser.

You can also open the folder from VS Code using **File → Open Folder** and use the integrated terminal commands from `SETUP.md`.

## Features in this MVP

- Supabase email/password authentication and admin/resident roles
- Resident dashboard, admin workspace, resident search, CSV export, private file upload
- Cash and UPI payment recording, signed Razorpay webhook and optional Razorpay checkout
- Complaints, announcements, QR registration request form and admin approval

## Database setup

Run `supabase/schema.sql` once in Supabase SQL Editor. The QR request feature also needs `supabase/registration_addon.sql`. See `SETUP.md` for configuration and integration setup.

## Privacy

This is an MVP and should not be used for real Aadhaar/PAN or other sensitive documents until access controls, audit logging, retention, file scanning and the remaining admin workflows are reviewed. Do not commit `.env.local`, service-role credentials, payment secrets, or resident data. The repository should remain private.
