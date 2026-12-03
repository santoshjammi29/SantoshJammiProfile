# Santosh Jammi engineering portfolio

I’m Santosh Jammi, a Lead Data Engineer working on regulated banking data platforms with Azure, Databricks, and Microsoft Fabric. This repository is the source for my engineering portfolio.

[Visit the live portfolio](https://santosh-jammi-portfolio.pages.dev/) · [Read the role-specific résumés](https://santosh-jammi-portfolio.pages.dev/resume/)

The portfolio includes eight career tracks and case studies on change data capture, DataOps release promotion, lakehouse modeling, and AI retrieval. Seven synthetic reference implementations under `labs/` let you run the examples locally. The job description matcher runs in the browser. The engineering lab includes 28 local exercises in SQL, Spark, DataOps, reliability, retrieval, and analytics.

## Develop and verify

Use Node.js 24 and Python 3.12, the versions used in CI. A virtual environment keeps document generation dependencies isolated.

```sh
npm ci
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
npm run lint
npm test
npm run check
npx playwright install chromium
npm run test:browser
npm run preview
```

The preview opens at `http://127.0.0.1:4173/SantoshJammiProfile/`. Set `PREVIEW_BASE=/` to simulate root hosting. `npm run build` writes `dist/`, and `python3 generate_cv.py` invokes the same build. Set `SITE_URL` to the final HTTPS base, including any repository subpath, before creating a release artifact.

## Work with content

- Edit `content/profile.json` for global identity, canonical defaults and approved contact links.
- Edit `content/history.json` for shared chronology and qualification names. Use `content/resume.json` for reviewed, public-safe résumé summaries, reported work highlights, and role priorities. The generated résumés label career details and credentials as self-reported.
- Edit `content/roles/`, `content/skills.json` and `content/projects.json` together when adding evidence. Validation checks IDs, references and evidence classes.
- Run the local synthetic examples in `labs/` with Python. Their shared suite runs with `python3 -m unittest discover -s tests`.

## Project documentation

- [Repository audit](docs/repository-audit.md), [research findings](docs/research-and-benchmarks.md), and [implementation plan](docs/implementation-plan.md)
- [Static generation decision](docs/adr/0001-static-generation.md), [privacy review](docs/security-and-privacy.md), and [deployment and maintenance](docs/deployment.md)
- [DataOps reference](docs/dataops-reference.md), [Databricks compatibility](docs/databricks-compatibility.md), and [flagship specifications](docs/flagship-specifications.md)
- [Repository learning topics](topics/README.md), [GitHub profile draft](docs/github-profile-readme.md), and [profile publication](docs/profile-publication.md)
- [Original implementation report](docs/implementation-report.md) and [recruiter, résumé, and CDC lab update](docs/portfolio-upgrade.md), and [implementation status and verification](docs/portfolio-completion.md)
