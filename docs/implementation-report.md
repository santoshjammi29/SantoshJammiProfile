# Portfolio implementation report

This report records the initial portfolio implementation and its local verification. The release artifact is `dist/`. The current site is hosted on Cloudflare Pages, and the GitHub profile README remains a draft. [Live portfolio](https://santosh-jammi-portfolio.pages.dev/).

## Files and deliverables

| Files | Change |
| --- | --- |
| `docs/repository-audit.md`, `docs/research-and-benchmarks.md`, `docs/implementation-plan.md`, `docs/adr/0001-static-generation.md` | Baseline inspection, reference research, phased plan, and the choice of static generation with relative links and progressively enhanced browser controls. |
| `content/*.json`, `content/roles/*.json`, `schemas/*.json`, `scripts/content.js` | Shared public facts and provenance, 258 skills, eight independent competency matrices, project mappings, target-role copy, and schema and cross-reference validation. |
| `build-public-resume.js`, `scripts/pages.js`, `scripts/templates.js`, `app.js`, `style.css`, `src/matcher.js` | Responsive home and role pages, project and skills filters, internal search, case studies, recruiter copy, browser-local job comparison, and statically navigable pages. |
| `scripts/resumes.js`, `generate_cv.py`, `requirements.txt` | One evidence-filtered résumé model for all four formats. Generates HTML, plain text, PDF and DOCX for each of eight roles plus the general variant. Also generates share images from the same profile configuration. |
| `docs/github-profile-readme.md`, `docs/profile-publication.md`, `content/recruiter.json` | Draft GitHub profile and publication checklist, role-specific LinkedIn copy, and a recruiter kit accessible from the site. A Markdown and JSON registry of 14 companion repositories is available separately in the workspace outputs folder. |
| `labs/`, `docs/flagship-specifications.md`, `docs/dataops-reference.md`, `docs/databricks-compatibility.md`, `docs/case-study-template.md` | Eight project specifications and corresponding site case studies, five standard-library synthetic labs, an optional PySpark benchmark, and cloud reference designs with validation criteria. |
| `tests/`, `scripts/check.js`, `scripts/preview.js`, `eslint.config.js`, `package.json`, `package-lock.json`, `.github/workflows/` | Source and Markdown formatting checks, deterministic build, résumé parity, subpath preview, test coverage, dependency and secret scanning, and an owner-dispatched Pages workflow. CI publishes a short-lived review archive. |
| `README.md`, `AGENTS.md`, `.gitignore`, `docs/deployment.md`, `docs/security-and-privacy.md` | Developer and agent instructions, deployment, rollback and maintenance, a public-output boundary and a record of historical exposure. |
| Legacy root HTML and résumé files, and the duplicated `public-resume/` tree | Replaced by validated generation. The build creates sanitized aliases for the previous résumé and landing URLs. |

## Local release checks

| Check | Result |
| --- | --- |
| Lint, formatting and build | ESLint passed. `npm run check` compared two builds byte for byte and validated 85 allowlisted files, 37 unique page titles, page metadata, privacy markers and internal links. |
| Unit and integration tests | Four Node tests and six Python tests passed. They exercise validation errors and unsafe URLs, résumé projection, matching terminology, five synthetic labs, and content parity across all 36 primary résumé artifacts. |
| Chromium on the repository subpath | All eight role selections and direct URLs, history navigation, filters, search, clipboard, downloads, print, matcher privacy, JavaScript fallback, narrow mobile layout, and keyboard flows passed. Thirteen axe scans reported zero violations in the selected WCAG rules and states. Automated scans and keyboard sampling cover only part of WCAG 2.2 AA. |
| Document rendering | Visually checked all 18 PDF and DOCX sheets. Every variant rendered on one page. Some role editions are sparse because the published evidence set currently contains mainly synthetic labs. |
| Secrets and advisories | Gitleaks reported zero findings in the reachable Git history and public output. npm and pip-audit reported zero known advisories for the checked dependency set. A public text scan found none of the 14 private companion repository identifiers. The repository audit separately found direct contact information in prior résumé versions. |
| Local Spark benchmark | Across six warm measurements, the broadcast hash and sort-merge joins produced identical checksums. Median timings were 73.1 ms and 117.5 ms. See the [benchmark setup and shuffle results](databricks-compatibility.md#measured-local-spark-comparison). |

## Performance observations

Across four local Chromium runs at 1440 by 960, homepage LCP was 0.97–1.18 s and CLS was 0–0.00051. Mobile emulation at 390 by 844 and four-times CPU slowdown gave LCP of 3.86–4.06 s, above the 2.5 s target. Loading the matcher only when used reduced the initial request count. The final run measured 1.18 s desktop LCP, zero observed desktop shift, and 3.86 s mobile LCP. These observations used loopback networking. Field LCP, CLS and INP remain unmeasured.

## Evidence and deployment limits

- The role pages label employment chronology as owner-reported. The downloadable editions exclude unverified titles, achievements, education and credentials. The referenced certification programs are study targets.
- The registry snapshot lists all 14 companion repositories as private. The public case studies use synthetic material. Azure, Fabric, Databricks and managed infrastructure validation still requires authorized test environments.
- The proposed Pages URL returned HTTP 404 at preflight, and automated access to LinkedIn was unavailable. GitHub Actions execution, production smoke tests, protected settings, Cloudflare hosting and signed-out link access remain unverified for this release.
- Publish only the generated artifact and keep the source repository and previous résumé history restricted. Existing copies in Git history, releases, mirrors or caches require a separate exposure review.

## Release procedure

Use the [deployment runbook](deployment.md) to set the final `SITE_URL`, validate the archive, review access, and dispatch the Pages workflow after owner approval. The workflow builds the site on the default branch, deploys it and smoke-tests the home page, a nested role and a résumé PDF. The runbook covers direct upload and rollback as well. Publish the [GitHub profile draft](github-profile-readme.md) after its portfolio links resolve from a signed-out session.
