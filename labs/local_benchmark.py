"""Measure public CDC and retrieval references using fixed synthetic workloads."""
from argparse import ArgumentParser
from contextlib import closing
import json
from platform import machine, python_version
from statistics import mean, median
from time import perf_counter_ns

from labs import ai_document_pipeline as hybrid
from labs import cdc_replay as cdc
from labs import retrieval_evaluation as lexical


def timed(operation, trials):
    operation()
    elapsed = []
    for _ in range(trials):
        start = perf_counter_ns()
        operation()
        elapsed.append((perf_counter_ns() - start) / 1_000_000)
    return round(median(elapsed), 3)


def cdc_workload(size, trials):
    events = [
        (str(key), version, value)
        for key in range(size)
        for version, value in [(1, "initial"), (3, None if key % 5 == 0 else "updated"), (2, "late")]
    ]
    expected_live = size - (size + 4) // 5

    def replay():
        with closing(cdc.connect()) as db:
            cdc.apply(db, events)
            initial = cdc.snapshot(db)
            cdc.apply(db, reversed(events))
            final = cdc.snapshot(db)
            if final != initial or len(final) != expected_live or any(row[1] != "updated" for row in final):
                raise RuntimeError("Replay failed reconciliation")

    return {"keys": size, "events_per_pass": len(events), "live_keys": expected_live,
            "median_ms_two_passes_and_reconciliation": timed(replay, trials)}


def retrieval_workload(trials):
    rows = [
        ("a", "restore backups snapshot restore"), ("b", "restore report using snapshot"),
        ("c", "release approve promotion"), ("d", "release approval and approve promotion"),
        ("e", "privacy data policy retention"), ("f", "delete retained records privacy"),
        ("g", "restore backups after outage"), ("h", "approve project plan"),
        ("i", "privacy notice for applications"), ("j", "delete expired snapshots"),
    ]
    docs = [lexical.Document(key, "demo", 1, text) for key, text in rows]
    docs += [
        lexical.Document("other-tenant", "other", 1, "restore backups snapshot release approval privacy delete"),
        lexical.Document("withdrawn", "demo", 1, "restore backups snapshot release approval privacy delete"),
        lexical.Document("withdrawn", "demo", 2, None),
    ]
    queries = [("restore backups snapshot", {"a", "g"}), ("release approve promotion", {"c", "d"}),
               ("privacy retention delete", {"e", "f"})]
    k = 3
    strategies = {
        "lexical": lambda query: lexical.retrieve(docs, "demo", query, k),
        "hybrid": lambda query: [passage.document_id for passage in hybrid.search(index, "demo", query, k)],
    }
    index = hybrid.build_index(docs)
    results = {}
    for name, retrieve in strategies.items():
        ranked = [retrieve(query) for query, _ in queries]
        if any({"other-tenant", "withdrawn"} & set(ranking) for ranking in ranked):
            raise RuntimeError("Tenant or deletion control failed")
        scores = [lexical.evaluate(ranking, labels, k) for ranking, (_, labels) in zip(ranked, queries)]
        precision = [len(set(ranking) & labels) / k for ranking, (_, labels) in zip(ranked, queries)]
        results[name] = {
            **{metric: round(mean(row[metric] for row in scores), 4) for metric in ("recall", "mrr", "ndcg")},
            "precision": round(mean(precision), 4),
            "median_ms_three_queries": timed(lambda: [retrieve(query) for query, _ in queries], trials),
            "ranked": ranked,
        }
    passages = [passage for query, _ in queries for passage in hybrid.search(index, "demo", query, k)]
    current = lexical.latest_documents(docs)
    for item in passages:
        source = current[(item.tenant, item.document_id)]
        expected = " ".join(source.text.split()[item.start_word:item.start_word + len(item.text.split())])
        if source.revision != item.revision or expected != item.text:
            raise RuntimeError("Citation does not match the current source passage")
    return {"source_revisions": len(docs), "queries": len(queries), "indexed_passages": len(index),
            "citations_checked": len(passages), "k": k, "strategies": results}


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--trials", type=int, default=7, choices=range(3, 16))
    args = parser.parse_args()
    print(json.dumps({
        "runtime": {"python": python_version(), "machine": machine()},
        "trials": args.trials,
        "cdc": [cdc_workload(size, args.trials) for size in (100, 1000, 10000)],
        "retrieval": retrieval_workload(args.trials),
    }, indent=2))
