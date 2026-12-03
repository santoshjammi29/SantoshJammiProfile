# Repository audit

Inspected 2 December 2026 before structural changes. The pre-rebuild checkout had three reachable commits and 64 tracked files. The raw checkout and legacy downloadable files belong to the private archive.

| Surface | Finding | Implementation decision |
| --- | --- | --- |
| README and topics directory | The introduction privileges Principal Data Architect and embeds a fixed ecosystem count. The topic catalogue already supports substantial learning navigation. | Use an umbrella identity and link the existing topic catalogue from technical writing. |
| HTML, CSS, browser script | One long tabbed page mixes public résumé content, interview practice, Naukri copy, company targeting and compensation. Hardcoded metadata and a moving skills ticker reuse the same technology lists. Some copy controls use click handlers on non-button elements. | Give routes stable static pages, keep useful learning and recruiter utilities, use native controls, and exclude private career planning from the published tree. |
| Résumé generation | The JavaScript builder finds line boundaries in the HTML and copies root assets. Python carries its own professional claims. The root and nested DOCX files are byte-identical, as are the two PDFs. Both formats contain an email and phone number. | Render an approved data projection into four formats, replace legacy downloads with sanitized aliases, and publish only the generated directory. |
| Claims | Existing material repeats job dates and degree information, but repetitions from one owner are a single source. Historical job labels, performance figures, staffing claims, scope and six credential names lack employer or issuer evidence in the checkout. | Preserve minimum chronology on the site with a visible owner-reported qualification. Include employment, education, credentials, results and titles in public résumés only after verification. |
| Assets | Business logos and cloned app images support the ticker and résumé chrome. The profile mark can remain useful as restrained identity imagery. | Copy only reviewed assets into the site allowlist. |
| Existing CI | Uses read-only permissions and commit-pinned checkout and Node setup. Verifies syntax and a duplicated public résumé directory. | Test generated output, routes, claims, links, client behavior and reproducibility. Keep deployment a manual action. |
| Deployment | README describes Cloudflare for the learning portal. This profile checkout has no Cloudflare manifest, Pages workflow, or configured custom domain file. | Produce relative links for subpath hosting. Verify the live host configuration separately before switching deployment sources. |

## Exposure in history

All three locally reachable commits include legacy résumé paths. The old application and markup also contain career-planning material. Replacing files in the working tree or deploying a clean directory leaves immutable Git history intact. Restrict any historical cleanup to a separately authorized operation after checking remote branches, forks, releases and caches. Individual contact values are withheld from this report.
