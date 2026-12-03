# Platform delivery and recovery

## Deployment topology

```mermaid
flowchart LR
  repo["Reviewed change"] --> build["Build and digest"]
  build --> test["Dev and test validation"]
  test --> gate["Approval and change check"]
  gate --> prod["Production smoke"]
  prod --> recovery["Rollback or roll-forward"]
```

Use the existing [DataOps handbook](https://github.com/santoshjammi29/dataops-cicd-handbook) for versioned examples under its enterprise Azure DataOps project. It contains a master pipeline, stage/job/step templates, environments, SQL, ADF, Logic Apps, Databricks and Power BI deployments, artifact integrity, and SonarQube, Checkmarx and Gitleaks steps. Check the repository's access before sharing a deep link. The [local release simulator](../labs/release_promotion.py) demonstrates artifact identity, promotion order and environment approval. It does not run a release.

## Troubleshooting

| Symptom | Confirm | Recovery decision |
| --- | --- | --- |
| DACPAC deployment or destructive diff | Capture the deploy report and compare schema to the approved target. Check the database principal and the data migration ordering. | Block changes with unreviewed data loss. Use a reviewed forward migration or tested recovery point for data-affecting changes. |
| ADF publish, trigger or linked service failure | Inspect template parameters, trigger state, integration runtime reachability and the identity used by the linked service. | Set the correct environment mapping and revalidate. Resume triggers after safe replay and idempotence checks. |
| Logic Apps action or connection failure | Confirm connection reference, environment binding, authorization and run history. | Restore the approved connection configuration. Replay only when downstream effects are safe to repeat. |
| Databricks job failure | Inspect bundle target, run identity, compute policy, job parameters and Unity Catalog grants. | Restore the verified bundle if compatible. Confirm checkpoint semantics before restarting a streaming job. |
| Fabric deployment or Power BI refresh failure | Confirm dataset or semantic-model binding, workspace access, gateway/credential availability and capacity state. | Correct environment-specific bindings, refresh test data and verify report behavior before opening production access. |
| Federated identity or secret error | Verify service connection subject, audience, tenant and resource RBAC. Review whether the workload requires any remaining secret. | Repair the scoped identity or perform an approved rotation. Avoid putting a secret in diagnostic output. |
| Invalid release ticket, gate or approval timeout | Compare environment, immutable digest, change reference, expiry and approver eligibility. | Pause promotion. Obtain a fresh scoped approval for the reviewed artifact. |
| Smoke failure or incomplete rollback | Reconcile checkpoints, schema, artifact history and downstream side effects. | Roll back only if the prior version supports current state. Use a reviewed roll-forward for incompatible state transitions. |

Treat ServiceNow and SM9 ticket checks as integrations with organization-owned APIs. A mock should validate the expected ticket fields and outcomes without requesting real credentials. Document the release manifest, approver and incident trail in the real system when access is authorized.

## Local project acceptance

| Project | Locally supported evidence | Cloud acceptance still required |
| --- | --- | --- |
| Self-service data platform | Tenant-scoped registration, versioned contract changes, quotas, repeatable resource identifiers and retry behavior | Identity boundaries, separate remote state permissions, network isolation, tagging, lifecycle and teardown |
| Data platform observability | First-attempt timeliness and volume measures, delayed or missing runs, tenant scoping and duplicate events | OpenTelemetry transport, alert routing, SLO burn and on-call drill |
| Fabric analytics | SQL fact-grain and tenant-scope tests plus interactive DAX context illustration | OneLake and warehouse access, Power BI model and RLS tenant acceptance, Direct Lake capacity measurements |
| Azure and Databricks | Reference architecture, guarded release simulator, local SQL plans and checked Spark benchmark script | Authenticated deployment and platform-native metrics in an approved workspace |
