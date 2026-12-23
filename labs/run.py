"""Deterministic local synthetic teaching fixtures, independent of cloud credentials.

Each function isolates one core production mechanic (local Python/SQLite only,
never a cloud benchmark or client deployment):
- replay(): Lakehouse architecture, Medallion ordered CDC sequencing, incremental ETL,
  idempotent Delta MERGE, schema evolution, reconciliation (PySpark pattern model).
- skew(): Databricks PySpark / Spark SQL skew, Photon & AQE planning, Liquid Clustering,
  and Unity Catalog governance sizing checks.
- promote(): CI/CD, Azure DevOps YAML, DABs, PR gates, Key Vault, immutable artifact
  promotion, release controls, release risk, and rollback planning simulator.
- stream(): Azure Data Factory, ADLS Gen2, Auto Loader, DIU & IR tuning, incremental
  ingestion, and queue-drain backpressure model.
- missing(): Reusable ingestion frameworks, data contracts, observability, SLA ownership,
  and reconciliation manifest checks.
- reporting(): Microsoft Fabric, OneLake, Direct Lake, Power BI semantic models,
  Kimball grain, and aggregation tables double-counting guard.
- retrieve(): RAG data prep, tenant/RBAC metadata filtering, deletion propagation,
  lineage, and retrieval evals (local synthetic metadata filter).
- cost(): Cloud FinOps, FinOps trade-offs, forward-deployed scoping, platform integration,
  and regulated cutover ownership unit-cost comparison.
"""
import json
from pathlib import Path
from collections import Counter
from hashlib import sha256
import sqlite3


def replay(events):
    db = sqlite3.connect(':memory:')
    try:
        db.execute("CREATE TABLE state(id INTEGER PRIMARY KEY, seq INTEGER, amount INTEGER)")
        with db:
            for key, seq, amount in events:
                old = db.execute("SELECT seq,amount FROM state WHERE id=?", (key,)).fetchone()
                if old and old[0] == seq and old[1] != amount:
                    raise ValueError("Conflicting payload at the same sequence")
                if not old or seq > old[0]:
                    db.execute("INSERT OR REPLACE INTO state VALUES (?,?,?)",(key,seq,amount))
        return db.execute("SELECT count(amount),sum(amount) FROM state").fetchone()
    finally:
        db.close()


def skew():
    rows = Counter(0 if n < 900000 else n % 10000 for n in range(1000000))
    return [len(rows),max(rows.values()),sum(rows.values())]


def promote(package, digest, approved, compatible):
    if not approved: return "held"
    if sha256(package).hexdigest() != digest: return "rejected"
    return "promoted" if compatible else "blocked"


def stream(incoming, capacity, seconds, backlog=0):
    return max(0, backlog+(incoming-capacity)*seconds)


def missing(expected, arrivals):
    return sorted(set(expected)-set(arrivals))


def reporting():
    db=sqlite3.connect(':memory:')
    try:
        db.executescript("""CREATE TABLE orders(id,fee);
        INSERT INTO orders VALUES (1,10),(2,10);
        CREATE TABLE lines(id); INSERT INTO lines VALUES (1),(1),(1),(2);""")
        return [db.execute("SELECT SUM(fee) FROM orders JOIN lines USING(id)").fetchone()[0],
                db.execute("SELECT SUM(fee) FROM orders JOIN (SELECT DISTINCT id FROM lines) USING(id)").fetchone()[0]]
    finally:
        db.close()


def retrieve(tenant, query, docs):
    # Synthetic metadata filter. This is not a production authorization layer.
    return [k for k,t,live,body in docs if t==tenant and live and query in body]


def cost(runs):
    delivered=sum(ok for price,ok in runs)
    return sum(price for price,ok in runs)/delivered if delivered else None


def results():
    batch=[(n,v,None if v==3 and n%5==0 else 100) for n in range(10000) for v in (1,2,3)]
    replayed=batch+batch[::-1]
    count,cents=replay(replayed)
    artifact=b'release-1'
    digest=sha256(artifact).hexdigest()
    docs=[(1,'A',True,'risk'),(2,'B',True,'risk'),(3,'A',False,'risk')]
    return [[len(replayed),count,cents],skew(),
            [promote(b, digest,a,c) for b,a,c in [(artifact,False,True),(b'v2',True,True),(artifact,True,False),(artifact,True,True)]],
            [stream(1000,800,300),stream(1000,1200,300,60000)],
            missing(range(1,6),[1,2,2,3,5]),reporting(),retrieve('A','risk',docs),
            [cost([(5,True)]*24),cost([(4.5,True)]*18+[(4.5,False)]*6)]]


if __name__=='__main__':
    root=Path(__file__).resolve().parent
    (root/'results.json').write_text(json.dumps(results(),indent=2)+'\n')
