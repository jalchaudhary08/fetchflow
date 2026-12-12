# FetchFlow — Short Build Roadmap

Last updated: 10 December 2026

## Overall progress

**Current stage: Phase 0 — project foundation.**  
**Completed phases: 0 of 7.**  
We only mark a task complete after the code is committed and the relevant test/check passes. Progress is updated in this file after each phase.

| Phase | Goal | Status |
|---|---|---|
| 0 | Safe project setup + basic automated checks | In progress |
| 1 | Make the complete website work (frontend/demo mode) | Not started |
| 2 | Login, database, real customer accounts and secure document handling | Not started |
| 3 | Connect external APIs and automations | Not started |
| 4 | Full security, testing, bug fixing and launch readiness | Not started |
| 5 | Claude Code design upgrade and final polish | Not started |
| 6 | Pilot customers and public launch | Not started |

## Phase 0 — Safe foundation

- [x] Keep the current live prototype on `main`.
- [x] Create a separate `production-foundation` development branch.
- [x] Add an HTML and inline-JavaScript validation script.
- [x] Add GitHub Actions CI workflow.
- [x] Add a security-status document.
- [x] First corrected validation run passed.
- [ ] Confirm CI passes on the newest roadmap commit.

## Phase 1 — Make the whole website work first

**Goal:** Every visible screen, button, menu, form, tab and user flow should behave correctly in a safe demo environment. No real customer documents or sensitive data yet.

- [ ] Audit every page, component, button, link, menu, form and modal.
- [ ] Build a feature inventory and mark each control: works / broken / not implemented.
- [ ] Fix navigation, responsive layouts and empty/loading/error states.
- [ ] Make dashboard, client portal, document checklist, request creation, status changes, approval/rejection and reminder preview work end-to-end with demo data.
- [ ] Make search, filters, sorting, pagination and settings behave correctly wherever shown.
- [ ] Remove dead buttons, fake success messages, broken links and misleading feature claims.
- [ ] Add form validation, confirmation dialogs and clear error messages.
- [ ] Add automated tests for key interactions and mobile browser checks.
- [ ] Complete a manual button-by-button test checklist.

**Phase gate:** A user can complete the whole demo workflow from creating a request to viewing its status and approval result, without dead controls or fake external actions.

## Phase 2 — Login, backend, database and real files

**Goal:** Turn the demo into a multi-user SaaS. This phase includes the backend APIs required for real login and persistent data.

- [ ] Create the Supabase project.
- [ ] Connect the project to Vercel using environment variables (never commit secrets).
- [ ] Move the app from the current single HTML file to a maintainable Next.js structure.
- [ ] Create database schema and migrations for workspaces, members, clients, requests, checklist items, documents, audit events and notification jobs.
- [ ] Add signup, login, logout, password reset and session handling.
- [ ] Add workspace/tenant isolation and Row Level Security (RLS) on every customer-owned table.
- [ ] Test that one customer cannot read or change another customer's data.
- [ ] Add role permissions (owner, team member, client) and server-side authorization.
- [ ] Connect private document storage; enforce file size/type/signature checks and authorized short-lived downloads.
- [ ] Add secure client invite/magic-link flow with expiring, revocable, single-purpose tokens.
- [ ] Persist all requests, documents, comments, approvals and statuses in the database.
- [ ] Add audit logs, deletion/retention rules, quotas and backup plan.

**Phase gate:** Separate test accounts can sign in and use their own workspaces; unauthorized access to another workspace's records/files is blocked and tested.

## Phase 3 — External APIs and automation

**Goal:** Connect real providers only after the core product works.

- [ ] List every feature that genuinely needs an external API.
- [ ] Prefer official free tiers, open-source/self-hosted options or low-cost providers with clear commercial-use terms.
- [ ] Verify free-tier limits, rate limits, data retention, privacy, reliability and whether commercial use is allowed.
- [ ] Email: connect a provider (for example Resend) and verify the sending domain.
- [ ] WhatsApp: use the official WhatsApp Business Platform/provider; configure approved templates where required.
- [ ] Reminders: queue jobs, retry safely, prevent duplicate sends and stop after completion/opt-out.
- [ ] AI pre-check: connect a provider only if useful; keep results advisory and require human review.
- [ ] Payments: choose Razorpay or Stripe based on launch country and eligibility; verify webhook signatures and enforce plans server-side.
- [ ] Add provider failure handling, usage limits and a fallback path.

**Phase gate:** Every integration has a real test, safe secret storage, rate-limit handling, error handling and a documented cost/limit.

## Phase 4 — Security, reliability and full QA

- [ ] Review authentication, authorization, RLS and tenant isolation.
- [ ] Test upload/download permissions, file validation and private storage.
- [ ] Add rate limits, abuse prevention, secure headers and dependency checks.
- [ ] Protect against common web risks (XSS, CSRF where applicable, injection, IDOR and leaked secrets).
- [ ] Add monitoring (for example Sentry), structured logs and actionable alerts.
- [ ] Test backups and perform a restore drill.
- [ ] Run unit, integration, end-to-end and mobile responsive tests.
- [ ] Test keyboard accessibility, form labels and readable error states.
- [ ] Add privacy policy, terms, support contact, data deletion and retention information.
- [ ] Fix all release-blocking bugs and re-test regressions.

**Phase gate:** No known critical/high security issue; core end-to-end tests pass; backup/restore and incident response are documented. “Zero bugs” cannot be guaranteed, so use monitoring and a bug-fix process.

## Phase 5 — Claude Code design upgrade

**Goal:** After the product flows and backend contracts are stable, improve the visual design without breaking working features.

- [ ] Prepare a complete product brief, feature inventory, route map and screenshots.
- [ ] Give Claude Code the architecture, design goals, constraints and acceptance tests.
- [ ] Ask it to improve the design system, layout, typography, responsive behavior and micro-interactions.
- [ ] Preserve API contracts, authentication, permissions and existing workflows.
- [ ] Review every changed screen on mobile and desktop.
- [ ] Re-run all tests and fix regressions before merging.

## Phase 6 — Pilot and customer launch

- [ ] Prepare demo workspace and onboarding guide.
- [ ] Invite a small number of pilot users with consent.
- [ ] Collect feedback and fix usability problems.
- [ ] Confirm support, privacy, billing and cancellation flows.
- [ ] Monitor errors, delivery failures, storage and provider usage.
- [ ] Publish the launch only after the pilot is stable.

## Technology plan

| Area | Planned option | When |
|---|---|---|
| Frontend | Next.js | Phase 1 migration |
| Hosting | Vercel | Existing deployment; connect new build carefully |
| Database | Supabase PostgreSQL | Phase 2 |
| Authentication | Supabase Auth | Phase 2 |
| File storage | Private Supabase Storage | Phase 2 |
| Email | Resend or another verified provider | Phase 3 |
| WhatsApp | Official WhatsApp Business Platform/provider | Phase 3 |
| AI | Provider with suitable privacy/terms; optional | Phase 3 |
| Payments | Razorpay / Stripe, based on eligibility | Phase 3 |
| Monitoring | Sentry or equivalent | Phase 4 |

## Free API rule

A free API is not automatically safe, unlimited or allowed for commercial SaaS. Before using one, check its official pricing, free-tier quota, commercial-use terms, privacy/data processing, rate limits and uptime. Never use leaked keys, scrape private endpoints, bypass limits, or put secret keys in browser code. Keep keys in Vercel server-side environment variables.

## How we work

1. Work on one phase at a time.
2. Keep `main` as the current live version until the replacement is tested.
3. Commit changes to `production-foundation` in small steps.
4. After each task: run checks, test the feature, update this checklist and show the progress.
5. Do not mark a feature done just because it looks finished.
6. Do not collect real customer documents until Phase 2 security controls are in place.
7. Do not redesign the whole site with Claude Code until the working flows and backend contracts are stable.


## Additional release-critical workstream (added 12 December 2026)

These items are added to the existing phases; they are not considered complete until tested against the deployed Preview and documented with evidence.

### A. Product completeness and UX
- [ ] Request detail screen with checklist status, document preview/download, review decisions, audit history, reminder action and ZIP export.
- [ ] Reusable templates: create, list, edit, duplicate, delete, and apply a saved template to a new request.
- [ ] Request management: search, status filters, sorting, pagination, safe revoke/resend, and empty/loading/error states.
- [ ] Client portal: upload progress, retry, clear validation, correction-request feedback, approved/rejected state, and expiry messaging.
- [ ] Account profile, password change, email verification state, session expiry and account deletion flow.
- [ ] Team invitations, roles, member removal, owner-only billing/settings and least-privilege permissions.
- [ ] Responsive navigation, keyboard support, screen-reader labels, focus states and accessible form errors.

### B. Security and privacy
- [ ] Verify every API route's authentication, workspace scope, role authorization, schema validation and safe error output.
- [ ] Test cross-workspace IDOR using at least two independent accounts and records.
- [ ] Confirm all private document downloads require an authorized workspace check and short-lived signed URL.
- [ ] Add object cleanup for failed/abandoned uploads and a scheduled orphan-file cleanup process.
- [ ] Verify file content signatures, byte size, MIME, filename handling, storage-key ownership and upload limits.
- [ ] Add rate limiting for public portal, confirmation, login-sensitive, reminder and contact endpoints with a durable shared store.
- [ ] Add CSRF/origin protections where cookie-authenticated mutations need them; review security headers and CSP.
- [ ] Review secret exposure, logs/PII redaction, webhook signature verification, webhook replay/idempotency and dependency vulnerabilities.
- [ ] Publish privacy, terms, retention, export and deletion policies; define how customer documents are permanently removed.

### C. Data integrity and tenancy
- [ ] Make multi-step request/template creation transactional (database RPC) rather than relying only on best-effort compensating deletes.
- [ ] Add safe idempotency for upload confirmation, reminders, webhook events and payment callbacks.
- [ ] Enforce subscription entitlements server-side for request quotas, storage, AI and team seats.
- [ ] Verify role-aware RLS policies for all tenanted tables and privileged server-role usage.
- [ ] Add concurrent request/quota tests and prevent race conditions in single-use links and status transitions.
- [ ] Add data retention and account deletion jobs with auditable completion.

### D. Integrations and billing
- [ ] Verify R2 bucket privacy, CORS, signed upload/download, maximum-size enforcement and lifecycle rules.
- [ ] Verify Resend domain, delivery, bounce/complaint handling, retry policy and reminder opt-out behavior.
- [ ] Complete Stripe and Razorpay lifecycle handling: activation, renewal, payment failure, grace period, cancellation, refund/chargeback where supported.
- [ ] Store and deduplicate webhook event IDs; reject malformed and replayed events safely.
- [ ] Add a billing portal/manage-subscription route and clear invoice/plan status.
- [ ] Verify provider configuration separately in Preview and Production without exposing secrets.

### E. Reliability, QA and operations
- [ ] Add integration tests for database policies and API handlers, plus browser E2E tests for signup-to-upload-to-review-to-download.
- [ ] Add mobile viewport regression checks and a manual control-by-control acceptance checklist.
- [ ] Add error monitoring, structured logs, uptime checks, alert routing and provider health reporting.
- [ ] Add database backup verification and a documented restore drill; define RPO/RTO targets.
- [ ] Add performance checks for dashboard/request list, large files, ZIP exports and slow provider responses.
- [ ] Add accessibility, SEO metadata, sitemap/robots review, legal footer links and contact/support readiness.
- [ ] Run a controlled pilot with test documents first; do not use real customer documents until security gates pass.

### Current observed implementation notes
- The last verified CI run on commit `b2a98c1` passed HTML validation, TypeScript typecheck, unit tests and production build.
- The repository route inventory still needs a fresh UI-to-API mapping. API handlers alone do not prove that a user-facing screen or workflow exists.
- The Supabase security advisor returned no lints at the last inspection; this does not replace authorization tests or a security review.
- External service configuration and real delivery/payment/storage tests remain separate release gates.
