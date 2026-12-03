# Santosh Jammi | Senior Data Engineer

I build regulated banking data platforms with Azure Databricks and Microsoft Fabric.

[View my résumé](https://santoshjammi29.github.io/SantoshJammiProfile/) · [Connect on LinkedIn](https://www.linkedin.com/in/santoshjammi29/)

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

## Update the résumé

- Edit `content/resume.json` for the professional summary, work highlights, earlier roles, skills and certifications.
- Edit `content/history.json` for employment dates, education and certification names.
- The build creates one résumé in HTML, PDF, Word and plain text. Former portfolio pages lead to the résumé.
