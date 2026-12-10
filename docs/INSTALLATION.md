# Installation & Configuration Guide

## Prerequisites
- Node.js `>= 22.0.0` (LTS) and npm `>= 10`
- A Supabase project (PostgreSQL + Auth)
- A Cloudflare R2 bucket (private, no public access)
- Optional for full features: Resend, Google Gemini API, Upstash Redis, Razorpay, Stripe

## Local Setup
1. Install dependencies:
   ```bash
   npm ci
   ```
2. Copy environment template:
   ```bash
   cp .env.example .env.local
   ```
3. Apply database migrations in Supabase SQL Editor in exact order:
   - `supabase/migrations/202612100001_initial_schema.sql`
   - `supabase/migrations/202612100002_rls_policies.sql`
4. Configure Cloudflare R2 CORS on your private bucket to allow `PUT` from `http://localhost:3000` and your production domain:
   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000", "https://your-domain.vercel.app"],
       "AllowedMethods": ["PUT", "GET"],
       "AllowedHeaders": ["Content-Type", "Content-Length"],
       "MaxAgeSeconds": 300
     }
   ]
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
