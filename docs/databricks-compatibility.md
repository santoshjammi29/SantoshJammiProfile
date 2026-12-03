# Databricks compatibility and terminology

Source review on 2 December 2026. Examples are documentation-backed designs. Validate cloud, region, workspace entitlement, compute mode, client protocol and execution runtime before deployment.

| Feature | Compatibility guidance | Source |
| --- | --- | --- |
| Declarative Automation Bundles | Legacy name Databricks Asset Bundles. Use Databricks CLI validation and a distinct workspace target for each environment. Check resource availability against the target cloud’s bundle schema. | [Bundle documentation](https://docs.databricks.com/aws/en/dev-tools/bundles/pipelines-tutorial) |
| Lakeflow | Databricks Workflows is searchable under Lakeflow Jobs. Delta Live Tables and DLT are legacy discovery terms for Spark Declarative Pipelines on Lakeflow. | [Pipelines documentation](https://docs.databricks.com/aws/en/ldp/concepts/how-to-use-pipelines) |
| Liquid clustering | Azure docs list General Availability for Delta with Runtime 15.4 LTS or later and managed Iceberg with 16.4 LTS or later. Streaming writes cannot create liquid-clustered tables on Runtime 15.4 LTS and below. Check protocol compatibility for external clients. | [Liquid clustering](https://learn.microsoft.com/en-us/azure/databricks/tables/clustering/) |
| Deletion vectors | Azure docs recommend 14.3 LTS or later for all write optimizations. Reader, writer, and operation support vary. Runtime 16.4 LTS or later can drop the feature for compatibility where needed. | [Deletion vectors](https://learn.microsoft.com/en-us/azure/databricks/delta/deletion-vectors) |
| UniForm and Iceberg reads | Azure docs list Runtime 14.3 LTS or later. Follow the specific existing-table procedure for Runtime 15.4 LTS and later. Validate the consuming Iceberg client and its read path. | [Iceberg reads](https://learn.microsoft.com/en-us/azure/databricks/delta/uniform) |
| AI Search and serverless | Azure describes per-region feature availability. Serverless uses a separately updated runtime. Consult the target cloud’s trigger, networking and library limitations. | [Azure regions](https://learn.microsoft.com/en-us/azure/databricks/resources/feature-region-support), [Azure serverless releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/serverless/), [AWS serverless limitations](https://docs.databricks.com/aws/en/compute/serverless/limitations) |

## Reproducible benchmark design

Generate deterministic skew and update ratios. Store row counts and checksums. Compare equal outputs across partitioning, AQE and clustering alternatives. Repeat cold and warm runs using fixed runtime, workers and inputs. Capture physical plans, task duration distribution, shuffle bytes, spill, executor failures, consumed units and cost assumptions. Report median, variance and observation window. Run failure recovery and access policies independently using authorized and denied test identities.

## Measured local Spark comparison

Run the [optional benchmark](../labs/spark_join_benchmark.py) in a PySpark 3.5.8 environment with Java 17. This observation used `local[2]`, 100,000 deterministic fact rows, a 128-row lookup, adaptive query execution, eight configured shuffle partitions, one warmup per strategy and three timed trials with alternating order.

```sh
python3 labs/spark_join_benchmark.py --rows 100000 --trials 3 --event-log /tmp/portfolio-spark-events
```

| Physical join | Timed trials (seconds) | Median (seconds) | Shuffle written per trial | Spill |
| --- | --- | --- | --- | --- |
| Broadcast hash | 0.1283, 0.0731, 0.0730 | 0.0731 | 1,871 bytes | 0 bytes |
| Sort merge | 0.1548, 0.1175, 0.0944 | 0.1175 | 491,102 bytes | 0 bytes |

All six output checksums matched (`447e79cceef8d6dff9de842b9b125748e52aee559d45fc57ef21776e2ae02220`). Timings include collection of the ordered aggregate, and shuffle and spill figures come from task metrics in the event log. Managed Databricks runtimes, remote shuffle, storage layout, cost and larger dimensions require separate tests.
