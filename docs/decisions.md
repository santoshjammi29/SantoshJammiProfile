# Four cross-project design decisions

The eight case studies each include a decision and flow diagram. These four additional designs describe proposed production boundaries. They have not been deployed.

## 09 · Recovery after a partial publish

```mermaid
flowchart TD
    A[Immutable batch] --> B[State merge]
    B --> C[Reconcile manifest]
    C -->|Passed| D[Publish version]
    C -->|Failed| E[Hold and investigate]
    E --> B
```

Publish a version only after amount and key checks pass. A blind full reload can wipe useful late changes. Preserve input versions, retain prior outputs and rehearse restoring a single business date before promising recovery times.

## 10 · Isolated release promotion

```mermaid
flowchart TD
    A[Reviewed revision] --> B[Immutable package]
    B --> C[Test environment]
    C --> D{Approved digest?}
    D -->|Yes| E[Production identity]
    D -->|No| F[Hold package]
```

Use a separate runtime identity from the deployer. Rebuilding in each environment introduces dependency drift. An application rollback is safe only if it can read the current schema. Test database compatibility before promotion.

## 11 · Serving governed metrics

```mermaid
flowchart TD
    A[Payment facts] --> B[Verified grain]
    C[Region history] --> B
    B --> D[Semantic model]
    D --> E[Restricted report]
    D --> F[Aggregate report]
```

Centralize definitions when several reports must agree. Test interval overlap and filter propagation as separate risks. Compare totals under both authorized roles and verify aggregation cost before choosing storage mode.

## 12 · Evidence for a performance change

```mermaid
flowchart TD
    A[Fixed snapshot] --> B[Baseline plan]
    A --> C[Candidate plan]
    B --> D{Same correct output?}
    C --> D
    D -->|Yes| E[Compare p95 and cost]
    D -->|No| F[Reject change]
```

Keep input versions and compute settings constant, alternate trial order and separate warm and cold runs. A lower average can hide a longer tail. Require representative repeated measurements before reporting p95.

## Spark practice

Run [the fifteen Spark trials](../labs/spark_trials.py) in an isolated session. Compare the final plans, stage attempts, shuffle read, spill and GC. The synthetic 100,000-row sample exercises semantics. It cannot approximate a production scale benchmark. A scalar checksum is a smoke test only. Compare per-key outputs independently before adopting a rewrite.
