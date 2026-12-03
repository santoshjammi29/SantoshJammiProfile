"""Tenant-scoped lexical baseline for a versioned synthetic document corpus."""
from __future__ import annotations
from dataclasses import dataclass
from math import log2
import re


@dataclass(frozen=True)
class Document:
    id: str
    tenant: str
    revision: int
    text: str | None


def terms(text):
    return set(re.findall(r"\w+", text.lower()))


def latest_documents(documents):
    latest = {}
    for doc in documents:
        key = (doc.tenant, doc.id)
        previous = latest.get(key)
        if previous and previous.revision == doc.revision and previous != doc:
            raise ValueError("Conflicting document revisions")
        if not previous or doc.revision > previous.revision:
            latest[key] = doc
    return latest


def retrieve(documents, tenant, query, limit=10):
    if not tenant or type(limit) is not int or limit < 1:
        raise ValueError("Tenant and positive limit are required")
    latest = latest_documents(doc for doc in documents if doc.tenant == tenant)
    wanted = terms(query)
    ranked = [(len(wanted & terms(doc.text)), doc.id) for doc in latest.values() if doc.text]
    return [key for score, key in sorted(ranked, key=lambda item: (-item[0], item[1])) if score][:limit]


def evaluate(ranked, relevant, k):
    if type(k) is not int or k < 1:
        raise ValueError("k must be a positive integer")
    relevant = set(relevant)
    # Duplicate IDs do not earn additional credit or compress the returned ranks.
    seen = set()
    hits = []
    for rank, key in enumerate(ranked[:k], 1):
        if key not in seen and key in relevant:
            hits.append(rank)
        seen.add(key)
    ideal = sum(1 / log2(rank + 1) for rank in range(1, min(k, len(relevant)) + 1))
    return {
        "recall": len(hits) / len(relevant) if relevant else 0.0,
        "mrr": 1 / hits[0] if hits else 0.0,
        "ndcg": sum(1 / log2(rank + 1) for rank in hits) / ideal if ideal else 0.0,
    }


if __name__ == "__main__":
    corpus = [Document("a", "demo", 1, "restore from backup"), Document("b", "other", 1, "restore")]
    ranked = retrieve(corpus, "demo", "restore")
    print(ranked, evaluate(ranked, {"a"}, 5))
