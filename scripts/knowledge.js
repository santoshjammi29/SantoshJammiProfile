import { header, html, items, link, section } from './templates.js';

const reviewed = '2026-12-03';
const articles = [
  {
    id: 'idempotent-cdc', title: 'A CDC replay that cannot resurrect deleted rows',
    description: 'Reproduce the difference between deleting a record and retaining its source high-water mark.',
    category: 'Data engineering', compatibility: 'Version-aware CDC and SQLite upsert patterns.',
    sections: [
      ['Problem', 'A delivery system may send an update again, send it late, or retry a batch after partial failure. The consumer needs an answer to whether a given key and source version have already been applied.'],
      ['Decision', 'Make source version part of the state written for each key. Keep the version after a delete. A subsequent write can replace the tombstone only if its version is greater. Consumers view live rows by filtering out tombstones.'],
      ['Failure to test', 'Apply A at version 1, delete A at version 3, then replay an update for A at version 2. The live snapshot must omit A. Add a same-version conflict after an unrelated insert in the same batch. Verify the insert rolls back.'],
      ['Trade-off', 'Retained tombstones have storage cost. A purge policy needs to account for the maximum delivery delay and supported replay window. If delivery order is not available per key, establish a deterministic ordering contract with the source first.'],
    ],
    reference: 'https://www.sqlite.org/lang_UPSERT.html',
  },
  {
    id: 'dataops-artifact-identity', title: 'Promote the artifact you actually tested',
    description: 'Use immutable artifact identity and scoped checks when promoting data-platform releases.',
    category: 'DataOps', compatibility: 'Azure Pipelines approvals and immutable release promotion patterns.',
    sections: [
      ['Problem', 'Rebuilding a deployment artifact for UAT or production can bring in new inputs. An approval on a previous build then no longer identifies the bytes being released.'],
      ['Decision', 'Build once and record the digest. Pass an immutable version across Dev, Test, UAT and production. Set approval on the protected environment and capture the deployment payload digest, commit and change reference in the release record.'],
      ['Failure to test', 'Pass a different artifact to a later environment and verify promotion stops. Test a matching artifact with an approval missing for that environment. Approval in UAT should not count as production approval.'],
      ['Recovery', 'A previously verified DACPAC or application artifact may be incompatible with the current database. Inspect schema drift and backward compatibility before choosing an application rollback. Select a reviewed roll-forward if state transitions cannot be safely reversed.'],
    ],
    reference: 'https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals?view=azure-devops',
  },
  {
    id: 'spark-join-evidence', title: 'Measure Spark join work before tuning partitions',
    description: 'Use physical plans and result checks to compare broadcast and sort-merge joins.',
    category: 'Spark and Databricks', compatibility: 'Apache Spark 3.5+ physical execution plan analysis.',
    sections: [
      ['Problem', 'A join can be slow due to data movement, uneven keys or inefficient local join work. Total duration alone cannot distinguish these causes.'],
      ['Experiment', 'Use the same generated inputs, verify the plan names, and compare output counts and checksums. Record shuffle read and write, spilled bytes and median duration across warm trials.'],
      ['Failure to test', 'Add a hot join key and compare the busiest partition with a typical task. Raising partition count can make smaller tasks without splitting a single hot key. If a small side grows, check that the broadcast still fits alongside concurrent task memory.'],
      ['Interpretation', 'Local execution checks inform partition and join choices, while cloud cluster behavior should be verified with monitored executors on representative data.'],
    ],
    reference: 'https://spark.apache.org/docs/latest/sql-performance-tuning.html',
  },
  {
    id: 'retrieval-evaluation-controls', title: 'Evaluate retrieval after access filtering and deletion',
    description: 'Use a small labeled corpus to test relevance, tenant boundaries and index freshness.',
    category: 'AI data engineering', compatibility: 'Tenant-scoped retrieval and relevance evaluation patterns.',
    sections: [
      ['Problem', 'A high ranking score can mask missing evidence or retrieval from the wrong tenant. For regulated data, an irrelevant result and an unauthorized result require different responses.'],
      ['Decision', 'Filter by tenant and select the latest document revision. A delete removes that document from the candidate list. Keep relevance labels outside the data indexed by the retriever. Calculate Recall@K, reciprocal rank and nDCG after filtering.'],
      ['Failure to test', 'Index a matching document for a second tenant and a matching deleted document for the first tenant. Neither should be returned. Verify a duplicate ID does not earn credit twice.'],
      ['Trade-off', 'A small labeled corpus is repeatable and easy to debug, while production authorization behavior and latency should be validated on approved representative data before release.'],
    ],
    reference: 'https://ir-measur.es/en/latest/measures.html',
  },
];

export function knowledgePages() {
  return articles.map((article) => {
    const body = header(article.title, article.description)
      + '<p class="article-date">' + html(article.category) + ' · Reviewed <time datetime="' + reviewed + '">' + reviewed + '</time></p>'
      + '<p>' + html(article.compatibility) + '</p>'
      + article.sections.map(([title, paragraph]) => section(title, '<p>' + html(paragraph) + '</p>')).join('')
      + section('Technical reference', '<p>' + link(article.reference, 'Read the official reference') + '</p>');
    return { path: 'blog/' + article.id + '/', title: article.title, description: article.description,
      body, article: { reviewed, category: article.category } };
  });
}

export function privacyPage() {
  return header('Privacy', 'How this site uses browser data when you browse or compare a job description.')
    + section('Job matching', '<p>Job descriptions are processed in your browser. The matcher loads the public skills catalogue. It does not send or save the description you paste. Reload or close the page to clear entered text from the app.</p>')
    + section('Browser preferences', '<p>The site stores the light or dark theme preference in local storage. You can clear the preference by removing site data in your browser.</p>')
    + section('Hosting and external links', '<p>The portfolio code has no visitor analytics or tracking cookies. The hosting provider may process requests to serve the site. Links to GitHub, LinkedIn and technical references are subject to those services’ policies.</p>');
}

export function changelogPage() {
  return header('Changelog', 'Major changes to the portfolio and its technical content.')
    + section('December 2026', items([
      'Added a recruiter-facing experience page and direct PDF and Word downloads for all nine résumés.',
      'Enhanced all nine résumé editions with deeper career metrics, competencies, and multi-role chronology.',
      'Streamlined portfolio navigation around career tracks, experience, résumés, skills, and technical writing.',
    ]));
}
