# DataOps release architecture and operations

The local promotion lab verifies a synthetic release contract. Platform integration requires target subscriptions, workspace capabilities, approvals and service permissions.

```mermaid
flowchart LR
  PR["Pull request and policy checks"] --> B["Build, test, and store versioned artifact + digest"]
  B --> D["Dev: deploy and smoke test"]
  D --> T["Test: integration, migrations, and reconciliation"]
  T --> U["UAT: scoped identity and signed approval"]
  U --> P["Production: change approval, progressive rollout, verification"]
  P --> O["Telemetry, release ledger, and incident review"]
  O --> R["Compatible prior app release or forward repair"]
```

| Target | Platform-native mechanism | Integration and environment gates |
| --- | --- | --- |
| SQL Server | SQL database project, DACPAC and SqlPackage | Store the generated report and script, block unreviewed destructive changes, rehearse on a restored copy, confirm backups and run compatibility checks before Production. |
| Azure Data Factory | ADF publish or CI utility, ARM deployment and trigger helpers | Substitute target linked services and Key Vault references. Stop only affected triggers where supported, deploy, validate integration runtime and checkpoint, then restart and reconcile. |
| Azure Logic Apps | ARM/Bicep for resource configuration. Standard workflows support packaged deployment. | Validate workflow type, managed identity and API connection references per environment. Test integration with representative synthetic events. |
| Azure Databricks | Databricks CLI and Declarative Automation Bundles | Separate bundle targets, workspace paths, catalog privileges and OAuth identities. Validate before deployment and verify a synthetic job result after it. |
| Microsoft Fabric | Fabric Git integration and deployment pipelines for supported items | Verify workspace capacity and item support. Use Fabric API orchestration only where needed, apply environment bindings and run data and semantic-model reconciliation. |
| Power BI | Deployment pipelines or supported workspace APIs | Use PBIP/TMDL where supported, apply connections and policies per stage, confirm refresh and test with representative RLS/OLS identities. |

[SQL Projects automation](https://learn.microsoft.com/en-us/sql/tools/sql-database-projects/sql-projects-automation), [ADF CI/CD](https://learn.microsoft.com/en-us/azure/data-factory/continuous-integration-delivery-automate-azure-pipelines), [Databricks CI/CD](https://docs.databricks.com/aws/en/dev-tools/ci-cd), [Fabric deployment options](https://learn.microsoft.com/en-us/fabric/cicd/manage-deployment).

Dev permits approved rapid redeploys and synthetic fixtures. Test runs integration, migration, incident and reconciliation checks. UAT requires a business reviewer and an approved artifact digest. Production uses an environment-bound service identity, formal change decision, recorded digest and health checks. Pull-request builds receive read-only credentials. Workload identity federation avoids long-lived deployment secrets. An external adapter can attach ServiceNow or SM9 change records to a deployment decision when local policy and APIs permit it. The adapter needs idempotent updates and explicit handling when the change system is unavailable.

## Production troubleshooting runbook

1. Freeze promotion, record the artifact digest, change record and failing environment. Keep the current Phase 1 and Phase 2 rollout states distinct when a progressive rollout is underway.
2. Identify the first failing boundary. For identity, confirm token audience, environment binding and role grants. For network, resolve target DNS and check reachability from the runner. For startup or jobs, compare configuration and resource IDs to the last successful deployment.
3. Compare the applied database state with the migration report. If schema is compatible, select the previous immutable application build and verify its digest. If the database change is irreversible, stop traffic shifts and review a forward repair or restore with the data owner before proceeding.
4. For ADF, verify trigger state and restart affected triggers only after checkpoint and target validation. For Fabric and Power BI, check capacity, connections, semantic-model refresh and access policies. For Databricks, check job ownership, cluster or serverless constraints, permissions and failed tasks.
5. Rerun smoke and reconciliation checks, watch the agreed SLO burn rates, document affected data windows and write an RCA with an owner and acceptance criterion for each action.

## Git examples

```text
Merge with preserved integration history          Rebase a local branch before opening review
A---B---C---M  main                              A---B---C  main
     \     /                                              \
      D---E    feature                                     D'---E'  feature

Revert on a shared branch                        Cherry-pick one fix to a supported release
A---B---C---R  main                              A---B---C  main
        ^   reverts C                                 \
                                                       L---C'  release
```

Use `git switch -c feature/name` to create a feature branch, `git merge --no-ff feature/name` for a merge commit, and `git rebase main` to replay unpublished commits. Resolve conflicts, stage the files and continue, or abort the operation. Use `git revert <commit>` on a shared branch and `git cherry-pick <commit>` for a specific release fix. `git reset --soft <commit>` moves the local ref while retaining staged changes. `git tag -a v1.2.3 -m "Release v1.2.3"` records a version.
