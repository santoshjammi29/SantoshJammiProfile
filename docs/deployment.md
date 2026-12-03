# Deployment and maintenance

## Prepare and preview

1. Run the development and verification commands in the [README](../README.md).
2. Review the [security and privacy assessment](security-and-privacy.md). Confirm the intended host, public access and contact links in a signed-out browser. The existing portfolio repository and its companion repositories were private at the preflight check.
3. Set `SITE_URL` to the final HTTPS URL and run `npm run check` to build and verify the artifact. Inspect the generated résumés in `dist/resume/` and run `npm run test:browser`. Use the CI preview archive if reviewing a pull request remotely.

## GitHub Pages

1. Confirm the account plan and visibility support the desired public Pages access. A private source repository and a publicly readable site are separate configuration choices. [About GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages), [Changing site visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site).
2. After the branch has been reviewed and merged through the normal workflow, an authorized owner can select GitHub Actions as the Pages build source. If available, require approval in the `github-pages` environment.
3. Manually run **Deploy portfolio to GitHub Pages** from the default branch with the intended site URL. The workflow rebuilds the public artifact, uploads it, deploys it, and checks the home page, a nested role and a PDF download.
4. In a signed-out browser verify the final canonical URL, project links, role paths, readable résumé downloads, and archive access. Confirm the legacy `public-resume/` and root résumé links resolve to the current public editions.

## Cloudflare or an ordinary static host

Use the same artifact with a canonical matching that host. An authorized Cloudflare Pages project may use Direct Upload from `dist/` or the build command below in a compatible Git-based project. Configure the host to resolve directory paths to their `index.html` files.

```sh
npm ci
python3 -m pip install -r requirements.txt
SITE_URL=https://portfolio.example.org/ npm run check
```

The Modern Data Engineer portal is a separate origin and checkout. Its Worker or R2 settings need separate verification and were outside this deployment. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).

## Rollback

Retain each approved site artifact with its source commit and canonical URL. On GitHub Pages, revert the relevant default-branch change through review, then dispatch the workflow again. For Cloudflare, use the host’s authorized deployment rollback or re-upload the reviewed prior artifact. Rerun the production smoke steps and verify a role URL and résumé download while signed out. When a release raises a privacy issue, coordinate cache purges and the separate Git history review.

## Routine maintenance

Review evidence links and access each time an external repository becomes public or private. Confirm issuer links, date ranges and consistently scoped public résumé claims on each update. Retest job matching on representative descriptions without logging the pasted text. Refresh platform compatibility docs against vendor sources and capture actual sandbox runs before changing an implementation status.
