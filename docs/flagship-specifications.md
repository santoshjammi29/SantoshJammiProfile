# Flagship references and acceptance gates

The project directory has eight reference cases. Five have a local, tested implementation. Each hosted project should document reproduction commands, chosen architecture and alternatives, configuration, synthetic input, failure recovery, telemetry, access model, cost assumptions, maturity, license and contribution expectations. Use the case-study fields in `content/projects.json` for the visitor-facing evidence.

| Reference | Current scope | Acceptance gate for expanded implementation |
| --- | --- | --- |
| Enterprise DataOps Platform | Python promotion simulator and environment-specific runbook. | Exercise a real immutable promotion from Dev through Production-like sandbox, including a failed approval, mismatched artifact, schema incompatibility and earlier application rollback. |
| Production Lakehouse Platform | Architecture and Databricks compatibility notes. | Run versioned synthetic CDC with missed batch, replay, permissions, skew, spill and equal-output benchmarks. |
| AI Data Platform | Local chunking, hashed features, hybrid scoring and extractive citations, alongside the Azure design and retrieval evaluation baseline. | Exercise staged ingestion through citations, check permission and deletion at every persistence layer, and record retrieval, groundedness, latency and cost using frozen fixtures. |
| Resilient Data Pipelines | Transactional SQLite reference with tombstone and atomicity tests. | Add persistent replay tracking and concurrent batches. Demonstrate a clean restart, conflicting versions, reconciliation and metrics on a larger dataset. |
| Terraform Data Platform | Shared module and tenancy design. | Plan and apply isolated tenants using approved workload identities, test policies, collect spend assumptions and demonstrate teardown. |
| Fabric Analytics Platform | Tested SQL grain and signed-metric reference with a semantic serving design. | Stage a semantic model into tenant workspaces, test measures and RLS/OLS, compare Direct Lake and Import with an explicit capacity budget. |
| Data Platform Observability | Signal and ownership design. | Inject delayed and missing data, verify alert deduplication and routing, and report measured time to detect and recover. |
| LLM Evaluation Lab | Tenant-scoped lexical retrieval and binary relevance metrics. | Add public or synthetic labeled fixtures as separate versioned files, compare BM25 and vector baselines, report Recall@K, MRR and nDCG and prevent regression by tenant. |

The local references use synthetic input and need Python 3.9 or later. The license applies to the new lab files. Submit changes with a focused failure or acceptance fixture. Cloud examples require authorized environments and cost ceilings defined by the operator.
