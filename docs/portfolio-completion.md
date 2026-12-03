# Portfolio completion and verification report

Reviewed 3 December 2026. This report extends the [first implementation pass](portfolio-upgrade.md). The public portfolio still uses the existing static Node and Python build.

| Prompt scope | Implemented evidence | Pending validation or work |
| --- | --- | --- |
| Professional identity and career tracks | Eight target role pages with evidence classes, career chronology, a dedicated experience page, and eight role-specific recruiter briefs | Independently confirm the reported current title, dates, credentials and disclosure-sensitive claims |
| Hiring and portfolio research | Benchmark references plus 12 samples per primary track and a complementary-role sample | Broader dedicated Fabric coverage and recruiter review |
| Website, navigation and design | Responsive static routes, dark and light preferences, mobile links, searchable labs and writing, breadcrumbs, branded 404 and continued legacy résumé paths | Manual assistive-technology review and full visual regression |
| Nine résumés | Six generated formats, direct PDF and DOCX downloads, expanded role summaries and engineering focus, at least two annotated project references per targeted edition, two-page layouts | Human review of factual claims and qualifications |
| Recruiter matcher | Automatic or selected track, weighted skill overlap, requirement groups, individual evidence reasons, interview questions, associated résumés and owner-reported highlights | Observe recruiter use and test against a reviewed multilingual posting set |
| Interactive labs | 28 tools across SQL, CDC, Spark, DataOps, governance, reliability, RAG and analytics. The SQL preset plans are produced by SQLite. Other examples explain their modeled assumptions. | Arbitrary in-browser SQL and live cloud execution are separate implementations |
| Flagship work | Tested CDC checkpoint recovery, local artifact promotion, tenant registration and quotas, synthetic pipeline telemetry, retrieval and citation checks, SQLite analytics and a documented Spark experiment | Cloud Azure, Databricks and Fabric deployments, managed tooling, production controls, and remaining Spark experiments |
| Technical knowledge and branding | Four original articles with reproducible commands, an RSS feed, authorized evidence links, repo and LinkedIn drafts | Independent LinkedIn publication and additional reviewed articles |
| Architecture and operations | Case studies, lifecycle diagrams, two ADRs and service-specific recovery paths | Full C4 coverage and validation of deployment-specific recovery |
| SEO, security and privacy | Public sitemap, RSS, schema.org metadata, noindex 404, Cloudflare static security headers and privacy page. The matcher and lab inputs stay in the browser. | Confirm headers and index coverage on the deployed release |
| CI, performance and analytics | Deterministic artifact allowlist, Node and Python tests, browser suite with seven reflow widths, secret scans, reproducible local benchmark and existing GitHub Actions build and a weekly external link check | Production deployment, field Core Web Vitals, preview approval setup and privacy-reviewed analytics |
| Maintenance | Changelog, [quality rubric](portfolio-quality-rubric.md) and [deployment runbook](deployment.md) | Repeat the review after cloud and browser validation |

See the [hiring sample](global-job-market-research.md), [measurements](local-lab-results.md), [platform operations guide](platform-operations.md) and [interactive-lab decision](adr/0002-synthetic-engineering-labs.md). The local examples and measured outputs use synthetic data.

## Verification commands

```sh
npm run lint
npm test
npm run check
npm run test:browser
gitleaks dir --redact --no-banner dist
python3 -m labs.local_benchmark --trials 7
```

A successful Git push publishes source to the authorized repository. Cloud workspace provisioning, applying production infrastructure, changing hosting settings and publishing a LinkedIn profile are separate accountable actions. Use the [deployment runbook](deployment.md) for the site release.
