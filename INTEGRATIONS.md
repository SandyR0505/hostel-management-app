# Set up payment and WhatsApp test credentials

Use **test/sandbox credentials only** for the first walkthrough. Do not send keys in chat, WhatsApp, or GitHub. Enter them in the local `.env.local` file; that file is gitignored and should stay on this computer.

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
4. Create a **Utility** template named `rent_reminder` and submit it for approval. Its body needs exactly four placeholders, in order: hostel name, resident name, billing month, and rent amount. Example: `{{1}} rent reminder: {{2}}, your rent for {{3}} is ₹{{4}}.` Add realistic sample values when Meta asks for examples. Use the template's exact language code in `WHATSAPP_TEMPLATE_LANGUAGE`.
5. The admin app's **WhatsApp reminder** button sends that approved template for the current month. First send only to your own opted-in test recipient. Residents must agree to receive these messages before you use their numbers.
6. Meta's temporary test token expires. Before routine use, create a long-lived/system-user token with the required WhatsApp messaging permission and use an owned business phone number. Do not paste the token into `NEXT_PUBLIC_*` settings.

## Update `.env.local` without an IDE

In File Explorer, open the project folder, right-click `.env.local`, choose **Open with → Notepad**, and fill the empty values. Save and restart `Start-Hostel-Desk.bat` so the server reads them. If you do not see `.env.local`, copy `.env.example` and rename the copy to `.env.local` first. Do not upload that file to GitHub.

## See both dashboards

- Sign in with the admin account at `http://localhost:3000/login`; the app routes admins to the admin workspace.
- In Supabase, create a separate Auth user for the resident preview. In the admin workspace, add a resident and choose that existing login in **Link existing login**. Sign out and sign in as that resident to view the resident dashboard.
- For online payment confirmation, a public HTTPS deployment and the Razorpay webhook are required. The local screen can show the checkout test flow, but the gateway cannot confirm it back to localhost.

## Vercel deployment and client handoff

The repository is private and Vercel detects it as a Next.js project. Before creating a deployment, confirm that the Vercel plan permits the intended use. Vercel Hobby is for personal, non-commercial use; Vercel says commercial client work requires Pro or Enterprise. Pro currently starts at **US$20/month before tax**, includes a usage credit, and may charge extra usage. Do not enable a paid plan unless you accept its billing terms. See [Vercel plan rules](https://vercel.com/docs/plans/hobby), [Pro pricing](https://vercel.com/pricing), and [GitHub deployment steps](https://vercel.com/docs/git).

When ready to deploy:

1. Import `SandyR0505/hostel-management-app` from the Vercel dashboard. The repo is private; Vercel may request GitHub repository access. Grant access to this repository only.
2. Before deploying, add these in **Project → Settings → Environment Variables**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `HOSTEL_NAME`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`. Add the `WHATSAPP_*` values from `.env.example` after Meta setup. Do not add `RESEND_API_KEY` yet; email sending is not implemented. Never paste secrets into chat or GitHub. Keep test payment keys in Preview until the end-to-end test is complete; use live keys only after the merchant account and webhook are verified.
3. Deploy a preview, sign in with the admin account, create a separate resident test account and link it from the admin workspace. Test document upload with a harmless sample file only.
4. Add the generated HTTPS hostname to Supabase Auth's Site URL and Redirect URLs. Add the exact HTTPS webhook URL ending in `/api/razorpay/webhook` to Razorpay and configure its webhook secret in Vercel, then redeploy.
5. Complete the WhatsApp test setup with your own test recipient. The app does not yet send email, schedule reminders, receive WhatsApp delivery webhooks, or create PDF receipts.
6. Before handing it to a client for real records or money, review Supabase RLS and storage access, backups/restore, account recovery, privacy/retention policy, admin audit logs, and payment reconciliation. The current build is an MVP and the README already warns against Aadhaar/PAN or other sensitive documents until that review is complete.

The Vercel import screen is prepared in the dashboard, but no project or deployment has been created. Vercel needs the plan decision and the environment values; set sensitive values directly in Vercel yourself.

## Official provider references

- [Razorpay API keys](https://razorpay.com/docs/api/authentication/)
- [Razorpay webhooks](https://razorpay.com/docs/webhooks/)
- [WhatsApp Cloud API getting started](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/)
- [WhatsApp message templates](https://developers.facebook.com/docs/whatsapp/business-management-api/message-templates/)
