# Santosh Jammi — Senior Data Engineer & AI-Native Lakehouse Architect

[![Interactive Portfolio](https://img.shields.io/badge/Portfolio-Live_Site-0f766e?style=for-the-badge)](https://santoshjammi29.github.io/SantoshJammiProfile/)
[![Executive Résumé PDF](https://img.shields.io/badge/Resume-General_PDF-1d4ed8?style=for-the-badge)](resume/general.pdf)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0a66c2?style=for-the-badge)](https://www.linkedin.com/in/santoshjammi29/)
[![Modern Data Engineer](https://img.shields.io/badge/Handbook-moderndataengineer.uk-334155?style=for-the-badge)](https://moderndataengineer.uk/)

I build AI-resilient enterprise data platforms from raw change events to audited production cutovers—combining open Lakehouse formats (Delta 3.x, UniForm, Iceberg), distributed Spark/Photon tuning, enterprise governance (Unity Catalog, Purview, GDPR/EU AI Act patterns), Airflow & dbt orchestration, BCDR/Private Link resilience, and synthetic-tested GenAI/RAG & semantic data layers.

> **Direct Links:** [Interactive Portfolio & Local JD Matcher](https://santoshjammi29.github.io/SantoshJammiProfile/) · [General 2-Page PDF](resume/general.pdf) · [LinkedIn](https://www.linkedin.com/in/santoshjammi29/) · [Engineering Handbook](https://moderndataengineer.uk/) · [Career Hub](https://santosh-jammi-portfolio.pages.dev/)

---

## Impact Snapshot

| **8+ Yrs** | **5TB+** | **40%** | **100%** | **0** | **6** |
| :---: | :---: | :---: | :---: | :---: | :---: |
| Regulated BFSI | Lakehouse Scale | Latency Reduction | CDC Consistency | Cutover Slippage | Microsoft Certs |

---

## Role-Tailored Résumés (9 Executive 2-Page A4 PDFs)

Every résumé below is deterministically generated from [`content/profile.json`](content/profile.json) as an ATS-parsable 2-page PDF with embedded clickable links, role-specific metadata, and a paired architectural case study.

| Target Role | Core Positioning | PDF | Paired Case Study |
| :--- | :--- | :---: | :--- |
| **Engineering overview** | End-to-end AI-resilient banking data platforms: open Lakehouse formats, Spark/Photon tuning, Unity Catalog governance, Airflow/dbt orchestration, BCDR, and FinOps. | [2-Page PDF](resume/general.pdf) | [Replaying a payment feed](docs/01.md) |
| **Senior Data Engineer** | Replay-safe incremental pipelines (PySpark, dbt microbatch, Airflow/ADF backfills) engineered for ordered CDC, deletes, late arrivals, and zero-defect cutovers. | [2-Page PDF](resume/senior-data-engineer.pdf) | [Replaying a payment feed](docs/01.md) |
| **DataOps & DevOps Engineer** | Immutable Azure DevOps YAML promotions, Key Vault secrets, DABs, PR/schema gates, Private Link DNS, BCDR RPO/RTO failover, Terraform/Bicep IaC, and rollback safety. | [2-Page PDF](resume/devops-engineer.pdf) | [Promoting one release safely](docs/03.md) |
| **Databricks Engineer** | Spark 3.5+ / 4.0 internals, Photon/AQE tuning, skew triage, Delta Lake 3.x (Liquid Clustering, Iceberg UniForm, CDF, MERGE), Deep Clone DR, and DBU FinOps. | [2-Page PDF](resume/databricks-engineer.pdf) | [Finding the slowest Spark task](docs/02.md) |
| **AI Data Engineer** | AI-native data pipelines for GenAI/RAG and agentic workflows: FastAPI/Pydantic v2, Polars/DuckDB, semantic/MCP context, tenant/RBAC filtering, and local eval labs. | [2-Page PDF](resume/ai-data-engineer.pdf) | [Filtering a retrieval corpus](docs/07.md) |
| **Azure Data Engineer** | High-throughput ADLS Gen2 and ADF orchestration, DIU/IR tuning, Auto Loader streaming, Private Endpoints/DNS, Purview governance, and BCDR geo-failover. | [2-Page PDF](resume/azure-data-engineer.pdf) | [Catching up after a traffic spike](docs/04.md) |
| **Data Platform Engineer** | Reusable Python/FastAPI/Polars platform tooling, Airflow DAG scheduling, dbt Mesh contracts, BCDR resilience, observability, FinOps guardrails, and SLA ownership. | [2-Page PDF](resume/data-platform-engineer.pdf) | [Detecting a missing delivery](docs/05.md) |
| **Fabric Analytics Engineer** | Microsoft Fabric OneLake and Direct Lake semantic models, dbt Core/Mesh & Slim CI, semantic/MCP metric layers, Power BI VertiPaq/DAX tuning, and Kimball grain. | [2-Page PDF](resume/analytics-engineer.pdf) | [Fixing an inflated sales metric](docs/06.md) |
| **Technical Data Architect** | Staff/Principal architecture from discovery to cutover: open Lakehouse trade-offs, GDPR/EU AI Act governance, BCDR RPO/RTO, AI data readiness, and FinOps. | [2-Page PDF](resume/data-architect.pdf) | [Pricing a successful delivery](docs/08.md) |

---

## Core 2026 AI-Native Data Architecture Stack

| Pillar | Capabilities & Tools | Reference Track |
| :--- | :--- | :--- |
| **Unified Lakehouse & Open Formats** | Delta Lake 3.x & Deletion Vectors, Apache Iceberg & UniForm, Medallion & Ordered CDC, Liquid Clustering & Z-Ordering, Change Data Feed (CDF), Fabric OneLake & Direct Lake, Write-Audit-Publish (WAP), BCDR Deep Clone & Time Travel, Schema Evolution & Backfills, Compaction & Small-File Hygiene, ACID Concurrency Control, Vacuum & Retention Policies | [Open Table Formats](https://moderndataengineer.uk/table-formats) |
| **Distributed Compute & Spark Internals** | Apache Spark 3.5+ / 4.0, PySpark & Arrow/Pandas UDFs, Databricks Photon & AQE, Catalyst & Tungsten Memory, Skew Salting & Shuffle Sizing, Memory, GC & Executor Triage, Incremental MERGE & SCD Type 2, Broadcast & Join Strategy, Python 3.12+ (Polars & Arrow), FastAPI & DuckDB, Spark SQL & Databricks SQL, Reconciliation & Data Quality | [Spark Engine & Drills](https://moderndataengineer.uk/spark-engine) |
| **Cloud, Streaming & Platform Resilience** | ADLS Gen2, ADF (DIU/IR) & Synapse, Azure Databricks & Lakeflow, Auto Loader & Reusable Ingestion, Apache Airflow (Deferrable DAGs), Event Hubs, Kafka & Debezium CDC, Structured Streaming & DLQ, Watermarking & Late Arrivals, RocksDB State & Checkpoints, VNet & Private Link DNS, BCDR RPO/RTO Geo-Failover, Key Vault & Managed Identity, Staff/Principal System Design | [Streaming & BCDR](https://moderndataengineer.uk/resilience) |
| **DataOps, Governance & Compliance** | Azure DevOps YAML & GitHub Actions, Databricks Asset Bundles (DABs), Unity Catalog 3-Level & Purview, Row & Column Security (RLS/CLS), GDPR, BCBS 239 & EU AI Act, Immutable Promotion & PR Gates, SHA-256 Artifact Provenance, Terraform & Bicep IaC, OIDC / WIF & Zero Trust, Rollback & DR Rehearsals, Data Contracts & SLA Ownership, Cutover & Release Risk Controls | [Governance & DataOps](https://moderndataengineer.uk/governance) |
| **SQL Internals, dbt & Semantic Layers** | ANSI SQL, CTEs & Windows, EXPLAIN ANALYZE & Plan Tuning, Indexing (B-Tree, GIN, BRIN, CCI), MVCC, Isolation & Lock Triage, SQL Server, Azure SQL & T-SQL, dbt Core, Mesh & Slim CI, dbt Contracts & Microbatch, Semantic Layers & MCP Metrics, Kimball Star Schema & SCDs, Power BI (DAX, VertiPaq & Aggs), DuckDB & Analytical SQL, Grain & Metric SLA Controls | [dbt & Semantic BI](https://moderndataengineer.uk/dbt) |
| **AI-Native Data, Agentic RAG & FinOps** | GenAI & RAG Data Pipelines, Agentic AI Data Platforms, MCP Tooling & Semantic Context, Embeddings & Vector Metadata, Tenant/RBAC & Deletion Sync, Revision-Pinned Citations, Retrieval Evals (Local Labs), FastAPI, Pydantic v2 & Next.js 16, Polars & DuckDB Controls, AI Literacy (Intermediate · AI-900), DBU, Fabric CU & Unit-Cost FinOps, Photon Break-Even & Right-Sizing | [AI/RAG & FinOps](https://moderndataengineer.uk/ai-rag) |

---

## Reference Architecture

```mermaid
flowchart LR
    SRC["Sources (CDC / Events / Batch)"] --> BRONZE["Bronze (ADLS Gen2 / Auto Loader)"]
    BRONZE --> SILVER["Silver (Databricks / Delta MERGE)"]
    SILVER --> GOLD["Gold (Fabric / Direct Lake / Vector Ready)"]
    GOV["Unity Catalog / Purview / RBAC"] -.-> SILVER
    GOV -.-> GOLD
    CICD["Azure DevOps YAML / DABs / CI-CD"] -.-> BRONZE
    CICD -.-> SILVER
```

---

## Experience, Certifications & Education

- **Tata Consultancy Services** — *Senior Data Engineer* (`04/2022 – present`): Delivered a zero-slippage Netherlands banking production cutover across a 5+ engineer offshore team by aligning Product Owners and Architects on scope, SLA controls, and sequenced releases. Built a 5TB+ Azure Databricks Medallion Lakehouse with ordered CDC, idempotent Delta MERGE, and automated Azure DevOps promotions across Dev, QA, UAT, and Prod.
- **Larsen & Toubro Infotech Limited** — *Senior Data Engineer* (`04/2021 – 04/2022`): Cut query execution time by 40% by re-engineering Azure Data Factory ingestion pipelines to remove small-file overhead, and improved executive report load speeds by 25% via exact-grain Power BI aggregation models.
- **Infosys Limited** — *System Engineer to Technology Analyst* (`12/2017 – 04/2021`): Promoted twice in 3 years; improved data model accuracy by 20% via automated SQL/ETL validation frameworks, increased processing efficiency by 15% through T-SQL tuning, and enforced Power BI RLS across financial reporting.

- **Microsoft Certifications:** `DP-600` Microsoft Certified: Fabric Analytics Engineer Associate · `DP-203` Microsoft Certified: Azure Data Engineer Associate · `PL-300` Microsoft Certified: Power BI Data Analyst Associate · `AI-900` Microsoft Certified: Azure AI Fundamentals · `DP-900` Microsoft Certified: Azure Data Fundamentals · `AZ-900` Microsoft Certified: Azure Fundamentals
- **Education:** B.Tech — Electrical & Electronics Engineering (70%) — Raghu Engineering College (`08/2013 – 05/2017`)

---

## Selected Architectural Case Studies (Synthetic Data)

> **Honest framing:** All case studies and lab outputs below use **synthetic data** to demonstrate reproducible local verification and architectural trade-offs. They are not client deployments or cloud benchmarks.

| Category | Case Study | Stack | Verified Fixture | Key Design Decision |
| :--- | :--- | :--- | :--- | :--- |
| Banking lakehouse | **[Replaying a payment feed](docs/01.md)** | Delta 3.x · PySpark · Ordered CDC | `8,000 live keys` | Retain the highest source sequence per key via idempotent Delta MERGE and soft-delete tombstones. Hard deletes drop the version watermark and let stale inserts reappear. |
| Databricks | **[Finding the slowest Spark task](docs/02.md)** | Spark SQL · Photon · AQE · Liquid Clustering | `900,010 rows on one key` | Adding hash partitions cannot split a single ordered key window. Rewrite additive totals as two-phase partial aggregations with Photon/AQE awareness; keep ordering only when ranks are required. |
| DataOps | **[Promoting one release safely](docs/03.md)** | Azure DevOps YAML · DABs · Private Link · BCDR | `4 release outcomes` | Bind PR gates, dbt Slim CI contract checks, and Azure DevOps YAML approvals to immutable artifacts. When breaking schema or Private Link DNS shifts prevent rollback, execute forward repair. |
| Streaming | **[Catching up after a traffic spike](docs/04.md)** | ADLS Gen2 · Auto Loader · Event Hubs · Airflow | `60,000 events behind` | When arrivals exceed service capacity, backlog compounds. Relieve sink pressure, tune DIU/IR parallelism, and pair Airflow deferrable sensors with bounded backfills before scaling readers. |
| Data quality | **[Detecting a missing delivery](docs/05.md)** | Python · SQL · Airflow · dbt Freshness | `1 missing batch` | Reconcile independent source IDs against dbt source freshness and Airflow asset-aware SLA contracts before publishing. Row counts alone mask an omission offset by a duplicate. |
| Microsoft Fabric | **[Fixing an inflated sales metric](docs/06.md)** | OneLake · Direct Lake · dbt Mesh · VertiPaq | `40 corrected to 20` | Aggregate every measure at its Kimball grain in dbt Core/Mesh marts and Power BI VertiPaq/DAX aggregations. Distinct fee sums fail when two distinct orders share the same fee. |
| AI data | **[Filtering a retrieval corpus](docs/07.md)** | FastAPI · Pydantic v2 · Polars · DuckDB · RAG | `1 eligible document` | Enforce tenant/RBAC metadata filtering and deletion propagation before ranking, returning revision-pinned source IDs. Similarity scores never authorize access. |
| Cloud FinOps | **[Pricing a successful delivery](docs/08.md)** | FinOps · Unit Cost · Cutover SLA | `5 vs 6 units per delivery` | Track total billed compute divided by reconciled deliveries—never headline run cost alone. Surface missed SLAs alongside unit economics so savings never hide reliability debt. |

---

## Public Engineering Ecosystem

| Resource | Scale | Overview |
| :--- | :---: | :--- |
| **[Modern Data Engineer Hub](https://moderndataengineer.uk/)** | `14,395 items` | Next.js 16 + Cloudflare R2 platform indexing 14,395 records: 2,176 concepts, 3,591 scenarios, 7,611 Q&As, 481 code drills, and 116 unique architecture whiteboards. |
| **[Data Engineering Handbook](https://github.com/santoshjammi29/data-engineering-handbook)** | `2,233 files · 6 tracks` | Monorepo with 2,233 tracked files across Databricks, PySpark, SQL/dbt (74 files), System Design, DataOps/BCDR, Python Full-Stack, and 256 synced whiteboard WebPs. |
| **[Architecture, AI/RAG & BCDR](https://moderndataengineer.uk/architecture)** | `3,591 scenarios` | Staff/Principal trade-offs across open Lakehouse formats, Airflow deferrable DAGs, Private Link/BCDR RPO-RTO failover, AI/RAG data pipelines, and FinOps. |
| **[Labs, FinOps & SDLC Controls](https://moderndataengineer.uk/labs)** | `11 calculators` | Interactive Spark, Photon break-even, Fabric CU, VertiPaq, RPO/RTO & dbt Slim CI labs, plus 152 SDLC controls and 119 incident runbooks. |

---

<details>
<summary><strong>Deep-Dive Labs, Incident Playbooks &amp; Local Build</strong></summary>

### Engineering Artifacts
- **[Architecture Decisions](docs/decisions.md)** — Trade-off records for lakehouse, streaming, and release controls.
- **[15 Spark Sizing & Skew Exercises](labs/spark_trials.py)** — Reproducible local Python fixtures.
- **[30 Production Incident Scenarios](content/incidents.txt)** — Diagnostic checks and remediation responses across Spark, Delta, Fabric, and Azure DevOps.

### Local Preview & Verification
Open [index.html](index.html) directly in any browser — no server, login, or API keys required. The Job Description Matcher runs **100% locally in-browser** and never sends, logs, or persists text.

```bash
python3 labs/run.py && python3 build.py
python3 -m unittest discover -s tests -v
node tests/site.mjs
```

</details>
