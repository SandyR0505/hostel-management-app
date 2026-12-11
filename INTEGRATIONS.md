# Set up payment and WhatsApp test credentials

Use **test/sandbox credentials only** for the first walkthrough. Do not send keys in chat, WhatsApp, or GitHub. Enter them in the local `.env.local` file or the hosting provider's server-side environment settings; `.env.local` is gitignored and should stay on this computer.

## Email rent reminders (Resend)

1. In Resend, create an API key and verify a sender domain you control. Your account email is not itself an API key or a verified sender address.
2. Add `RESEND_API_KEY` as a hidden server-side secret, `EMAIL_FROM` as the verified sender (for example, `Hostel Desk <hostel@your-verified-domain>`), and `HOSTEL_OWNER_EMAIL` as the address residents should use to contact the owner. `ADMIN_EMAIL` is used as a fallback contact.
3. Add the resident's email in the admin resident form and use **Email reminder** to send an individual rent reminder. The message explains the applicable late-fee policy, asks residents who already paid to ignore it, and links to the owner contact when configured.
4. Send only to residents who expect hostel email updates. Verify the recipient and month in the admin confirmation before sending.

## Razorpay test mode

1. Sign in to [Razorpay Dashboard](https://dashboard.razorpay.com/) or create your merchant account.
2. Switch the dashboard to **Test Mode**.
3. Open **Account & Settings → API Keys → Generate Test Key** (wording may vary slightly by dashboard layout). Copy the Key ID and Key Secret into `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env.local`.
4. Do not switch to Live Mode or use live keys for this preview.
5. A payment webhook needs a public HTTPS app URL. The current app is local-only, so Razorpay cannot call `http://localhost:3000`. Once you choose an HTTPS host, add `/api/razorpay/webhook` in Razorpay under **Account & Settings → Webhooks**, subscribe to `payment.captured`, choose a secret, and put that same value in `RAZORPAY_WEBHOOK_SECRET`. Put the Supabase service role key in `SUPABASE_SERVICE_ROLE_KEY` too; keep it server-only.

## WhatsApp Cloud API test mode

1. Sign in to [Meta for Developers](https://developers.facebook.com/) and create an app for your business. Add the **WhatsApp** product and follow its **API Setup / Getting Started** screen.
2. Use Meta's supplied test phone number and add your own phone as a test recipient. This lets us try a message without sending to residents.
3. Copy the temporary access token and the test **Phone Number ID** from the WhatsApp API Setup screen to `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` in `.env.local`.
4. Create a **Utility** template named `rent_reminder` and submit it for approval. Its body needs exactly four placeholders, in order: hostel name, resident name, billing month, and rent amount. Suggested body: `{{1}} rent reminder: Hello {{2}}, your rent for {{3}} (₹{{4}}) is due. Please pay by the due date; any late fee will follow hostel policy. If you’ve already paid, please ignore this reminder. If you have an issue, reply here to reach the hostel owner directly.` Use sample values Hostel Desk, Asha, January 2027, and 3500 when Meta asks for examples. Use the template's exact language code in `WHATSAPP_TEMPLATE_LANGUAGE`.
5. The admin app's **WhatsApp reminder** button sends that approved template for the current month. First send only to your own opted-in test recipient. Residents must agree to receive these messages before you use their numbers.
6. Meta's temporary test token expires. Before routine use, create a long-lived/system-user token with the required WhatsApp messaging permission and use an owned business phone number. Do not paste the token into `NEXT_PUBLIC_*` settings.

## Update `.env.local` without an IDE

In File Explorer, open the project folder, right-click `.env.local`, choose **Open with → Notepad**, and fill the empty values. Save and restart `Start-Hostel-Desk.bat` so the server reads them. If you do not see `.env.local`, copy `.env.example` and rename the copy to `.env.local` first. Do not upload that file to GitHub.

## See both dashboards

- Sign in with the admin account at `http://localhost:3000/login`; the app routes admins to the admin workspace.
- In Supabase, create a separate Auth user for the resident preview. In the admin workspace, add a resident and choose that existing login in **Link existing login**. Sign out and sign in as that resident to view the resident dashboard.
- For online payment confirmation, a public HTTPS deployment and the Razorpay webhook are required. The local screen can show the checkout test flow, but the gateway cannot confirm it back to localhost.

## Netlify deployment and client handoff

The public repository is connected to Netlify, and the Netlify site is set to private access. Netlify Free supports Next.js and custom domains, permits commercial projects, and has a hard monthly credit limit; a site can pause when it reaches that limit, and Free has no service-level commitment. Review the [Netlify plan details](https://www.netlify.com/pricing/) and [Next.js runtime docs](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/).

Add the needed values in **Project configuration → Environment variables**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `HOSTEL_NAME`. Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` only when Razorpay test mode is ready. Add `RESEND_API_KEY`, `EMAIL_FROM`, and `HOSTEL_OWNER_EMAIL` after verifying a Resend sender domain. Add `WHATSAPP_*` values from Meta setup. Never paste secrets into chat or GitHub. Keep test payment keys in a test environment until the end-to-end test is complete.

After environment values are set, trigger a new deploy and test both dashboards with separate accounts. Use a harmless sample for document upload. Then add `hostel.genaipro.in` to Netlify Domains and copy the exact DNS record Netlify displays into GoDaddy for the `hostel` subdomain only; leave the root domain and its mail records unchanged. Add the HTTPS hostname to Supabase Auth's Site URL and Redirect URLs. Set the Razorpay webhook to the exact HTTPS URL ending in `/api/razorpay/webhook`, then verify a test payment.

WhatsApp still needs an approved template and opted-in test recipient; its temporary token expires. Email reminders need a verified Resend sender and API key. The app does not schedule reminders, receive WhatsApp delivery webhooks, or create PDF receipts. Before handing it to a client for real records or money, review Supabase RLS and storage access, backups/restore, account recovery, privacy/retention policy, admin audit logs, and payment reconciliation. Avoid Aadhaar/PAN or other highly sensitive documents until that review is complete.

## Official provider references

- [Razorpay API keys](https://razorpay.com/docs/api/authentication/)
- [Razorpay webhooks](https://razorpay.com/docs/webhooks/)
- [WhatsApp Cloud API getting started](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/)
- [WhatsApp message templates](https://developers.facebook.com/docs/whatsapp/business-management-api/message-templates/)
