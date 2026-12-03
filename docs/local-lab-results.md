# Local CDC and retrieval measurements

Measured 3 December 2026 on the local Apple Silicon arm64 environment with Python 3.9.6, one warmup and seven measured trials per workload. Use the test commands and fixture as given. Wall time is environment-specific.

```sh
python3 -m labs.local_benchmark --trials 7
```

## CDC replay

Each pass has three events per key. One fifth of the keys are deleted. The timer includes creating an in-memory SQLite store, delivering the events twice in different orders and comparing the reconciled live state.

| Keys | Events per pass | Expected and observed live keys | Median milliseconds |
| --- | ---: | ---: | ---: |
| 100 | 300 | 80 | 0.976 |
| 1,000 | 3,000 | 800 | 9.422 |
| 10,000 | 30,000 | 8,000 | 96.317 |

## Retrieval

The corpus has 13 document revisions, including a deleted document and a matching document for a different tenant. Both systems rank the same three queries at K=3. The hybrid system builds an in-memory feature index before timing. The lexical baseline scans current documents on each request. The latency figures illustrate those execution paths and exclude index build and network time.

| Strategy | Precision@3 | Recall@3 | MRR | nDCG@3 | Median time for three queries |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lexical | 0.6667 | 1.0000 | 1.0000 | 0.9732 | 0.033 ms |
| Hybrid with hashed token features | 0.6667 | 1.0000 | 1.0000 | 0.9732 | 0.022 ms |

Both methods excluded the tombstone and the other tenant. The nine returned hybrid passages matched their source revision and token offset. The fixture is intentionally small. It provides no evidence of a relevance advantage or production latency.
