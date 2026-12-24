# Santosh Jammi · Senior Data Engineer & Lakehouse Architect

[![Live Interactive Portfolio](https://img.shields.io/badge/Live_Portfolio-GitHub_Pages-007064?style=for-the-badge)](https://santoshjammi29.github.io/SantoshJammiProfile/)
[![General Résumé PDF](https://img.shields.io/badge/R%C3%A9sum%C3%A9-General_PDF-1d4ed8?style=for-the-badge)](resume/general.pdf)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-santoshjammi29-0a66c2?style=for-the-badge)](https://www.linkedin.com/in/santoshjammi29/)
[![Modern Data Engineer](https://img.shields.io/badge/Handbook-moderndataengineer.uk-334155?style=for-the-badge)](https://moderndataengineer.uk/)

I take high-stakes enterprise data problems from the first change event to a reconciled production cutover—across Azure Databricks, Microsoft Fabric, Airflow & ADF orchestration, dbt Core, BCDR/Private Link resilience, and open-source Python/FastAPI/Polars/Next.js tooling, with intermediate AI literacy and FDE foundations. **8+ years** delivering regulated banking data platforms, lakehouse migrations, and production cutovers across Azure, Databricks, and Microsoft Fabric.

> **Quick links:** [Live Interactive Portfolio](https://santoshjammi29.github.io/SantoshJammiProfile/) · [General Résumé (PDF)](resume/general.pdf) · [LinkedIn](https://www.linkedin.com/in/santoshjammi29/) · [Engineering Handbook](https://moderndataengineer.uk/) · [Career Hub](https://santosh-jammi-portfolio.pages.dev/)

---

## Role-Tailored Résumés

Every résumé below is a deterministic, 2-page executive A4 PDF tailored to a specific hiring bar and paired with a verifiable engineering case study.

| Target Role | Core Focus | Résumé | Paired Case Study |
| :--- | :--- | :---: | :--- |
| **Engineering overview** | End-to-end regulated banking data platforms: Lakehouse reliability, Airflow/ADF orchestration, BCDR resilience, dbt & FinOps, and Python full-stack tooling. | [PDF](resume/general.pdf) | [Replaying a payment feed](docs/01.md) |
| **Senior Data Engineer** | Production-grade incremental pipelines (PySpark, dbt microbatch, Airflow/ADF backfills) built to survive late events, deletes, retries, and schema drift. | [PDF](resume/senior-data-engineer.pdf) | [Replaying a payment feed](docs/01.md) |
| **DataOps & DevOps Engineer** | Immutable Azure DevOps YAML promotions, environment isolation, Key Vault secrets, Private Link DNS, BCDR RPO/RTO failover, Terraform/Bicep IaC, and rollback safety. | [PDF](resume/devops-engineer.pdf) | [Promoting one release safely](docs/03.md) |
| **Databricks Engineer** | Spark 3.5+ execution tuning, skew diagnosis, Delta Lake 3.x (Liquid Clustering, CDF, MERGE), Deep Clone DR, and cost-aware production pipelines. | [PDF](resume/databricks-engineer.pdf) | [Finding the slowest Spark task](docs/02.md) |
| **AI Data Engineer** | Enterprise data foundations for AI/RAG: FastAPI & Pydantic v2 services, Polars/DuckDB prep, tenant-isolated metadata filtering, CDC updates, and retrieval evaluation. | [PDF](resume/ai-data-engineer.pdf) | [Filtering a retrieval corpus](docs/07.md) |
| **Azure Data Engineer** | High-throughput ADLS Gen2 and ADF orchestration, DIU/IR tuning, Auto Loader ingestion, Private Endpoints/DNS, and BCDR geo-failover recovery. | [PDF](resume/azure-data-engineer.pdf) | [Catching up after a traffic spike](docs/04.md) |
| **Data Platform Engineer** | Reusable Python/FastAPI/Polars platform tooling, Airflow DAG scheduling, dbt Mesh contracts, BCDR resilience, observability, and SLA ownership. | [PDF](resume/data-platform-engineer.pdf) | [Detecting a missing delivery](docs/05.md) |
| **Fabric Analytics Engineer** | Microsoft Fabric OneLake and Direct Lake semantic models, dbt Core/Mesh & Slim CI, Power BI VertiPaq & DAX tuning, and exact-grain Kimball delivery. | [PDF](resume/analytics-engineer.pdf) | [Fixing an inflated sales metric](docs/06.md) |
| **Technical Data Architect** | Customer-facing architecture from discovery to cutover: lakehouse & BCDR RPO/RTO design, Airflow/dbt/Fabric integration trade-offs, and Next.js/Python platforms. | [PDF](resume/data-architect.pdf) | [Pricing a successful delivery](docs/08.md) |

---

## Core Technical Stack

| Pillar | Capabilities & Tools | Reference Track |
| :--- | :--- | :--- |
| **Unified Lakehouse & Open Formats** | Medallion & Ordered CDC, Delta Lake 3.x & Deletion Vectors, Liquid Clustering & Z-Ordering, Change Data Feed (CDF), Apache Iceberg & UniForm, Fabric OneLake & Direct Lake, BCDR Deep Clone & Time Travel, Write-Audit-Publish (WAP), Schema Evolution & Backfills, Compaction & Small-File Hygiene, ACID Concurrency Control, Vacuum & Retention Policies | [Lakehouse Concepts](https://moderndataengineer.uk/concepts) |
| **Distributed Compute & Spark Internals** | Apache Spark 3.5+ / 4.0, PySpark & Arrow/Pandas UDFs, Spark SQL & Databricks SQL, Databricks Photon & AQE, Skew Salting & Spill Triage, Catalyst Optimizer & Tungsten, Incremental MERGE & SCD Type 2, Broadcast & Shuffle Sizing, Memory, GC & Executor Tuning, Python 3.12+ (Polars & Arrow), FastAPI & DuckDB, Reconciliation & Data Quality | [PySpark & SQL Drills](https://moderndataengineer.uk/code-practice) |
| **Azure, Orchestration & Network Resilience** | ADF (DIU/IR Tuning), Azure Databricks & Lakeflow, ADLS Gen2 & Azure Synapse, Apache Airflow (Deferrable & Backfills), Event Hubs, Kafka & Debezium CDC, Structured Streaming & DLQ, Watermarking & Late Arrivals, RocksDB State Store & Checkpoints, Reusable Ingestion & Auto Loader, VNet & Private Link DNS, BCDR RPO/RTO Failover, Key Vault & Managed Identity | [Resilience & Airflow](https://moderndataengineer.uk/resilience) |
| **DataOps, CI/CD & Governance** | Azure DevOps YAML & GitHub Actions, Databricks Asset Bundles (DABs), Unity Catalog 3-Level & Purview, Row & Column Security (RLS/CLS), Immutable Promotion & PR Gates, SHA-256 Artifact Provenance, Terraform & Bicep IaC, Rollback & DR Rehearsals, Cutover & Release Risk Controls, OIDC / WIF & Secret Scanning, Zero Trust & Least Privilege, Data Contracts & SLA Ownership | [DataOps & SDLC](https://moderndataengineer.uk/dataops) |
| **SQL Mastery, dbt & Semantic BI** | ANSI SQL, CTEs & Window Functions, Recursive Queries & Deduplication, EXPLAIN ANALYZE & Plan Tuning, Indexing (B-Tree, GIN, BRIN, CCI), MVCC, Transactions & Lock Triage, SQL Server, Azure SQL & T-SQL, dbt Core, Mesh & Slim CI, dbt Contracts & Microbatch, Kimball Star Schema & SCDs, Power BI (DAX, VertiPaq & Aggs), DuckDB & Analytical SQL, Semantic Grain & SLA Controls | [dbt & BI Tracks](https://moderndataengineer.uk/dbt) |
| **Python Full-Stack, AI, FDE & FinOps** | FastAPI & Pydantic v2, Next.js 16, React 19 & Cloudflare R2, Polars & DuckDB Controls, AI Literacy (Intermediate · AI-900), RAG Data Prep, Chunking & Lineage, Embeddings & Vector Metadata, Tenant/RBAC & Deletion Propagation, Revision-Pinned Citations, Retrieval Evals (Local Labs), Agentic & Prompt Workflows, FDE Scoping & Cutover Foundations, DBU, Fabric CU & Unit-Cost FinOps | [Python Full-Stack & AI](https://moderndataengineer.uk/python) |

---

## Experience & Education

- **Tata Consultancy Services** — *Senior Data Engineer* (`04/2022 – present`)  
  Led technical coordination for a Netherlands banking production cutover across product owners, architects, and offshore engineering teams. Designed Azure Databricks and Medallion pipelines with ordered CDC/Delta MERGE processing and controlled Azure DevOps releases across Dev, QA, UAT, and Production.
- **Larsen & Toubro Infotech Limited** — *Senior Data Engineer* (`04/2021 – 04/2022`)  
  Re-architected Azure Data Factory ingestion pipelines to eliminate small-file overhead across lakehouse storage, and redesigned Power BI semantic models with aggregation tables for faster executive reporting.
- **Infosys Limited** — *System Engineer to Technology Analyst* (`12/2017 – 04/2021`)  
  Promoted twice from System Engineer to Technology Analyst; engineered SQL/ETL data quality checks, reconciliation controls, and enterprise reporting workflows.

- **Certifications:** `DP-600` Microsoft Certified: Fabric Analytics Engineer Associate · `DP-203` Microsoft Certified: Azure Data Engineer Associate · `PL-300` Microsoft Certified: Power BI Data Analyst Associate · `AI-900` Microsoft Certified: Azure AI Fundamentals · `DP-900` Microsoft Certified: Azure Data Fundamentals · `AZ-900` Microsoft Certified: Azure Fundamentals
- **Education:** B.Tech — Electrical & Electronics Engineering (70%) — Raghu Engineering College (`08/2013 – 05/2017`)

---

## End-to-End Delivery Focus

```mermaid
flowchart LR
    SRC["Banking Sources (CDC / Events)"] --> BRONZE["Bronze (ADLS Gen2 / Auto Loader)"]
    BRONZE --> SILVER["Silver (Databricks / Delta MERGE)"]
    SILVER --> GOLD["Gold (Microsoft Fabric / Direct Lake)"]
    GOV["Unity Catalog & Purview Governance"] -.-> SILVER
    GOV -.-> GOLD
    CICD["Azure DevOps YAML & DABs Release Gates"] -.-> BRONZE
    CICD -.-> SILVER
```

---

## Selected Engineering Case Studies

> **Note:** All demonstrations use **synthetic data**. The examples illustrate architectural design choices and local verification patterns; they do not represent client deployments or cloud benchmarks.

| Category | Case Study | Stack | Verified Fixture | Key Design Decision |
| :--- | :--- | :--- | :--- | :--- |
| Banking lakehouse | **[Replaying a payment feed](docs/01.md)** | Delta Lake · PySpark · Ordered CDC | `8,000 live keys` | Keep the greatest source sequence per key with idempotent Delta MERGE and incremental ETL reconciliation, including deletes. A hard delete loses the last version and lets an old insert reappear. |
| Databricks | **[Finding the slowest Spark task](docs/02.md)** | Spark SQL · AQE · Photon · PySpark | `900,010 rows on one key` | More hash buckets cannot split a single ordered merchant window. For an additive total, combine partial sums with Photon/AQE awareness. Preserve ordering if the consumer needs individual ranks. |
| DataOps | **[Promoting one release safely](docs/03.md)** | Azure DevOps YAML · DABs · Private Link · BCDR | `4 release outcomes` | Bind PR gates, dbt Slim CI contract checks, and Terraform/Azure DevOps YAML approvals to immutable artifact promotion. When schema or Private Link DNS changes make an earlier application incompatible, use a forward repair instead of blindly reverting. |
| Streaming | **[Catching up after a traffic spike](docs/04.md)** | ADLS Gen2 · Auto Loader · Event Hubs · Airflow | `60,000 events behind` | When arrivals exceed service capacity the queue grows. Fix sink pressure, tune DIU & IR parallelism, and use Airflow deferrable sensors with bounded backfills before adding readers on reusable ingestion frameworks. |
| Data quality | **[Detecting a missing delivery](docs/05.md)** | Python · SQL · Airflow · dbt Freshness · SLA | `1 missing batch` | Compare independent source IDs against dbt source freshness and Airflow asset-aware DAG SLA contracts before publishing. Row counts alone can hide an omission offset by a duplicate. |
| Microsoft Fabric | **[Fixing an inflated sales metric](docs/06.md)** | OneLake · Direct Lake · dbt Mesh · VertiPaq DAX | `40 corrected to 20` | Aggregate each measure at its Kimball grain inside dbt Core/Mesh marts and Power BI VertiPaq/DAX aggregation tables. Distinct fee amounts would also be wrong because two orders can legitimately have the same fee. |
| AI data | **[Filtering a retrieval corpus](docs/07.md)** | FastAPI · Pydantic v2 · Polars · DuckDB · RAG | `1 eligible document` | Enforce tenant/RBAC metadata filtering and deletion propagation before ranking and validate returned source IDs. A relevance score cannot establish access rights. |
| Cloud FinOps | **[Pricing a successful delivery](docs/08.md)** | FinOps · Cutover · Unit Cost | `5 vs 6 units per delivery` | Measure total billed cost divided by reconciled deliveries with clear FinOps trade-offs and forward-deployed scoping. Keep missed deadlines visible even if the average cost falls. |

---

## Public Engineering Ecosystem

| Resource | Scale | Overview |
| :--- | :---: | :--- |
| **[Modern Data Engineer Hub](https://moderndataengineer.uk/)** | `14,300 items` | Next.js 16 + Cloudflare R2 study workspace indexing 14,300 records: 2,147 concepts, 3,591 scenarios, 95 whiteboards, and a 1,200-concept curriculum. |
| **[Data Engineering Handbook](https://github.com/santoshjammi29/data-engineering-handbook)** | `6 tracks · 95 WBs` | Monorepo spanning Databricks, PySpark, sql/dbt (74 files), Airflow/BCDR, Fabric/Power BI labs, and python-fullstack-engineering (FastAPI/Polars/DuckDB). |
| **[Architecture, BCDR & Airflow](https://moderndataengineer.uk/architecture)** | `3,591 scenarios` | Production trade-offs across Medallion lakehouses, Airflow deferrable DAGs & backfills, Private Link/BCDR RPO-RTO failover, and FinOps. |
| **[dbt, DataOps & Python Labs](https://moderndataengineer.uk/labs)** | `11 calculators` | Interactive Spark, Fabric CU, VertiPaq, RPO/RTO & dbt Slim CI labs, 152 SDLC controls, and FastAPI/Polars banking control patterns. |

---

<details>
<summary><strong>Deep-Dive Labs, Incident Runbooks &amp; Local Preview</strong></summary>

### Additional Engineering Artifacts
- **[Architecture Decisions](docs/decisions.md)** — Trade-off records for lakehouse, streaming, and release controls.
- **[15 Spark Sizing & Skew Exercises](labs/spark_trials.py)** — Reproducible local Python fixtures.
- **[30 Production Incident Scenarios](content/incidents.txt)** — Diagnostic checks and remediation responses across Spark, Delta, Fabric, and Azure DevOps.

### Local Preview & Verification
Open [index.html](index.html) directly in any browser—no web server, login, or API keys required.  
See [docs/maintenance.md](docs/maintenance.md) for rebuilding (`python3 labs/run.py && python3 build.py`) and running the full Python + DOM test suite.

</details>
