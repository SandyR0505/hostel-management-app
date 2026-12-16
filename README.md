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
- Cash and UPI payment recording, admin-configured private UPI QR/ID with no preset amount
- Admin-triggered WhatsApp rent reminder using an approved Meta template (credentials and resident opt-in required)
- Admin-triggered email rent reminder through Resend (verified sender and API key required)
- Complaints, announcements, QR registration request form and admin approval

## Database setup

Run `supabase/schema.sql` once in Supabase SQL Editor. The QR request feature also needs `supabase/registration_addon.sql`; direct UPI payments need `supabase/upi_payments_addon.sql`. See [SETUP.md](SETUP.md) and [INTEGRATIONS.md](INTEGRATIONS.md) for configuration steps.

## Deployment status

The source repository is public and the app deploys from GitHub to Vercel. Add provider secrets to Vercel environment settings, and keep `.env.local`, resident records, payment QR images, UPI IDs, and documents out of GitHub. Configure direct UPI details through the authenticated admin setup page; the QR is stored in private Supabase Storage.

## Privacy

This is an MVP and should not be used for real Aadhaar/PAN or other sensitive documents until access controls, audit logging, retention, file scanning and the remaining admin workflows are reviewed. Do not commit `.env.local`, service-role credentials, payment secrets, or resident data. Since this repository is public, keep it limited to source code and blank configuration examples.
