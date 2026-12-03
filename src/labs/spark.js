import { choice, define, number, report, rounded } from './shared.js';

const spark = 'https://spark.apache.org/docs/latest/sql-performance-tuning.html';
const mib = (label, value) => number(label + ' (MiB)', value, 1, 1000000);

export const sparkLabs = [
  define('spark-execution', 'Spark execution visualizer',
    'Compare the stages of a synthetic scan, join and aggregate.',
    'Wide operations split this illustrative DAG at exchanges. Real stages depend on the physical plan and adaptive execution.',
    { strategy: choice('Join strategy', { broadcast: 'Broadcast hash', sort: 'Shuffle sort-merge' }), partitions: number('Shuffle partitions', 8, 1, 1000) },
    { strategy: 'sort' }, ({ strategy, partitions }) => report('Illustrated exchange boundaries', ['Step', 'Operation', 'Work units'], [
      ['1', 'Scan input partitions', 4],
      ['2', strategy === 'broadcast' ? 'Broadcast dimension to workers' : 'Exchange both join inputs by key', strategy === 'broadcast' ? 1 : partitions * 2],
      ['3', strategy === 'broadcast' ? 'Probe local hash table' : 'Sort and merge matching partitions', strategy === 'broadcast' ? 4 : partitions],
      ['4', 'Exchange partial aggregates by grouping key', partitions],
    ]), spark),
  define('spark-partitions', 'Spark partition calculator',
    'Estimate the partition count for a given data size and target size.',
    'Round data size divided by target size up. The average assumes even distribution. File splitting, compression and key skew can change task sizes.',
    { size: mib('Input size', 1024), target: mib('Target partition size', 128), slots: number('Concurrent task slots', 8, 1, 10000) },
    { size: 10240, slots: 16 }, ({ size, target, slots }) => {
      const partitions = Math.ceil(size / target);
      return report('Initial sizing estimate', ['Measure', 'Estimate'], [
        ['Partitions', partitions], ['Average size (MiB)', rounded(size / partitions)], ['Task waves', Math.ceil(partitions / slots)],
      ]);
    }, spark),
  define('spark-memory', 'Spark executor memory estimator',
    'Compare a simplified per-task memory budget with expected working size.',
    'Subtract modeled reserved memory, apply a unified fraction and divide by concurrent tasks. Storage can share this pool. Off-heap and container overhead are outside the model.',
    { heap: mib('Executor heap', 4096), reserve: number('Reserved memory (MiB)', 300, 0, 500000), fraction: number('Unified memory fraction', 0.6, 0.1, 1, 0.1), tasks: number('Concurrent tasks', 4, 1, 128), working: mib('Working set per task', 700) },
    { working: 300 }, ({ heap, reserve, fraction, tasks, working }) => {
      if (reserve >= heap) throw new Error('Reserved memory must be smaller than executor heap.');
      const available = (heap - reserve) * fraction / tasks;
      return report(working > available ? 'The modeled working set exceeds the per-task share.' : 'The modeled working set fits the per-task share.',
        ['Measure', 'MiB'], [['Budget per task', rounded(available)], ['Working set per task', working], ['Headroom', rounded(available - working)]]);
    }, 'https://spark.apache.org/docs/latest/tuning.html#memory-management-overview'),
  define('shuffle-skew', 'Shuffle and skew simulator',
    'See how salting a hot key changes the modeled busiest bucket.',
    'Distribute cold rows evenly and the hot key over distinct buckets. Real hash collisions, joins and replication can change the result.',
    { rows: number('Input rows', 100000, 1, 100000000), hot: number('Hot key share (%)', 60, 0, 100), buckets: number('Buckets', 32, 1, 1000), salts: number('Salt values', 1, 1, 1000) },
    { salts: 8 }, ({ rows, hot, buckets, salts }) => {
      const hotRows = Math.floor(rows * hot / 100);
      const coldPerBucket = Math.ceil((rows - hotRows) / buckets);
      const busiest = Math.min(rows, coldPerBucket + Math.ceil(hotRows / Math.min(salts, buckets)));
      return report('Estimated load distribution', ['Measure', 'Rows'], [
        ['Hot key', hotRows], ['Busiest bucket', busiest], ['Even-distribution baseline', Math.ceil(rows / buckets)],
      ]);
    }, spark),
];
