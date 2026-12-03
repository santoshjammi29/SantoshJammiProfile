import { dataLabs } from './data.js';
import { sparkLabs } from './spark.js';
import { opsLabs } from './ops.js';
import { aiLabs, analyticsLabs } from './ai-analytics.js';

export const labGroups = [
  ['SQL and data engineering', dataLabs],
  ['Spark performance', sparkLabs],
  ['Delivery, architecture and reliability', opsLabs],
  ['AI data engineering', aiLabs],
  ['Analytics engineering', analyticsLabs],
];

export const engineeringLabs = labGroups.flatMap(([, labs]) => labs);
