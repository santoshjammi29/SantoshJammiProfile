"""SQLite stand-in for a governed sales metric over a declared fact grain."""
import sqlite3

SCHEMA = """
PRAGMA foreign_keys = ON;
CREATE TABLE store (store_id TEXT PRIMARY KEY, tenant TEXT NOT NULL, region TEXT NOT NULL);
CREATE TABLE sale (
    sale_id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL REFERENCES store,
    net_cents INTEGER NOT NULL CHECK(typeof(net_cents) = 'integer')
);
"""


def connect(stores, sales):
    """Load synthetic dimension rows and one fact per sale identifier."""
    db = sqlite3.connect(":memory:")
    try:
        db.executescript(SCHEMA)
        with db:
            db.executemany("INSERT INTO store VALUES (?, ?, ?)", stores)
            db.executemany("INSERT INTO sale VALUES (?, ?, ?)", sales)
        return db
    except sqlite3.Error:
        db.close()
        raise


def net_sales_by_region(db, tenant):
    """Return integer cents and sale count for the selected tenant."""
    if not isinstance(tenant, str) or not tenant:
        raise ValueError("A tenant is required")
    return db.execute("""
        SELECT region, SUM(net_cents), COUNT(*)
        FROM sale JOIN store USING (store_id)
        WHERE tenant = ?
        GROUP BY region ORDER BY region
        """, (tenant,)).fetchall()


if __name__ == "__main__":
    database = connect([("s1", "demo", "East")], [("a", "s1", 100), ("b", "s1", -20)])
    print(net_sales_by_region(database, "demo"))
    database.close()
