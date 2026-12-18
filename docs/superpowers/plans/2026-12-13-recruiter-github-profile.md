# Recruiter-Focused GitHub Profile & Résumé Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade `SantoshJammiProfile`'s GitHub landing page (`README.md`), career experience copy (`content/profile.json`), and 9 role-tailored PDFs (`resume/*.pdf`) via `build.py` so recruiters and hiring managers get a clear, factual, high-signal overview within seconds.

**Architecture:** `content/profile.json` remains the canonical data source, and `build.py` deterministically regenerates `README.md`, `index.html`, `docs/01.md`–`08.md`, and `resume/*.pdf`. `tests/test_labs.py` and `tests/site.mjs` verify generated artifacts, PDF invariants, and interactive site controls.

**Tech Stack:** Python 3.9+ (ReportLab, `unittest`), Node.js 24 (`happy-dom@21.0.4`), Markdown + Mermaid.

**Spec:** `docs/superpowers/specs/2026-12-13-recruiter-github-profile-design.md`

## Global Constraints
- Preserve the 4-tuple schema of `content/profile.json["history"]` (`[org, dates, role, summary]`) and 9-role order synced with `content/focus.json`.
- Keep all synthetic fixtures explicitly labeled; never introduce fabricated metrics, client names, or implied cloud benchmarks.
- Keep every generated `resume/*.pdf` single-page (`assert y > 20`) and deterministic (`invariant=1`).
- Quote Mermaid labels containing parentheses and avoid raw `<`, `>`, `<=`, or unescaped `$`.
- Run all commands from `/Users/santosh/Documents/antigravity/SantoshJammiProfile`.

## Review Focus
1. **PDF single-page overflow** when TCS/LTI/Infosys summaries grow longer — pinned by `build.py`'s `assert y > 20` across all 9 role PDFs.
2. **Broken relative links in `README.md`** (e.g., `resume/<slug>.pdf` or `docs/01.md`–`08.md`) — pinned by `test_readme_artifacts` checking every role PDF path and every case-study doc path exists and appears in `README.md`.
3. **Mermaid syntax breakage on GitHub** from unquoted parentheses or raw `<`/`>` — pinned by `test_readme_artifacts` asserting the Mermaid block contains no raw `<` or `>` inside node labels.
4. **Duplicated TCS pipeline sentence in PDFs** once `profile.json` carries the fuller TCS summary — pinned by removing the hard-coded duplicate `line('Designed medallion pipelines...')` in `build.py` and asserting `y > 20`.
5. **Interactive site regression** from `profile.json` edits — pinned by running `node tests/site.mjs` against the regenerated `index.html`.

---

### Task 1: Update Canonical Profile Data (`content/profile.json`)

**Files:**
- Modify: `content/profile.json:1-28`
- Test: `tests/test_labs.py`, `tests/site.mjs`

**Interfaces:**
- Consumes: Existing `content/profile.json` schema (`history`, `roles`, `skills`, `ecosystem`, `education`).
- Produces: `content/profile.json` with `"pagesUrl": "https://santoshjammi29.github.io/SantoshJammiProfile/"` and sharpened factual 4-tuple `history` entries consumed by `build.py` and `src/site.js`.

- [ ] **Step 1: Update `content/profile.json`**
  - Add `"pagesUrl": "https://santoshjammi29.github.io/SantoshJammiProfile/"` right after `"siteUrl"`.
  - Replace the 3 `history` summary strings with the exact approved factual copy:
    - TCS: `"Led technical coordination for a Netherlands banking production cutover across product owners, architects, and offshore engineering teams. Designed Azure Databricks and Medallion pipelines with ordered CDC/Delta MERGE processing and controlled Azure DevOps releases across Dev, QA, UAT, and Production."`
    - LTI: `"Re-architected Azure Data Factory ingestion pipelines to eliminate small-file overhead across lakehouse storage, and redesigned Power BI semantic models with aggregation tables for faster executive reporting."`
    - Infosys: `"Promoted twice from System Engineer to Technology Analyst; engineered SQL/ETL data quality checks, reconciliation controls, and enterprise reporting workflows."`

- [ ] **Step 2: Rebuild and run existing tests to confirm no regression**
  - Run: `python3 labs/run.py && python3 build.py && python3 -m unittest discover -s tests -v`
  - Expected: All 5 existing unit tests PASS and all 9 PDFs build without `AssertionError` on `y > 20`.

---

### Task 2: Executive `README.md` Generator, Single-Page PDF Polish & Artifact Tests

**Files:**
- Modify: `tests/test_labs.py:23-41`
- Modify: `build.py:38-132`
- Regenerate: `README.md`, `index.html`, `docs/01.md`–`docs/08.md`, `resume/*.pdf`

**Interfaces:**
- Consumes: `content/profile.json` (`pagesUrl`, `history`, `skills`, `ecosystem`, `roles`, `education`), `content/focus.json`, `content/cases.json`.
- Produces: Deterministic `README.md` (hero badges, 9-role résumé table, 6-pillar skills matrix, experience & education, Mermaid delivery flow, 8 synthetic case studies table, ecosystem table, collapsible deep-dive & local preview), polished single-page `resume/*.pdf`, and updated `tests/test_labs.py`.

- [ ] **Step 1: Write failing `test_readme_artifacts` in `tests/test_labs.py`**
  - Add `test_readme_artifacts(self)` asserting `README.md` contains:
    - `profile['pagesUrl']` (live GitHub Pages link)
    - Every `(slug, title, *_)` role link `(resume/{slug}.pdf)`
    - Every skill pillar title from `profile['skills']`
    - Every ecosystem item title and URL from `profile['ecosystem']`
    - Every case study doc link `(docs/{i:02}.md)` and the explicit synthetic-data disclaimer (`synthetic data`)
    - A `mermaid` fenced block with `flowchart LR` and no raw `<` or `>` inside `["..."]` node labels
    - Collapsible `<details>` section for deep-dive labs and local preview.

- [ ] **Step 2: Run unit tests to verify the new test fails**
  - Run: `python3 -m unittest discover -s tests -v`
  - Expected: `test_readme_artifacts` FAILS (current 28-line `README.md` lacks `pagesUrl`, skills pillars, ecosystem table, Mermaid diagram, and `<details>`).

- [ ] **Step 3: Polish PDF generation in `build.py:38-79`**
  - Draw a clean `#007064` horizontal rule (`1pt`) beneath the contact header line.
  - Include clickable Portfolio URL (`santoshjammi29.github.io/SantoshJammiProfile`) alongside LinkedIn and GitHub with accurate `pdfmetrics.stringWidth` link rectangles.
  - Format experience descriptions cleanly and remove the duplicated hardcoded `'Designed medallion pipelines...'` line under TCS (since the approved TCS summary in `profile.json` now covers it), keeping `focuses[idx][1]` as the role-specific highlight.
  - Keep `invariant=1` and `assert y > 20, y`.

- [ ] **Step 4: Upgrade `README.md` generation in `build.py:80-132`**
  - Render Hero header (`# Santosh Jammi · Senior Data Engineer & Lakehouse Architect`), shields.io quick-action badges (Live Portfolio, General Résumé PDF, LinkedIn, `moderndataengineer.uk`), and executive summary.
  - Render **Role-Tailored Résumés** Markdown table (`Role | Target Focus | Résumé | Paired Case Study`) for all 9 roles.
  - Render **Core Technical Stack** Markdown table from `profile['skills']` (6 pillars + links to `moderndataengineer.uk`).
  - Render **Experience & Education** section from `profile['history']` and `profile['education']`.
  - Render **End-to-End Delivery Flow** Mermaid `flowchart LR` (quoted labels, zero raw `<`/`>`/`$`).
  - Render **Selected Engineering Case Studies** Markdown table (`Category | Case Study | Stack | Verified Outcome | Key Design Decision`) with the synthetic-data notice.
  - Render **Public Engineering Ecosystem** Markdown table from `profile['ecosystem']`.
  - Wrap Deep-Dive Resources (`docs/decisions.md`, `labs/spark_trials.py`, `content/incidents.txt`) and Local Preview / Maintenance (`docs/maintenance.md`) in a collapsible `<details>` block.

- [ ] **Step 5: Regenerate all artifacts and run full verification suite**
  - Run: `python3 labs/run.py && python3 build.py`
  - Run: `python3 -m unittest discover -s tests -v`
  - Run: `node tests/site.mjs` (using local or temp `happy-dom@21.0.4` if not already installed)
  - Expected: All Python unit tests PASS, `Site controls passed`, and `git status` shows only expected files modified.
