# Security and privacy assessment

## Publishing boundary

Publish only the generated `dist/` directory. Its contents come from explicitly selected templates and files. Builds reject invalid role and evidence references, project source filenames outside the lab pattern, and credentials without issuer evidence. The artifact checker enumerates allowed paths and inspects text, PDFs and DOCX. Private sibling repository details and old planning pages are outside the published tree. Job input is processed in local memory and is excluded from URLs, local storage and outbound requests. The matcher loads its analysis module and sanitized evidence catalogue from the site origin. A document policy blocks native form submissions and limits scripts and network connections to that origin.

The public résumés use a reviewed set of details from the owner-supplied résumé alongside the shared chronology. They exclude direct contact details and the client name. Employment, reported outcomes and listed certifications carry self-reported provenance. Credential badges in the wider site still require issuer verification. Personal project examples have their own section.

## Historical exposure

The baseline branch contains direct contact values and career-management material in earlier Git objects and downloadable files. Root and nested PDFs and DOCX files were exact duplicates and contained a phone number and email. The current branch replaces the old file paths through the generated artifact. Inspect remote branches, releases, pull-request attachments, logs and CDN caches before any visibility change. A historical removal would require the owner to coordinate affected clones, hosting caches and released copies. Removing contact information from a later version does not remove earlier copies.

## Deployment controls

The pull-request workflow has read-only permissions. The Pages deployment workflow is manually dispatched from the default branch. Its deployment job receives only Pages and identity-token permissions and uses the `github-pages` environment. Use environment reviewers when the account supports them. The browser policy is set by a meta tag for portability. Add `frame-ancestors 'none'` and other response headers at the host where supported, because a meta policy cannot set that directive. The site needs no database, third-party scripts, analytics, or authentication tokens.

## Residual risks

Public facts and application text require editorial review. Pattern and secret scanners miss some sensitive details, especially in old binary files and external copies. Role and skills matching use deterministic heuristics and cannot verify employer requirements or infer equivalence between differently scoped projects. A public repository visibility change would expose Git history and source independently of Pages. The public source started from a reviewed snapshot. Legacy Git history, pull-request refs and generated files remain in the separate private archive.
