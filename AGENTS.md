# Portfolio engineering

- Run commands from this repository root. Use Python 3.9+ with ReportLab installed and Node.js 24 for DOM smoke tests.
- Edit canonical data under `content/` (`profile.json`, `focus.json`, `cases.json`, `incidents.txt`), keeping role order synchronized between `profile.json` and `focus.json`.
- Regenerate all derived artifacts (`index.html`, `README.md`, `docs/01.md`–`docs/08.md`, `resume/*.pdf`) via `python3 labs/run.py && python3 build.py`.
- Keep all matcher analysis local in the browser; never send, log, or persist job description text.
- Label all lab outputs and case studies honestly as synthetic fixtures; never imply cloud benchmarks or client deployments.
- Verify changes with `python3 -m unittest discover -s tests -v` and `node tests/site.mjs` (with `happy-dom@21.0.4`).
- Deploy only `index.html` and `resume/*.pdf` (staged in `_site/` by `.github/workflows/deploy.yml`). Never deploy `.git/`.
- Before editing `content/`, re-read live `content/profile.json` and check `tests/site.mjs` invariants: `8` cases, `30` incidents (keep **exact 1** match for `spill`), `6` skill pillars, and `9` synchronized roles.
- Sync ecosystem counts (`moderndataengineer` / `data-engineering-handbook`) only from live files; never reuse stale numbers or fabricate metrics/certifications.
- After any `build.py` or `profile.json` change affecting PDF density, visually inspect Page 1 and Page 2 of `resume/general.pdf` (e.g., `page_image`) — `assert doc.page == 2` catches page overflow, not inner `Table(rowHeights=...)` text clipping.
- Keep `Certs` and AI/FDE proficiency labels strictly accurate (do not stuff non-Microsoft tool tags into cert records; label RAG prototypes as local synthetic labs).
