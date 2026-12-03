# Portfolio engineering

- Run commands from this repository. Use Node.js 24 and Python with `requirements.txt` installed.
- Update canonical facts in `content/`. Keep one shared chronology and use target names for role pages. Limit résumé material to the reviewed public projection in `content/resume.json` and label reported credentials as self-reported. Verify a credential with an issuer link before setting public verification.
- Keep private GitHub repository metadata, applicant notes, contact details and employer material outside public content. Never copy the checkout to a public host.
- Keep generated routes independent of JavaScript and use relative links for repository subpaths. Canonicals use `SITE_URL` when provided.
- Keep matcher analysis in the browser. Never send, log or persist job description text.
- Use `npm run lint`, `npm test`, `npm run check` and `npm run test:browser`. Test public links, résumé output and narrow layouts after content changes.
- Put simulations and reference designs in the appropriate evidence class. A passing synthetic lab supports claims about that lab's behavior.
- Deploy only `dist/` with explicit authorization. Review the privacy assessment and deployment checklist before preparing a release.
