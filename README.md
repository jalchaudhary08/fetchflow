# FetchFlow

FetchFlow is a client document collection and follow-up portal.

## Project status

**Current status: frontend prototype — not production-ready.**

The current `index.html` contains an interactive demonstration with sample records. It does not yet provide production authentication, tenant isolation, persistent customer data, private document storage, real magic links, email/WhatsApp delivery, AI document processing, or billing. Do not use it to collect real client documents until the production controls are implemented and verified.

## Development

Requirements: Node.js 22+

```bash
npm test
```

The validation script checks basic document structure, duplicate static HTML IDs, and inline JavaScript syntax. It is a baseline check, not a complete browser, security, accessibility, or integration test suite.

## Architecture plan

The production implementation is planned in phases:

1. Foundation and automated checks.
2. Supabase project, database schema, authentication, and tenant-level authorization.
3. Private document storage, upload validation, size/type limits, and secure download links.
4. Server-side request workflows, client magic links, approvals, and audit events.
5. Email and WhatsApp notification providers with retry and rate-limit handling.
6. AI document pre-check with explicit limitations and human review.
7. Billing, subscription entitlements, onboarding, support, privacy, and operational monitoring.
8. End-to-end testing, security review, backup/recovery checks, and controlled production launch.

See [Production Roadmap](docs/PRODUCTION-ROADMAP.md).

## Security

Read [SECURITY.md](SECURITY.md) before using this project with real customer data.
