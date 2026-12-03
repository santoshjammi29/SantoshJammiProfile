"""Optional PySpark experiment comparing equal-output broadcast and merge joins."""
import argparse
import hashlib
import json
from pathlib import Path
from statistics import median
from time import perf_counter

from pyspark.sql import SparkSession, functions as F


def plan(spark, strategy, rows):
    facts = spark.range(rows).select(
        F.when(F.col("id") % 10 < 6, F.lit(0)).otherwise(F.col("id") % 128).alias("key"),
        ((F.col("id") * 23) % 1_000).alias("amount"),
    )
    dim = spark.range(128).select(F.col("id").alias("key"), (F.col("id") % 16).alias("segment"))
    return facts.join(dim.hint(strategy), "key").groupBy("segment").agg(
        F.count("*").alias("rows"), F.sum("amount").alias("amount")
    ).orderBy("segment")


def measure(spark, strategy, rows, label):
    spark.sparkContext.setJobGroup(label, label)
    query = plan(spark, strategy, rows)
    started = perf_counter()
    result = [tuple(row) for row in query.collect()]
    elapsed = perf_counter() - started
    physical = query._jdf.queryExecution().executedPlan().toString()
    checksum = hashlib.sha256(json.dumps(result).encode()).hexdigest()
    return elapsed, checksum, physical


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rows", type=int, default=100_000)
    parser.add_argument("--trials", type=int, default=3)
    parser.add_argument("--event-log", type=Path, help="Write Spark events for inspection in Spark History Server")
    args = parser.parse_args()
    if args.rows < 1 or args.trials < 1:
        parser.error("rows and trials must be positive")
    builder = (SparkSession.builder.master("local[2]").appName("Portfolio join lab")
               .config("spark.ui.enabled", "false")
               .config("spark.sql.adaptive.enabled", "true")
               .config("spark.sql.shuffle.partitions", "8")
               .config("spark.sql.adaptive.autoBroadcastJoinThreshold", "-1"))
    if args.event_log:
        args.event_log.mkdir(parents=True, exist_ok=True)
        builder = builder.config("spark.eventLog.enabled", "true").config(
            "spark.eventLog.dir", args.event_log.resolve().as_uri()
        )
    spark = builder.getOrCreate()
    spark.sparkContext.setLogLevel("WARN")
    observations = {key: [] for key in ("broadcast", "merge")}
    checksums = set()
    plans = {}
    try:
        for strategy in observations:
            measure(spark, strategy, args.rows, f"warmup-{strategy}")
        for trial in range(args.trials):
            order = tuple(observations) if trial % 2 == 0 else tuple(reversed(observations))
            for strategy in order:
                elapsed, checksum, physical = measure(spark, strategy, args.rows, f"{strategy}-{trial + 1}")
                observations[strategy].append(round(elapsed, 4))
                checksums.add(checksum)
                plans[strategy] = physical
        assert len(checksums) == 1, "Join strategies produced different output"
        assert "BroadcastHashJoin" in plans["broadcast"], plans["broadcast"]
        assert "SortMergeJoin" in plans["merge"], plans["merge"]
        print(json.dumps({
            "spark": spark.version, "rows": args.rows, "trials": args.trials,
            "checksum": checksums.pop(), "seconds": observations,
            "median_seconds": {key: median(times) for key, times in observations.items()},
            "evidence": plans,
        }, indent=2))
    finally:
        spark.stop()


if __name__ == "__main__":
    main()
