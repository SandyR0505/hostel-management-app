# Hostel Desk hosted MVP setup

Hostel Desk is a Next.js app backed by Supabase Auth and Postgres. The resident portal, admin workspace, QR application flow, private document upload, Razorpay order creation/webhook, and an admin-triggered WhatsApp template reminder are included. Provider credentials are not included in this repository. Scheduled reminders, email delivery, PDF receipts, and production security review remain separate follow-up work. Don't upload identity documents until the security review is complete.

## Run

1. Install Node.js 20+.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in your provider values. Never commit `.env.local` or share secret keys in chat.
4. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor. For direct UPI, also run `supabase/upi_payments_addon.sql`, then open Admin → UPI setup to enter the UPI ID/payee name and upload the QR. These values stay in Supabase, not GitHub.
5. In Supabase Auth, disable public signups. Create an admin user, then promote it with `update public.profiles set role='admin' where email='ADMIN_EMAIL';` (create the matching profile row first if your Auth setup does not generate it).
6. Set the Supabase Auth site URL and redirect URLs to your local and production app URLs.
7. In Razorpay, create **test mode** API keys and put the key ID and secret in `.env.local`. Add a webhook for `https://YOUR-HTTPS-HOST/api/razorpay/webhook`, select `payment.captured`, and copy its webhook secret to `RAZORPAY_WEBHOOK_SECRET`. Webhooks need a reachable HTTPS URL; localhost alone cannot receive gateway events.
8. In Meta for Developers, create/configure a WhatsApp Business Cloud API app. Add the access token and phone number ID to `.env.local`; create and get approval for a `rent_reminder` utility template whose body has four placeholders in this order: hostel name, resident name, billing month, rent amount. Set its exact name/language in `WHATSAPP_TEMPLATE_NAME` and `WHATSAPP_TEMPLATE_LANGUAGE`.
9. Residents must agree to receive WhatsApp updates. The admin workspace has a per-resident **WhatsApp reminder** button; use it only for opted-in residents. Template delivery requires the live phone number and approved template. Do not send test messages to residents without permission.
9. Run `npm run dev` and open `http://localhost:3000`; deploy to Vercel after configuring the same environment values there.

## Data and security

This version intentionally avoids storing Aadhaar/PAN numbers in plaintext. The private storage bucket accepts PDFs and common images and restricts download to the resident owner/admin; uploads are admin-only. For production, add malware scanning, access audit logs, retention rules and signed short-lived download URLs before uploading identity documents. Never expose the service role key in browser code. Payment records should only be finalized from the verified webhook or authenticated admin action.

Hostel name/admin email: placeholders. Reminder automation must run from a scheduled server job after setting the approved WhatsApp template IDs and Resend sender. Do not consider notifications configured until test deliveries and webhook verification pass.

## Current hosted MVP additions

- Admin workspace: add/search/export residents, upload private files, edit basic room/rent fields, deactivate, delete when there is no linked history, record cash/UPI payments, and update complaint statuses.
- Resident portal: profile, payment history, complaints, announcements, and admin-configured private UPI QR/ID. Residents enter the amount agreed with the hostel; the admin verifies UPI receipts and records them manually. No gateway is required for this direct UPI option.
- QR registration: public `/register` form and admin QR page. Run `supabase/registration_addon.sql` once in SQL Editor; QR submissions appear at `/admin/applications`, where an admin can approve and create a resident record. Login accounts are created separately in Supabase Auth and linked from the resident form.
- Admin delete permanently removes a resident only if payment/complaint references permit it; otherwise the app deactivates the resident and retains history.

## Provider setup still required

Razorpay: checkout and signed webhook handling are present. Start with test mode. Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `SUPABASE_SERVICE_ROLE_KEY` only to server environment settings. Create an HTTPS webhook URL ending in `/api/razorpay/webhook` and subscribe to `payment.captured`. A local `localhost` address is not reachable by Razorpay. Verify a test transaction and webhook before considering live keys.

WhatsApp: create a Meta app with WhatsApp Cloud API and use its test recipient first. Obtain an access token and phone number ID, then set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANGUAGE`, and `WHATSAPP_GRAPH_API_VERSION` as server environment variables. The app sends an approved template when an admin clicks **WhatsApp reminder**. The app secret and verify token are reserved for a future inbound delivery-status webhook; this app does not currently receive WhatsApp webhook callbacks or schedule reminders. Never put these values in `NEXT_PUBLIC_*` variables.

Deployment: connect the GitHub repository to the Vercel project and configure the same environment variables in Vercel. After publishing the code, run the UPI SQL add-on and configure the payment QR/ID through the admin page. Never commit the QR or UPI ID. The local app is at `http://localhost:3000/login`.
