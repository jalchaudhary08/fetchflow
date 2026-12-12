# FetchFlow — Development Setup (`production-foundation`)

## Preserved Prototype & Existing Files

The `production-foundation` branch preserves the existing prototype and CI tooling alongside the new Next.js App Router foundation:

- `index.html` (preserved untouched)
- `scripts/validate-html.mjs` (preserved untouched)
- `.github/workflows/ci.yml` (preserved untouched)
- `docs/PRODUCTION-ROADMAP.md`, `SECURITY.md`, and `README.md` (preserved untouched)

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+

## Installation

1. Clone the repository and switch to `production-foundation`:
   `git clone https://github.com/jalchaudhary08/fetchflow.git && cd fetchflow && git checkout production-foundation`
2. Install dependencies:
   `npm install`
3. Create the local environment file (no secrets are needed for Level 1):
   `cp .env.example .env.local`

## Verification Commands

- **Existing prototype validation (CI check):** `npm test` (or `npm run check`)
- **TypeScript check:** `npm run typecheck`
- **ESLint check:** `npm run lint`
- **Next.js production build:** `npm run build`
- **Next.js local dev server:** `npm run dev` (runs at `http://localhost:3000`)

## Migration Sequence

1. Confirm you are on `production-foundation` (never `main`) and verify the preserved prototype and CI files are present.
2. Merge the existing `test` and `check` scripts with the Next.js scripts in `package.json`.
3. Add the Next.js configuration files and `docs/SETUP.md`.
4. Add the Next.js app, shared components, utility files, and public assets.
5. Run `npm install` to install dependencies and generate `package-lock.json`.
6. Run `npm test` and `npm run check` first to confirm existing HTML validation and CI checks still pass.
7. Run `npm run typecheck`, `npm run lint`, and `npm run build`.
8. Commit only intended files. Do not delete or replace `index.html` or `scripts/validate-html.mjs`.
9. Verify the GitHub Actions workflow passes on `production-foundation`.

## Commands & Test Status

The following commands are required and have **not yet been executed** by the code generator:

```bash
npm install
npm test
npm run check
npm run typecheck
npm run lint
npm run build
```

Expected results are pending execution. The existing HTML validator should pass, and the Next.js typecheck, lint, and build should complete without errors. Do not mark these checks as passed until their actual results are observed.

## Level 1 Completion Report

- **Level:** 1 — Repository Architecture Preparation and Next.js Foundation
- **Status:** Revision submitted; verification pending
- **Code generated:** Yes
- **Files updated:** `package.json`
- **Files created:** `docs/SETUP.md`
- **Tests executed by code generator:** None
- **Next level:** Level 2 — SSR landing page, branding, hero, and navigation (blocked until Level 1 verification and approval)
