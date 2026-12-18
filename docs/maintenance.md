# Publishing and maintenance

This is an independent candidate site. The previous portfolio, contact methods and résumé hub remain unchanged. The GitHub account overview requires its own username-matching repository. This working folder is named santoshjammi as requested.

## Build and test

Use Python 3.9+ with ReportLab installed. Run from the project root.

```sh
python3 -m pip install reportlab
python3 labs/run.py
python3 build.py
python3 -m unittest discover -s tests
npm install --no-save --ignore-scripts happy-dom@21.0.4
node tests/site.mjs
```

The DOM smoke test uses Node 24. It loads only this project's trusted HTML. Review generated files with git diff before publishing. HTML contains inline styles, SVG and JavaScript. Host the root index.html and resume directory together. Never deploy the git directory. Check mobile layouts, keyboard focus, downloads and outbound links in a real browser before release.

## Evidence policy

Edit the profile, focus, case and incident records under content, then regenerate. Keep the role order in profile and focus synchronized. Career history reflects the supplied profile, with Senior Data Engineer as the employment title. Confirm dates, role and Netherlands cutover wording before publication. All project figures refer to local synthetic examples. No cloud benchmarks, certification badges, client data or production claims should be inferred from fixture results. The browser comparison ranks matching words and sends no application data to a server.

## Remaining integration work

The earlier portfolio has its own content model. Reconcile these files with its source before replacing a deployment. Rehearse deployment to a preview URL with an approved identity, preserve the existing site as a rollback target and publish only after confirming the intended repository and visibility.
