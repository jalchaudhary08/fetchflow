# FetchFlow

**Client Document Collection & Automated Follow-up SaaS**

> "Send one secure link. Collect documents. Review everything. Automate follow-ups."

FetchFlow helps Chartered Accountants, digital marketing agencies, legal consultants, loan teams, and onboarding teams collect verified client documents through zero-login magic links—without chasing clients over WhatsApp or email threads.

## Core Capabilities

- **Multi-Tenant Workspaces & Auth:** Supabase Auth + PostgreSQL Row-Level Security (`workspaces`, `workspace_members`).
- **Zero-Login Client Portals:** Cryptographically random 256-bit magic links stored as SHA-256 hashes (`token_hash`), supporting expiry and single-use enforcement.
- **Private Document Storage:** Direct browser-to-Cloudflare R2 uploads via 180-second presigned `PUT` URLs, server-side magic-byte signature verification, auto-renaming, and 1-click ZIP export.
- **Review & Correction Loop:** Approve, reject, or request corrections per checklist item with automatic email notifications and immutable `audit_logs`.
- **Automated Reminders:** Daily Vercel Cron (`/api/cron/reminders`) secured with `CRON_SECRET`, plus manual reminder & link rotation.
- **AI Document Pre-Check:** Optional Gemini 2.5 Flash quality/type check (`humanReviewRequired: true` always enforced).
- **Billing:** Stripe (USD) and Razorpay (INR) subscription checkout and HMAC-verified webhooks.

## Quick Start

1. Copy `.env.example` to `.env.local` and fill in Supabase, Cloudflare R2, and optional Resend/Gemini/Stripe/Razorpay keys.
2. Run `supabase/migrations/202612100001_initial_schema.sql` and `202612100002_rls_policies.sql` in Supabase SQL Editor.
3. Install dependencies and start dev server:

```bash
npm ci
npm run dev
```

See `docs/` for complete architecture, installation, testing, deployment, security, and limitation guides.
