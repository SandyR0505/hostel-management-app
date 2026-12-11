# Hostel Desk hosted MVP setup

The original `index.html` is the local preview. The Next.js app in this folder is the hosted foundation. It includes Supabase email/password login, role-based resident/admin dashboard reads, a private document bucket with RLS, and a signature-verified Razorpay webhook. The scaffold does not yet include the full admin editing/upload interface, automated scheduled reminders, generated PDF receipts, email/WhatsApp delivery, or checkout order creation; those require further implementation and live provider configuration. Don't use the preview/localStorage app for real personal records.

## Run

1. Install Node.js 20+.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in your provider values. Never commit `.env.local` or share secret keys in chat.
4. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
5. In Supabase Auth, disable public signups. Create an admin user, then promote it with `update public.profiles set role='admin' where email='ADMIN_EMAIL';` (create the matching profile row first if your Auth setup does not generate it).
6. Set the Supabase Auth site URL and redirect URLs to your local and production app URLs.
7. Configure Razorpay webhook URL as `/api/razorpay/webhook`, subscribe to `payment.captured`, and set its webhook secret in `.env.local`. Webhook events update existing pending orders only; checkout order creation is not implemented in this scaffold yet.
8. Configure Resend sender domain and WhatsApp Business Cloud API sender/templates in their dashboards before sending messages.
9. Run `npm run dev` and open `http://localhost:3000`; deploy to Vercel after configuring the same environment values there.

## Data and security

This version intentionally avoids storing Aadhaar/PAN numbers in plaintext. The private storage bucket accepts PDFs and common images and restricts download to the resident owner/admin; uploads are admin-only. For production, add malware scanning, access audit logs, retention rules and signed short-lived download URLs before uploading identity documents. Never expose the service role key in browser code. Payment records should only be finalized from the verified webhook or authenticated admin action.

Hostel name/admin email: placeholders. Reminder automation must run from a scheduled server job after setting the approved WhatsApp template IDs and Resend sender. Do not consider notifications configured until test deliveries and webhook verification pass.

## Current hosted MVP additions

- Admin workspace: add/search/export residents, upload private files, edit basic room/rent fields, deactivate, delete when there is no linked history, record cash/UPI payments, and update complaint statuses.
- Resident portal: profile, payment history, complaints, announcements, and a Razorpay checkout button. Checkout is unavailable until Razorpay test keys and the Supabase service role key are added to server environment settings. Paid status is still determined by the signed webhook.
- QR registration: public `/register` form and admin QR page. Run `supabase/registration_addon.sql` once in SQL Editor; QR submissions appear at `/admin/applications`, where an admin can approve and create a resident record. Login accounts are created separately in Supabase Auth and linked from the resident form.
- Admin delete permanently removes a resident only if payment/complaint references permit it; otherwise the app deactivates the resident and retains history.

## Provider setup still required

Razorpay: create API keys in test mode, add the test key ID/secret to server env vars, then add a webhook for `/api/razorpay/webhook` with `payment.captured` and its webhook secret. Verify with a test transaction before switching to live keys.

WhatsApp: create a Meta Business app with WhatsApp Cloud API, add a test recipient/phone number, configure an approved message template, and set the access token, phone number ID, app secret, and verify token as server env vars. Never put these values in `NEXT_PUBLIC_*` variables. Notifications are not active until the send/scheduled-reminder handlers are configured.

Deployment: run `pnpm build` locally or import the project into Vercel and configure the environment variables there. A public Vercel deployment has not been made; request approval before publishing. The in-app browser could not connect to the local `localhost` preview, so use a Vercel preview URL after deployment to view the authenticated app.
