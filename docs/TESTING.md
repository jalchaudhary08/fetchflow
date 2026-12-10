# Testing Guide

## 1. Unit Tests (Vitest)
Covers magic-link token hashing/expiry, magic-byte file signature validation, Razorpay HMAC-SHA256 webhook verification, and Zod request schemas:
```bash
npm run test:unit
```

## 2. Static Checks & Production Build
```bash
npm run typecheck
npm run lint
npm run build
```

## 3. End-to-End Tests (Playwright)
Install browser binaries once, then run:
```bash
npx playwright install chromium
npm run test:e2e
```
Note: Full authenticated dashboard, R2 upload, and webhook E2E flows require live or staging `.env.local` credentials.
