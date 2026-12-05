# Santosh Jammi engineering portfolio

I’m Santosh Jammi, a Lead Data Engineer working on regulated banking data platforms with Azure, Databricks, and Microsoft Fabric. This repository is the source for my engineering portfolio.

[Visit the live portfolio](https://santosh-jammi-portfolio.pages.dev/) · [Browse the résumé page](https://santosh-jammi-portfolio.pages.dev/resume/)

The portfolio includes eight career tracks and nine tailored résumés (general plus eight role-specific editions) covering data engineering, DataOps, Databricks, AI data engineering, Azure, data platforms, Microsoft Fabric analytics, and technical data architecture. The job description matcher runs locally in the browser.

## Topics Directory at a Glance

| Level | Start here |
| --- | --- |
| Explore | [Browse the portfolio](https://santosh-jammi-portfolio.pages.dev/) · [Follow the learning topics](topics/README.md) |
| Practice | [Study the flagship project specifications](docs/flagship-specifications.md) · [Review synthetic lab results](docs/local-lab-results.md) |
| Design | [Trace the static generation decision](docs/adr/0001-static-generation.md) · [Review the synthetic lab design](docs/adr/0002-synthetic-engineering-labs.md) |
| Operations | [Review the privacy design](docs/security-and-privacy.md) · [Check deployment and maintenance](docs/deployment.md) |

<a id="preview-the-portfolio"></a>

<details>
<summary>Quickstart — preview the portfolio locally</summary>

Use Node.js 24 and Python 3.12 from the repository root.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
npm ci
npm run build
npm run preview
```

Open [the local portfolio](http://127.0.0.1:4173/SantoshJammiProfile/). Follow the résumé link and open a role page to check that navigation works under the repository subpath. Use `PREVIEW_BASE=/` to test root hosting.

</details>

## Verify a change

| What changed | What to check |
| --- | --- |
| Public profile, history or résumé content | Run `npm run lint`, `npm test` and `npm run check`. Review the public output for the affected role. |
| Navigation, layout or links | Run `npx playwright install chromium` and `npm run test:browser`. Open the affected deep link directly in the preview. |
| Hosting or release paths | Follow the [deployment guide](docs/deployment.md). Set `SITE_URL` to the final HTTPS base, including its subpath, before building. |

The build writes `dist/`. The Python entry point `generate_cv.py` invokes the same build.

## Work with content

- Edit [content/profile.json](content/profile.json) for global identity, canonical defaults and approved contact links.
- Edit [content/history.json](content/history.json) for shared chronology and qualification names. Use [content/resume.json](content/resume.json) for public résumé summaries, work highlights, skills, and role priorities.
- Edit [content/roles/](content/roles/) and [content/skills.json](content/skills.json) together when updating career tracks or competencies. Validation checks IDs, references and evidence classes.

## Project documentation

### Review the design and its history

- [Repository audit](docs/repository-audit.md), [research findings](docs/research-and-benchmarks.md), and [implementation plan](docs/implementation-plan.md)

### Verify and maintain the site

- [Static generation decision](docs/adr/0001-static-generation.md), [privacy review](docs/security-and-privacy.md), and [deployment and maintenance](docs/deployment.md)
- [DataOps reference](docs/dataops-reference.md), [Databricks compatibility](docs/databricks-compatibility.md), and [flagship specifications](docs/flagship-specifications.md)
- [Repository learning topics](topics/README.md), [GitHub profile draft](docs/github-profile-readme.md), and [profile publication](docs/profile-publication.md)
- [Original implementation report](docs/implementation-report.md) and [recruiter, résumé, and CDC lab update](docs/portfolio-upgrade.md), and [implementation status and verification](docs/portfolio-completion.md)
