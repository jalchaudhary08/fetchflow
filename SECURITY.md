# Security Policy

FetchFlow is currently a frontend demonstration and is not approved for production use with real client documents or personal data.

## Reporting a vulnerability

Do not publish secrets, access tokens, private client documents, or exploit details in public issues. Report suspected vulnerabilities privately to the repository owner.

## Current security limitations

- No production authentication or authorization is implemented.
- No private object storage or upload malware scanning is configured.
- No server-side magic-link token issuance or expiry validation is configured.
- No server-side rate limiting, audit logging, or tenant isolation is configured.
- Demo interactions and sample records must not be treated as real client workflows.

These limitations must be resolved and tested before onboarding real customers or uploading real documents.
