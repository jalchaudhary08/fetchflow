# FetchFlow Architecture

## 1. Multi-Tenant Data Model
- Every customer belongs to a `workspaces` row via `workspace_members`.
- All domain tables (`templates`, `requests`, `request_items`, `documents`, `reminder_logs`, `subscriptions`, `audit_logs`) include `workspace_id` and enforce PostgreSQL Row-Level Security (RLS).
- First-time authenticated users automatically receive a provisioned workspace via `getActiveWorkspaceContext()`.

## 2. Zero-Login Client Portal Security
- When a request is created, `generateMagicToken()` creates 32 random bytes (`base64url`).
- Only the SHA-256 `token_hash` is persisted in `public.requests`.
- Portal routes (`/portal/[token]`, `/api/portal/[token]/*`) hash the incoming token, verify `status`, `expires_at`, and `single_use`/`used_at`, and use `SUPABASE_SERVICE_ROLE_KEY` strictly on the server for scoped portal operations.

## 3. Private Storage & Upload Flow (Cloudflare R2)
1. Client selects a file -> `POST /api/portal/[token]/upload-url` validates MIME allowlist & 25 MB limit and returns a 180s presigned `PUT` URL.
2. Browser uploads directly to Cloudflare R2 (never proxying large binaries through Vercel serverless functions).
3. `POST /api/portal/[token]/confirm` fetches the uploaded object header from R2, validates magic bytes (`%PDF`, PNG, JPEG, WebP), records metadata in `documents`, updates `request_items.status = 'uploaded'`, and logs an `audit_logs` entry.
4. Optional `POST /api/portal/[token]/precheck` runs Gemini 2.5 Flash inspection (Pro/Agency plans) with `humanReviewRequired: true`.
