import { choice, define, number, report, rounded, yesNo } from './shared.js';

const evaluation = 'https://ir-measur.es/en/latest/measures.html';
const search = 'https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview';
const rankingOptions = { lexical: 'Lexical baseline', hybrid: 'Hybrid candidate', duplicate: 'Duplicate retrieval result' };
const rankings = { lexical: ['B', 'A', 'C', 'D'], hybrid: ['A', 'D', 'C', 'B'], duplicate: ['A', 'A', 'B', 'D'] };

export function rankingMetrics(ranked, relevant, k) {
  const target = new Set(relevant);
  const seen = new Set();
  const hits = [];
  for (const [index, key] of ranked.slice(0, k).entries()) {
    if (target.has(key) && !seen.has(key)) hits.push(index + 1);
    seen.add(key);
  }
  const discount = (rank) => 1 / Math.log2(rank + 1);
  const ideal = Array.from({ length: Math.min(k, target.size) }, (_, index) => discount(index + 1)).reduce((sum, value) => sum + value, 0);
  return {
    precision: hits.length / k, recall: target.size ? hits.length / target.size : 0,
    reciprocalRank: hits.length ? 1 / hits[0] : 0,
    ndcg: ideal ? hits.reduce((sum, rank) => sum + discount(rank), 0) / ideal : 0,
  };
}

export const aiLabs = [
  define('rag-pipeline', 'RAG pipeline explorer',
    'Walk a synthetic document from ingestion to a citation or abstention.',
    'The fixture checks tenant access and revision state before presenting the exact supported passage. It does not generate a response with an LLM.',
    { sameTenant: yesNo('Reader belongs to the document tenant'), deleted: yesNo('Current revision is a tombstone', 'no'),
      evidence: yesNo('Retrieved passage addresses the question') },
    { sameTenant: 'no' }, ({ sameTenant, deleted, evidence }) => {
      const visible = sameTenant === 'yes' && deleted === 'no';
      const supported = visible && evidence === 'yes';
      return report(supported ? 'Return the supported passage and citation.' : 'Abstain. No authorized supporting passage.',
        ['Stage', 'Outcome'], [['Authorization', sameTenant === 'yes' ? 'Pass' : 'Filtered'],
          ['Revision lookup', sameTenant === 'no' ? 'Skipped' : deleted === 'yes' ? 'Deleted' : 'Active'],
          ['Grounding check', !visible ? 'Skipped' : supported ? 'Supported' : 'Insufficient passage'],
          ['Citation', supported ? 'Synthetic retention guide, revision 3, paragraph 2' : 'None']]);
    }, search),
  define('chunking', 'Chunking comparison tool',
    'Compare fixed token windows with and without overlap.',
    'A window covers up to the chosen size. Subsequent windows advance by size minus overlap until they cover the final token. Token positions are zero-based and the end is exclusive.',
    { tokens: number('Document tokens', 1000, 1, 10000), size: number('Window tokens', 250, 1, 10000),
      overlap: number('Shared tokens between full windows', 50, 0, 9999) },
    { overlap: 0 }, ({ tokens, size, overlap }) => {
      if (overlap >= size) throw new Error('Overlap must be smaller than window size.');
      const stride = size - overlap;
      const count = 1 + Math.ceil(Math.max(0, tokens - size) / stride);
      const offsets = Array.from({ length: Math.min(count, 10) }, (_, index) => [index + 1, index * stride, Math.min(tokens, index * stride + size)]);
      if (count > offsets.length) offsets.push([count, (count - 1) * stride, tokens]);
      return report(count + ' windows. Showing up to the first ten and the final window.', ['Window', 'Start', 'End'], offsets);
    }, 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents'),
  define('vector-retrieval', 'Vector retrieval visualizer',
    'Rank three synthetic two-dimensional document vectors by cosine similarity.',
    'Compute the dot product divided by the two Euclidean norms. Break ties by document ID. These vectors are hand-authored and are not model embeddings.',
    { x: number('Query x', 1, -10, 10, 0.1), y: number('Query y', 0.3, -10, 10, 0.1), k: number('Results to show', 3, 1, 3) },
    { x: 0, y: 1 }, ({ x, y, k }) => {
      const magnitude = Math.hypot(x, y);
      if (!magnitude) throw new Error('A zero vector has no defined cosine similarity.');
      const rows = [['A', 1, 0], ['B', 0, 1], ['C', 1, 1]].map(([id, dx, dy]) =>
        [id, '(' + dx + ', ' + dy + ')', (x * dx + y * dy) / (magnitude * Math.hypot(dx, dy))]);
      rows.sort((a, b) => b[2] - a[2] || a[0].localeCompare(b[0]));
      return report('Cosine ranking', ['Document', 'Vector', 'Similarity'], rows.slice(0, k).map(([id, vector, score]) => [id, vector, rounded(score, 4)]));
    }, 'https://learn.microsoft.com/en-us/azure/search/vector-search-ranking'),
  define('retrieval-evaluation', 'Retrieval evaluation calculator',
    'Compare ranked lists against binary relevance judgments for one example query.',
    'A and D are relevant. Precision divides by K, recall by the relevant set, reciprocal rank by the first relevant rank, and nDCG by the ideal discounted gain. Duplicate IDs receive credit at most once.',
    { ranking: choice('Ranked result preset', rankingOptions), k: number('Rank cutoff K', 3, 1, 4) },
    { ranking: 'hybrid', k: 2 }, ({ ranking, k }) => {
      const ranked = rankings[ranking];
      const metrics = rankingMetrics(ranked, ['A', 'D'], k);
      return report('Ranked results at cutoff: ' + ranked.slice(0, k).join(', '), ['Metric', 'Value'],
        [['Precision@K', metrics.precision], ['Recall@K', metrics.recall], ['Reciprocal rank', metrics.reciprocalRank], ['nDCG@K', metrics.ndcg]]
          .map(([label, score]) => [label, rounded(score, 4)]));
    }, evaluation),
];

const sales = [
  ['North', 'Retail', 50], ['North', 'Wholesale', 90], ['South', 'Retail', 40], ['South', 'Wholesale', 120],
];
const dax = 'https://learn.microsoft.com/en-us/dax/calculate-function-dax';

export const analyticsLabs = [
  define('dax-context', 'DAX filter-context explorer',
    'Compare a base revenue measure with a CALCULATE region filter and KEEPFILTERS.',
    'The fixture has four fact rows. A CALCULATE predicate on the same column replaces the existing region filter. KEEPFILTERS intersects it. Segment remains applied.',
    { region: choice('Report region', { All: 'All regions', North: 'North', South: 'South' }, 'South'),
      segment: choice('Report segment', { All: 'All segments', Retail: 'Retail', Wholesale: 'Wholesale' }),
      mode: choice('Measure', { base: 'SUM Revenue', replace: 'CALCULATE Revenue, Region = North', keep: 'CALCULATE Revenue, KEEPFILTERS(Region = North)' }) },
    { mode: 'keep' }, ({ region, segment, mode }) => {
      const rows = sales.filter(([r, s]) => (segment === 'All' || s === segment)
        && (mode === 'replace' || region === 'All' || region === r) && (mode === 'base' || r === 'North'));
      return report(rows.length ? 'Revenue = ' + rows.reduce((sum, row) => sum + row[2], 0) : 'No rows match. SUM returns BLANK.',
        ['Included region', 'Segment', 'Revenue'], rows);
    }, dax),
  define('star-schema', 'Star-schema explorer',
    'See how a one-to-many return join changes a sale-grain aggregate.',
    'Sale 101 has revenue 100 and two return rows. Sale 102 has revenue 60 and no returns. Use a left join to preserve sale 102. Pre-aggregate returns when the output should stay at sale grain.',
    { method: choice('Join strategy', { raw: 'Left join raw return rows', grouped: 'Group returns per sale first' }) },
    { method: 'grouped' }, ({ method }) => {
      const rows = method === 'raw' ? [[101, 100, 10], [101, 100, 15], [102, 60, 0]] : [[101, 100, 25], [102, 60, 0]];
      const total = rows.reduce((sum, row) => sum + row[1], 0);
      return report('Summed revenue = ' + total + '. Expected sale-grain total = 160.', ['Sale ID', 'Sale revenue', 'Returns'], rows);
    }, 'https://learn.microsoft.com/en-us/power-bi/guidance/star-schema'),
];
