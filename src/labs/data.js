import { choice, define, number, report, yesNo } from './shared.js';

const sql = 'https://www.sqlite.org/eqp.html';
const sqlChoices = { region: 'Aggregate orders by region', latest: 'Latest order per customer', missing: 'Find customers without orders' };
const routes = [
  ['orders', 'bronze.orders', 'silver.orders', 'gold.daily_sales', 'Daily sales dashboard'],
  ['returns', 'bronze.returns', 'silver.returns', 'gold.daily_sales', 'Daily sales dashboard'],
  ['customers', 'bronze.customers', 'silver.customers', 'gold.customer_rollup', 'Customer dashboard'],
];

export const dataLabs = [
  define('sql-playground', 'SQL playground',
    'Explore reviewed queries against a small synthetic orders database.',
    'SQLite executes the presets during the build. The browser displays the exact statement and result. The presets cover aggregation, a window function and an anti-join.',
    { query: choice('SQL preset', sqlChoices) }, { query: 'missing' },
    ({ query }, fixtures) => report(fixtures.queries[query].statement, fixtures.queries[query].columns, fixtures.queries[query].rows), sql),
  define('sql-plan', 'SQL execution-plan explorer',
    'Compare the plan for a customer lookup before and after an index.',
    'Plans are captured with SQLite EXPLAIN QUERY PLAN on the same fixture. The covering index contains all columns fetched by this statement. The plan is specific to this engine and fixture.',
    { index: choice('Index', { no: 'No added index', yes: 'Index on customer_id and amount' }) }, { index: 'yes' },
    ({ index }, fixtures) => report(fixtures.planQuery, ['Plan id', 'Parent id', 'Detail'], fixtures.plans[index]), sql),
  define('scd-type-2', 'SCD Type 2 visualizer',
    'Compare history when an attribute update changes state or repeats it.',
    'Validity periods are half-open [start, end). This fixture accepts only a newer event and retains the open row when its value repeats.',
    { city: choice('Incoming city', { Utrecht: 'Utrecht', Amsterdam: 'Amsterdam' }, 'Amsterdam'), day: number('Effective day in January', 12, 2, 31) },
    { city: 'Utrecht' }, ({ city, day }) => {
      const changed = city !== 'Utrecht';
      const boundary = '2026-01-' + String(day).padStart(2, '0');
      const rows = [[1001, 'Utrecht', '2026-01-01', changed ? boundary : 'Open']];
      if (changed) rows.push([1002, city, boundary, 'Open']);
      return report(changed ? 'Close the old interval and create a new surrogate key.' : 'Repeated attributes leave the current row unchanged.',
        ['Surrogate key', 'City', 'Valid from', 'Valid until'], rows);
    }, 'https://docs.getdbt.com/docs/build/snapshots'),
  define('medallion', 'Medallion architecture explorer',
    'Follow a synthetic order batch through raw storage, validation and aggregation.',
    'Bronze retains source rows. Silver quarantines invalid rows and deduplicates accepted records. Gold reports the accepted distinct order count.',
    { rows: number('Received rows', 1000, 1, 100000), invalid: number('Invalid rows', 15, 0, 100000), duplicates: number('Extra duplicate rows among valid rows', 45, 0, 100000) },
    { invalid: 100, duplicates: 0 }, ({ rows, invalid, duplicates }) => {
      if (invalid + duplicates > rows) throw new Error('Invalid and duplicate rows cannot exceed received rows.');
      return report('Raw rows reconcile to accepted, duplicate and quarantined rows.', ['Layer', 'Metric', 'Count'], [
        ['Bronze', 'Raw rows', rows], ['Silver', 'Quarantine', invalid], ['Silver', 'Removed duplicate rows', duplicates],
        ['Silver', 'Distinct valid orders', rows - invalid - duplicates], ['Gold', 'Order count', rows - invalid - duplicates],
      ]);
    }, 'https://learn.microsoft.com/en-us/azure/databricks/lakehouse/medallion'),
  define('delta-transaction', 'Delta Lake transaction visualizer',
    'Compare two synthetic writers that begin from the same snapshot.',
    'The simulation shows optimistic concurrency for file-level rewrites under a modeled isolation policy. Actual conflict behavior depends on the operation, isolation level, table features and runtime.',
    { overlap: yesNo('Both transactions rewrite the same file') }, { overlap: 'no' },
    ({ overlap }) => report(overlap === 'yes' ? 'Writer B must retry against the current snapshot.' : 'Both disjoint file rewrites can commit in sequence.',
      ['Actor', 'Snapshot', 'Action', 'Result'], [
        ['Writer A', 10, 'Replace file A', 'Commit version 11'],
        ['Writer B', 10, overlap === 'yes' ? 'Replace file A' : 'Replace file B', overlap === 'yes' ? 'Conflict at validation' : 'Commit version 12'],
      ]), 'https://docs.delta.io/concurrency-control/'),
  define('data-quality', 'Data quality simulator',
    'Test completeness and uniqueness against an explicit publish threshold.',
    'Missing and duplicate rows are disjoint in this fixture. Publish only when the bad-row share stays at or below the threshold.',
    { rows: number('Rows checked', 1000, 1, 1000000), missing: number('Missing required key', 5, 0, 1000000), duplicate: number('Duplicate rows', 5, 0, 1000000), tolerance: number('Maximum bad rows (%)', 1, 0, 100, 0.1) },
    { duplicate: 26 }, ({ rows, missing, duplicate, tolerance }) => {
      if (missing + duplicate > rows) throw new Error('Failed rows cannot exceed the input count.');
      const rate = 100 * (missing + duplicate) / rows;
      return report(rate <= tolerance ? 'Publish gate passed.' : 'Publish gate failed. Quarantine and investigate.',
        ['Check', 'Result'], [['Failed rows', missing + duplicate], ['Bad rows (%)', Number(rate.toFixed(4))], ['Threshold (%)', tolerance]]);
    }, 'https://greatexpectations.io/expectations/'),
  define('lineage', 'Data lineage explorer',
    'Trace where an upstream schema change can surface downstream.',
    'The synthetic pipeline records dataset-level relationships. It cannot identify column-level effects or untracked consumers.',
    { source: choice('Changed source', { orders: 'Orders', returns: 'Returns', customers: 'Customers' }) }, { source: 'customers' },
    ({ source }) => report('Downstream dependency path', ['Stage', 'Affected asset'], routes.find((row) => row[0] === source)
      .map((asset, index) => [['Source', 'Ingest', 'Clean', 'Aggregate', 'Consume'][index], asset])), 'https://openlineage.io/docs/'),
];
