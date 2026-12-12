# Known Limitations & External Account Requirements

## External Accounts & Credentials Required
1. **Supabase:** Required for authentication, multi-tenant database, and RLS. Without it, `/login`, `/signup`, `/dashboard`, and `/portal/[token]` cannot persist data.
2. **Cloudflare R2:** Required for real file uploads, downloads, and ZIP export. Without R2 credentials, `/api/portal/[token]/upload-url` returns `503`.
3. **Resend:** Required for sending magic-link invitations, rejection notices, and automated reminders. Without it, requests still generate copyable magic links and `wa.me` share links.
4. **Google Gemini API (`GEMINI_API_KEY`):** Required for AI document pre-check on Pro/Agency plans. Files > 10 MB skip inline AI pre-check and route to human review.
5. **Stripe / Razorpay:** Required for paid plan upgrades. Checkout buttons remain disabled until provider keys and plan IDs are configured.
6. **Upstash Redis:** Recommended for distributed rate limiting across Vercel serverless instances; falls back to per-instance memory otherwise.

## Current Scope Limitations
- **WhatsApp Business Cloud API:** Workspace settings toggle and schema support are present, and 1-click `wa.me` sharing works out-of-the-box, but automated server-side WhatsApp template dispatch requires Meta Business verification and approved message templates.
- **Custom Domain White-Labeling:** Workspaces support custom `brand_color` and `name`; custom CNAME domain mapping is not included in v1.
- **Playwright E2E Coverage:** Automated E2E tests cover public landing/sandbox, auth redirect, and `/api/health`; full upload/billing E2E requires live staging credentials.
