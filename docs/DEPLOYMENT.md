# Deployment Guide (Vercel + Supabase + Cloudflare R2)

1. **Push Clean Codebase** to your `production-foundation` (or `main`) branch on GitHub.
2. **Import Project in Vercel** and set Node.js version to `22.x` in Project Settings.
3. **Configure Environment Variables** in Vercel (Production & Preview) matching `.env.example`.
4. **Set `NEXT_PUBLIC_APP_URL`** to your live Vercel URL (e.g. `https://fetchflow-eight.vercel.app`).
5. **Configure Supabase Auth Redirect URLs**:
   - Add `https://your-domain.vercel.app/auth/callback` to Supabase Authentication -> URL Configuration.
6. **Cron Job (`vercel.json`)**:
   - `vercel.json` schedules `/api/cron/reminders` daily at `04:00 UTC`.
   - Set `CRON_SECRET` in Vercel so Vercel automatically injects `Authorization: Bearer <CRON_SECRET>`.
7. **Billing Webhooks**:
   - Stripe webhook URL: `https://your-domain.vercel.app/api/webhooks/stripe`
   - Razorpay webhook URL: `https://your-domain.vercel.app/api/webhooks/razorpay`
