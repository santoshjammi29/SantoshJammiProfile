# Security Policy

## Supported Versions

Only the latest `main` branch (the deployed site) is supported.

## Reporting a Vulnerability

Please use GitHub's **private vulnerability reporting**:
[Report a vulnerability](https://github.com/santoshjammi29/SantoshJammiProfile/security/advisories/new).
Do **not** open public issues or pull requests for security problems.

Include a clear description, reproduction steps, and the potential impact. You can expect an
acknowledgement within a few days.

## Privacy Invariants

This repository publishes a public résumé site. Personal contact details (email, phone) must never
appear in the public build; `scripts/check.js` enforces this in CI. Secret scanning, push protection
and Dependabot security updates are enabled for this repository, and `.githooks/install-hooks.sh`
installs a local gitleaks pre-commit hook.
