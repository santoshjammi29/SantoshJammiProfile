import { choice, define, number, report, rounded, yesNo } from './shared.js';

const git = 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging';
const azure = 'https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals?view=azure-devops';
const stages = ['Build', 'Dev', 'Test', 'UAT', 'Production'];
const environments = { dev: 'Dev', test: 'Test', uat: 'UAT', production: 'Production' };

const gitEffects = {
  add: [['Working tree', 'Modified file remains on disk'], ['Index', 'Updated file staged'], ['HEAD', 'Still points to A']],
  commit: [['Working tree', 'Same file contents'], ['Index', 'Matches the new commit'], ['HEAD', 'Now points to B, whose parent is A']],
  restore: [['Working tree', 'Restored from index'], ['Index', 'Staged version retained'], ['HEAD', 'Still points to A']],
};

export const opsLabs = [
  define('git-command', 'Git command visualizer',
    'See what one Git command changes in the working tree, index and current commit.',
    'Each preset has its own valid starting state. Add starts with an unstaged edit. Commit starts with that edit staged. Restore starts with an additional unstaged edit.',
    { command: choice('Command', { add: 'git add pipeline.yml', commit: 'git commit', restore: 'git restore pipeline.yml' }) },
    { command: 'commit' }, ({ command }) => report('State after the command', ['Location', 'State'], gitEffects[command]), git),
  define('git-integration', 'Git merge and rebase simulator',
    'Compare how a diverged feature branch meets main.',
    'Starting history has a shared A, main at B and feature at C. A clean merge preserves parentage. Rebase copies C onto B. Choosing a conflict stops the model for manual resolution.',
    { method: choice('Integration method', { merge: 'Merge main into feature', rebase: 'Rebase feature onto main' }), conflict: yesNo('Both branches edit the same lines', 'no') },
    { method: 'rebase' }, ({ method, conflict }) => {
      const stopped = conflict === 'yes';
      const newCommit = method === 'merge' ? 'M (parents C and B)' : 'C′ (parent B)';
      return report(stopped ? 'Resolve and review the conflict before continuing.' : 'Integration completed.',
        ['Reference', 'Before', 'After'], [['main', 'B', 'B'], ['feature', 'C', stopped ? 'Integration paused' : newCommit]]);
    }, 'https://git-scm.com/book/en/v2/Git-Branching-Rebasing'),
  define('azure-pipeline', 'Azure DevOps pipeline simulator',
    'Follow a single synthetic artifact through build and environment promotion.',
    'Build produces one artifact ID. Environments are traversed in order. The first failed smoke test stops further promotion.',
    { failure: choice('First smoke-test failure', { none: 'None', Dev: 'Dev', Test: 'Test', UAT: 'UAT', Production: 'Production' }) },
    { failure: 'Test' }, ({ failure }) => {
      const stop = stages.indexOf(failure);
      return report(stop < 0 ? 'All stages passed.' : 'Promotion stopped at ' + failure + '.',
        ['Stage', 'Status', 'Artifact'], stages.map((stage, index) => [
          stage, stop < 0 || index < stop ? 'Passed' : index === stop ? 'Failed' : 'Skipped', stop >= 0 && index > stop ? '—' : 'release-014',
        ]));
    }, azure),
  define('cicd-approval', 'CI/CD approval simulator',
    'Identify which modeled checks block a release to an environment.',
    'Digest verification applies to every environment. This example requires an approval and a change ticket for UAT and Production.',
    { environment: choice('Target environment', environments, 'production'), digest: yesNo('Artifact digest matches'), approval: yesNo('Environment approval granted', 'no'), ticket: yesNo('Change ticket is valid') },
    { approval: 'yes' }, ({ environment, digest, approval, ticket }) => {
      const protectedTarget = ['uat', 'production'].includes(environment);
      const checks = [['Artifact identity', digest === 'yes'], ['Environment approval', !protectedTarget || approval === 'yes'], ['Change ticket', !protectedTarget || ticket === 'yes']];
      return report(checks.every(([, passed]) => passed) ? 'Promotion allowed.' : 'Promotion blocked.',
        ['Check', 'Outcome'], checks.map(([label, passed], index) => [label, !protectedTarget && index > 0 ? 'Not required' : passed ? 'Pass' : 'Block']));
    }, azure),
  define('deployment-recovery', 'Deployment failure and rollback simulator',
    'Select a recovery path based on release failure and schema compatibility.',
    'The previous artifact is a rollback candidate only when it is verifiable and compatible with deployed state. The model preserves evidence before recovery.',
    { smoke: yesNo('Smoke test passed', 'no'), compatible: yesNo('Previous app supports current schema'), available: yesNo('Previous artifact verified and available') },
    { compatible: 'no' }, ({ smoke, compatible, available }) => {
      const recovery = smoke === 'yes' ? 'Continue rollout' : compatible === 'yes' && available === 'yes' ? 'Roll back the application artifact' : 'Pause and prepare a reviewed roll-forward';
      return report(recovery, ['Decision', 'Value'], [['Current smoke status', smoke], ['Schema compatibility', compatible], ['Prior artifact available', available],
        ['Before action', smoke === 'yes' ? 'Record smoke outcomes' : 'Preserve logs and stop further promotion']]);
    }, azure),
  define('terraform-plan', 'Terraform plan explorer',
    'Review a synthetic create, update, replace or delete action against a change policy.',
    'A replacement contains a create and a delete. This local policy holds all delete-bearing changes for review. It never runs Terraform or changes a resource.',
    { action: choice('Plan action', { create: 'Create', update: 'Update', replace: 'Replace', delete: 'Delete' }) },
    { action: 'replace' }, ({ action }) => {
      const changes = { create: ['create'], update: ['update'], replace: ['delete', 'create'], delete: ['delete'] }[action];
      return report(changes.includes('delete') ? 'Hold for destructive-change review.' : 'Eligible for standard review.',
        ['Resource', 'Planned actions'], [['azurerm_storage_account.analytics', changes.join(' → ')]]);
    }, 'https://developer.hashicorp.com/terraform/internals/json-format'),
  define('architecture-decision', 'Architecture decision simulator',
    'Compare batch, streaming and a mixed pattern under explicit assumptions.',
    'This decision aid recommends streaming when event-time latency is under five minutes. High replay requirements add durable ingestion retention. Treat five minutes as a fixture assumption.',
    { minutes: number('Maximum data delay (minutes)', 15, 1, 1440), replay: yesNo('Reprocessing needs a durable source history') },
    { minutes: 2 }, ({ minutes, replay }) => report(minutes < 5 ? 'Consider streaming and verify the latency budget.' : 'Start with scheduled micro-batch or batch.',
      ['Requirement', 'Design implication'], [
        ['Freshness', minutes + ' minutes'],
        ['Recovery', replay === 'yes' ? 'Keep a replayable source log or immutable landing data' : 'Document the available reprocessing boundary'],
        ['Validation', 'Measure p95 event-to-serve delay during peak traffic and replay'],
      ]), 'https://learn.microsoft.com/en-us/azure/well-architected/reliability/'),
  define('error-budget', 'SLO and error-budget calculator',
    'Estimate an event-based availability error budget and current burn.',
    'Allow total × (1 − target). Floor the count of permitted failures. Burn is observed failure rate divided by the target failure rate. Zero traffic has no measurable burn.',
    { target: number('SLO target (%)', 99.9, 90, 99.99, 0.01), total: number('Requests observed', 100000, 0, 100000000), failed: number('Failed requests', 75, 0, 100000000) },
    { failed: 250 }, ({ target, total, failed }) => {
      if (failed > total) throw new Error('Failed requests cannot exceed observed requests.');
      const allowedRate = Math.round((100 - target) * 100) / 10000;
      const budget = Math.floor(total * allowedRate + 0.000000001);
      return report(total === 0 ? 'No requests in this window.' : failed > budget ? 'Error budget exceeded.' : 'Within the error budget.',
        ['Measure', 'Value'], [['Allowed failures', budget], ['Remaining failures', budget - failed], ['Burn rate (×)', total ? rounded(failed / total / allowedRate) : '—']]);
    }, 'https://sre.google/workbook/implementing-slos/'),
  define('workload-cost', 'Cloud workload cost estimator',
    'Model a monthly cost using rates supplied by the reader.',
    'Compute hours × hourly rate plus stored GB × monthly rate plus egress GB × transfer rate. Inputs are illustrative and omit taxes, support, request charges and commitments.',
    { hours: number('Compute hours', 160, 0, 100000), compute: number('Compute rate (currency per hour)', 1.5, 0, 1000, 0.01),
      stored: number('Average stored GB', 500, 0, 10000000), storage: number('Storage rate (currency per GB-month)', 0.02, 0, 1000, 0.01),
      egress: number('Monthly egress GB', 80, 0, 10000000), transfer: number('Egress rate (currency per GB)', 0.08, 0, 1000, 0.01) },
    { hours: 400, egress: 250 }, ({ hours, compute, stored, storage, egress, transfer }) => report('Illustrative monthly subtotal',
      ['Component', 'Cost in input currency'], [['Compute', rounded(hours * compute)], ['Storage', rounded(stored * storage)],
        ['Egress', rounded(egress * transfer)], ['Total', rounded(hours * compute + stored * storage + egress * transfer)]]),
    'https://azure.microsoft.com/en-us/pricing/calculator/'),
  define('capacity-planning', 'Capacity-planning calculator',
    'Estimate workers needed to sustain a peak request rate.',
    'Divide peak load by measured per-worker throughput multiplied by the target utilization. Round up and add the requested number of spare workers.',
    { peak: number('Peak requests per second', 2400, 1, 10000000), throughput: number('Requests per worker per second at 100%', 500, 1, 100000),
      utilization: number('Target utilization (%)', 70, 1, 100), spare: number('Spare workers', 1, 0, 1000) },
    { peak: 5000 }, ({ peak, throughput, utilization, spare }) => {
      const effective = throughput * utilization / 100;
      const active = Math.ceil(peak / effective);
      return report('Capacity estimate before load testing', ['Measure', 'Value'], [['Effective rate per worker', rounded(effective)],
        ['Active workers', active], ['Workers including spares', active + spare]]);
    }, 'https://sre.google/sre-book/handling-overload/'),
];
