# Recruiter-Focused GitHub Profile & Résumé Refresh Design

**Date:** 2026-12-13  
**Scope:** Small change (`content/profile.json`, `build.py`, `tests/test_labs.py`, and regenerated artifacts `README.md`, `index.html`, `resume/*.pdf`)

## Intent & Audience
Make `https://github.com/santoshjammi29/SantoshJammiProfile` immediately compelling and scannable for recruiters and hiring managers, bringing the GitHub landing page (`README.md`), experience copy, and 9 role-tailored PDFs up to the same bar as the recently revamped live portfolio (`index.html`).

## Goals
- Let a recruiter grab the right role-tailored PDF, open the live interactive portfolio (`https://santoshjammi29.github.io/SantoshJammiProfile/`), or scan core skills and experience within 15 seconds on GitHub.
- Keep `build.py` + `content/profile.json` as the single source of truth so `README.md`, `index.html`, and `resume/*.pdf` never drift.
- Strengthen experience summaries in `content/profile.json` using crisp, factual scope-and-outcome language (no fabricated metrics).
- Polish the single-page A4 ReportLab PDF layout (header rule, portfolio link, cleaner spacing and bulleting, no duplicated TCS copy).

## Non-Goals & Anti-Goals
- No changes to the interactive web UI (`src/page.html`, `src/style.css`, `src/site.js`), labs, or case-study fixtures.
- No static screenshot binaries that would go stale when the UI changes.
- No unverified metrics, client names, or implied production benchmarks—synthetic fixtures remain explicitly labeled.

## Constraints
- Preserve the 4-tuple schema of `profile.json["history"]` (`[org, dates, role, summary]`) and 9-role order synced with `content/focus.json`.
- Every generated `resume/*.pdf` must stay single-page (`assert y > 20`) and deterministic (`invariant=1`).
- Mermaid diagrams in `README.md` must quote labels with parentheses and avoid raw `<`/`>`/`$`.
- Must pass `python3 labs/run.py && python3 build.py`, `python3 -m unittest discover -s tests -v`, and `node tests/site.mjs`.

## Approaches Considered
1. **Executive `README.md` Overhaul (`build.py` only):** Fast and zero risk to `profile.json`/PDFs, but leaves short experience blurbs and basic PDF styling unchanged.
2. **Full Recruiter Package (`profile.json` + `build.py`) *(Selected)*:** Upgrades `README.md`, experience copy across README/site/PDFs, and single-page PDF polish while staying 100% auto-generated and drift-free.
3. **Full Package + Live Screenshot & GitHub Repo Metadata:** Adds a clickable UI screenshot and repo settings polish, at the cost of maintaining a binary image asset.

## Design Summary
- **`content/profile.json`**:
  - Add `"pagesUrl": "https://santoshjammi29.github.io/SantoshJammiProfile/"` so the live GitHub Pages site is first-class alongside `siteUrl`.
  - Upgrade the 3 `history` summaries (TCS, LTI, Infosys) with sharper, strictly factual scope-and-outcome phrasing.
- **`build.py` (`README.md` generator)**:
  - Hero block with shields.io quick-action badges (Live Portfolio, General Résumé PDF, LinkedIn, `moderndataengineer.uk`) and value proposition.
  - **Role-Tailored Résumés** table (all 9 roles, focus, PDF link, paired case study).
  - **Core Technical Stack** table auto-generated from the 6 `skills` pillars.
  - **Experience & Education** summary from `history` and `education`.
  - **Delivery Architecture** Mermaid `flowchart LR` (Azure Event/Source -> ADLS/Bronze -> Databricks/Silver -> Fabric/Gold -> Azure DevOps/Unity Catalog).
  - **Selected Engineering Case Studies** table (8 synthetic proofs with disclaimer).
  - **Public Ecosystem** table (`moderndataengineer.uk`, `data-engineering-handbook`, etc.).
  - Collapsible `<details>` for deep-dive labs, 30 incident scenarios, and local preview/maintenance.
- **`build.py` (PDF generator)**:
  - Add a subtle `#007064` header rule, include clickable Portfolio URL alongside LinkedIn and GitHub, format experience bullets cleanly without duplicating the TCS summary, and verify `y > 20` across all 9 PDFs.
- **`tests/test_labs.py`**:
  - Add assertions verifying `README.md` includes all 9 role PDFs, 6 skill pillars, 8 case studies, synthetic-data notice, and live portfolio link.
