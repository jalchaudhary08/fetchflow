# Security Checklist

- [x] **No secrets in client bundle:** `SUPABASE_SERVICE_ROLE_KEY`, `R2_SECRET_ACCESS_KEY`, `RESEND_API_KEY`, `GEMINI_API_KEY`, `STRIPE_SECRET_KEY`, `RAZORPAY_KEY_SECRET`, and `CRON_SECRET` are server-only.
- [x] **Row-Level Security (RLS):** Enabled on all 9 PostgreSQL tables (`202612100002_rls_policies.sql`).
- [x] **Magic-Link Hashing:** Raw 256-bit tokens are never stored; only SHA-256 `token_hash` is persisted.
- [x] **File Upload Hardening:** Strict MIME allowlist (`pdf`, `jpg`, `png`, `webp`), 25 MB size cap, and server-side magic-byte verification after R2 upload.
- [x] **Private Storage:** R2 bucket has no public access; workspace downloads use 120s presigned `GET` URLs after membership verification.
- [x] **Rate Limiting:** Upstash Redis sliding-window limiter with in-memory fallback on portal upload/precheck and contact endpoints.
- [x] **Webhook Verification:** Constant-time HMAC-SHA256 verification for Razorpay and `stripe.webhooks.constructEvent()` for Stripe.
- [x] **Security Headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`.
