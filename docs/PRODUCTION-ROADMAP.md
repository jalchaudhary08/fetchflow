# FetchFlow Production Roadmap

## Release rule

Keep the existing `main` branch as the live prototype. Production work happens on `production-foundation` until a phase has passed its checks and is reviewed. Never claim a feature is production-ready based only on a UI demo.

## Phase 0 — Repository and quality baseline

- [x] Preserve the existing prototype on `main`.
- [x] Create isolated `production-foundation` branch.
- [x] Add a repeatable HTML/inline-JavaScript validation command.
- [x] Add GitHub Actions validation workflow.
- [x] Document current security limitations.
- [ ] Confirm CI passes on the latest branch commit.

## Phase 1 — Backend foundation

- [ ] Create a Supabase project in a suitable region.
- [ ] Add environment variables to Vercel; never commit secrets.
- [ ] Define workspaces, memberships, clients, requests, request items, documents, audit events, and notification jobs.
- [ ] Enable Row Level Security (RLS) on every customer-owned table.
- [ ] Add policies and tests proving one workspace cannot access another workspace's records.
- [ ] Configure authentication and secure account recovery.
- [ ] Add database migrations and a non-production test environment.

## Phase 2 — Document security

- [ ] Use private object storage buckets only.
- [ ] Enforce upload authorization on the server.
- [ ] Validate file size, allowed extensions, MIME type, and file signatures.
- [ ] Generate short-lived signed download URLs only after authorization.
- [ ] Add upload quotas, rate limits, and malware-scanning workflow.
- [ ] Record upload, view, download, approval, rejection, and deletion events.
- [ ] Define retention, deletion, and backup policies.

## Phase 3 — Real client workflows

- [ ] Create requests on the server and persist all state.
- [ ] Issue cryptographically secure, single-purpose, expiring client access tokens.
- [ ] Store only token hashes server-side; support revocation and one-time use where appropriate.
- [ ] Add upload, resubmission, approval, rejection, and completion state transitions.
- [ ] Prevent clients from changing agency-only fields.
- [ ] Add idempotency and concurrency protection.

## Phase 4 — Notifications

- [ ] Select an email provider and verify sending domain.
- [ ] Implement queued email delivery, retry policy, and delivery logs.
- [ ] Add WhatsApp only after business/provider setup and template approval.
- [ ] Stop reminders when a request is complete, paused, or revoked.
- [ ] Add opt-out, quiet hours, rate limits, and duplicate-send protection.

## Phase 5 — AI pre-check

- [ ] Define supported file types and checks.
- [ ] Keep AI checks advisory; never auto-approve legal or financial documents.
- [ ] Handle provider timeouts, malformed output, and unavailable services.
- [ ] Avoid sending sensitive documents to an AI provider without clear consent and suitable data terms.
- [ ] Keep human review and explainable results.

## Phase 6 — Billing and operations

- [ ] Choose payment provider and supported markets.
- [ ] Verify webhook signatures and process events idempotently.
- [ ] Enforce plan limits server-side.
- [ ] Add privacy policy, terms, data-processing information, support, and cancellation flow.
- [ ] Add error monitoring, structured logs, alerts, backups, and restore drills.

## Phase 7 — Launch gate

- [ ] Unit, integration, browser, and end-to-end tests pass.
- [ ] RLS and storage authorization tests pass.
- [ ] Security review and dependency audit complete.
- [ ] Accessibility and mobile usability review complete.
- [ ] Production environment variables verified.
- [ ] Restore and incident-response procedures documented.
- [ ] Launch with a small pilot before general availability.

## Decisions still needed

- Final product name/brand and target customer segment.
- Email provider and WhatsApp provider.
- AI provider and whether document content may be processed externally.
- Payment provider and launch countries.
- Data retention period and customer deletion policy.
