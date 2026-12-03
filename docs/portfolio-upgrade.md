# Portfolio recruiter, résumé and CDC lab update

## Executive summary

The public portfolio baseline at `0ee409f` already provided a static generator, eight career tracks, a browser-local job matcher and nine résumé variants. The 3 December 2026 live homepage showed project and résumé links in the hero and no dedicated experience route in the main navigation. This release candidate adds a direct employment review path, selectable role-specific accomplishments, more accessible exports and a CDC exercise. It uses the existing Node 24 and Python generator. [Live portfolio](https://santosh-jammi-portfolio.pages.dev/)

## What changed

| Measure | Public checkout baseline | Release candidate |
| --- | --- | --- |
| Generated content pages, excluding the legacy résumé alias | 36 | 38 |
| Public artifacts checked against the allowlist | 85 | 105 |
| Dedicated experience page | No | Yes. Reachable from the hero, primary navigation, recruiter page and search. |
| Primary résumé formats per edition | 4 | 6. HTML, PDF, editable DOCX, text, Markdown and structured JSON. |
| Direct PDF and Word downloads on the résumé index | 0 | 18, two per edition |
| Roles with a selected subset of the nine reported work highlights | 0 of 8 | 8 of 8. Each role has four or five highlights from the approved projection. |
| PDF pagination | Two pages per edition | Eight one-page role editions and a two-page general résumé |
| Interactive CDC scenarios | 0 | 3, with input, trace and stored state using native disclosure controls |

## Information architecture and evidence

- Experience, Tracks, Projects, Writing and Search now appear in primary navigation. Skills, case studies, the engineering lab, the matcher and contact are discoverable from the footer. The existing résumé URL and all previously generated paths are retained.
- The experience route renders published chronology from the existing projection. The current title and work statements fall back to the same owner-reported résumé record used in the documents. Earlier role titles appear when verified. The site uses the labels **Owner-reported** and **Verified** according to the source records.
- The general résumé retains the full reviewed work selection. Role variants choose different work highlights and up to two implemented projects mapped to the role. Reported credential codes are kept compact in the role variants. The master includes their names. Both retain the source qualification.
- The CDC lab models the same conditions as the repository's SQLite reference. Repeating an event is safe, older versions cannot resurrect deletes, and a same-version conflict aborts the whole batch. The catalogue and downloads use the approved public projection.
- The existing GitHub profile draft and LinkedIn text are available in [the GitHub draft](github-profile-readme.md), [the branding publication guide](profile-publication.md) and `content/recruiter.json`.

## Benchmark and hiring signals

This is a directional sample reviewed on 3 December 2026. Employer postings were selected for an explicit role-to-evidence match. The sample does not establish frequency, hiring outcomes or a percentile ranking. The [original benchmark review](research-and-benchmarks.md) records previous research on GitHub profiles, engineering projects and Reddit discussions.

| Reference | Hiring or design signal | Portfolio application |
| --- | --- | --- |
| [Brittany Chiang](https://brittanychiang.com/) | Immediate identity, experience and project paths | Put professional experience and résumé access ahead of the larger competency catalogue. |
| [Julia Evans](https://jvns.ca/) | Technical explanations organized around specific questions | Give readers a concrete CDC failure case to reason through. |
| [Sytac, Senior Data Engineer, Netherlands](https://job-boards.eu.greenhouse.io/sytac/jobs/4761022101) | Modular Python, PySpark and SQL pipelines, tests and version control | Ingestion, CDC ordering, schema contracts and a replayable personal implementation. |
| [RevoData, Senior Data Engineer, Netherlands](https://apply.workable.com/revodata-nl/j/259B423CBF/) | Hands-on Databricks delivery | Delta MERGE and lifecycle work in the Databricks edition. |
| [Enpal, Senior Data Engineer, Germany](https://jobs.ashbyhq.com/enpal/c4a9146a-d300-4579-9e54-4cbe7805c5fc) | Reusable pipeline tooling and platform guardrails | Ingestion contracts, quarantine and promotion in the platform edition. |
| [Bidgely, Senior Data Engineer, India](https://jobs.ashbyhq.com/bidgely-inc/019160f2-fe49-46c7-b100-b4e5a9b45d8a/) | Batch and streaming pipelines with Spark and Delta | Keep batch and CDC implementation within the professional scope in the résumé. |
| [Capco, Senior Azure Data Engineer, UK](https://job-boards.greenhouse.io/capco/jobs/7588658) | Secure Delta pipelines, Databricks governance and CI/CD | Make deployment and governance visible in the Azure and DataOps review paths. |
| [STACK Infrastructure, Senior Databricks Data Engineer, UK](https://jobs.ashbyhq.com/stack-infrastructure-emea/371e4da9-03ad-4e8e-a870-76adb75fc69f) | Unity Catalog, release environments, recovery and monitoring | Record governed Databricks workspace execution as a remaining validation step. |
| [Guidepoint, Search & AI, Canada](https://job-boards.greenhouse.io/guidepoint/jobs/8936500002) | Index design, operational ownership and relevance | Link retrieval evaluation and ingestion together as separate personal implementations. |
| [Implicit, Applied AI Engineer, remote in the US](https://job-boards.greenhouse.io/implicit/jobs/8039713) | Document ingestion, retrieval and answer evaluation | Keep the owner-reported ingestion claim and the local retrieval evaluation evidence distinct. |
| [Dhebe Digitals, LLM & Retrieval Engineer, remote in India](https://www.dhebe.com/careers/llm-retrieval-engineer/) | Permission-aware retrieval, relevance and citation checks | Use tenant isolation and ranking metrics as explicit lab outcomes. |

The DataOps observations are drawn from data-platform delivery responsibilities in the sampled postings. A full hiring study still needs 10–15 distinct postings per primary track, dedicated DataOps listings, secondary-role sampling and additional global-remote coverage.

## Verification

| Check | Result |
| --- | --- |
| Lint, build, deterministic output and internal links | Passed. Two builds produced identical bytes and the allowlist checks covered 105 paths and 39 unique HTML titles. |
| Unit and artifact tests | Five Node and six Python tests passed, including selectable PDF text order, editable Word content, document contact links, privacy checks, chronology and CDC outputs. |
| Chromium and web accessibility | Suite updated to exercise the experience route, keyboard disclosure and new formats. Execution was blocked when the sandbox denied binding to 127.0.0.1. |
| Security | Gitleaks scanned the public baseline history and built output with zero findings. Registry access prevented a fresh npm advisory scan. No new runtime dependencies. |
| Performance | No new field or local browser metrics were collected. The [original implementation report](implementation-report.md) documents historical LCP and CLS observations. |
| Production | The original homepage loaded in the browser on 3 December 2026. Deployment and production verification of this candidate remain pending. |

## Remaining release work

| Priority | Work | Completion evidence |
| --- | --- | --- |
| 1 | Verify the reported current title, credential status and dates, client-disclosure permission and any quantified outcomes the owner wants to retain. | Owner approval and issuer links where available. Keep supporting records outside the published tree. |
| 2 | Run the browser suite and review mobile views, contrast, keyboard navigation and before-and-after page loads. | Chromium smoke results, axe output and comparable LCP and CLS runs. |
| 3 | Add SQL, Spark, DataOps and retrieval exercises and a maintainable engineering article index. | Runnable examples against documented datasets, fixtures and versioned benchmarks. |
| 4 | Validate Spark, Fabric and Azure reference designs in authorized test workspaces. | Environment, data, config, result, reproducible command and data-handling approval. |
| 5 | Coordinate companion handbook updates, international market sampling, public links and profile publication. | Signed-out link checks, independently reviewed source reports and approved branding changes. |

The companion checkouts were inspected for orientation. The DataOps handbook already has role-based start paths and local validation instructions. The PySpark handbook already surfaces a tiered curriculum, architecture blueprints and zero-JVM validation. Companion repository changes and cloud integration were outside the completed local implementation.

## Build and release

Use the [developer setup](../README.md) and [deployment guide](deployment.md).

```sh
npm run lint
npm test
npm run check
npm run test:browser
npm run preview
```

Use the authorized deployment workflow for `dist/`. The public status of existing portfolio links may differ from this candidate until it is deployed.
