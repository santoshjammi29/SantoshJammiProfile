"""A local transactional CDC replay reference with durable batch checkpoints."""
from hashlib import sha256
import json
import sqlite3


def connect(path=":memory:"):
    db = sqlite3.connect(path)
    db.execute("CREATE TABLE IF NOT EXISTS current (id TEXT PRIMARY KEY, version INTEGER NOT NULL, value TEXT)")
    db.execute("CREATE TABLE IF NOT EXISTS committed_batches (sequence INTEGER PRIMARY KEY, digest TEXT NOT NULL)")
    return db


def _apply_events(db, events):
    for key, version, value in events:
        if not isinstance(key, str) or not key or type(version) is not int or version < 0:
            raise ValueError("Expected a nonempty key and a nonnegative integer version")
        if value is not None and not isinstance(value, str):
            raise ValueError("Expected text or a tombstone")
        row = db.execute("SELECT version, value FROM current WHERE id = ?", (key,)).fetchone()
        if row and row[0] == version and row[1] != value:
            raise ValueError("Conflicting payload at the same source version")
        db.execute("""
            INSERT INTO current VALUES (?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET version = excluded.version, value = excluded.value
            WHERE excluded.version > current.version
            """, (key, version, value))


def apply(db, events):
    """Apply a batch atomically. A null value represents a tombstone."""
    with db:
        _apply_events(db, events)


def apply_checkpointed(db, sequence, events):
    """Commit a sequenced source batch and its retry identity in one transaction."""
    if type(sequence) is not int or sequence < 1:
        raise ValueError("Batch sequence must be a positive integer")
    batch = list(events)
    digest = sha256(json.dumps(batch, separators=(",", ":")).encode()).hexdigest()
    with db:
        db.execute("BEGIN IMMEDIATE")
        existing = db.execute("SELECT digest FROM committed_batches WHERE sequence = ?", (sequence,)).fetchone()
        if existing:
            if existing[0] != digest:
                raise ValueError("Source batch changed after commit")
            return False
        last = db.execute("SELECT COALESCE(MAX(sequence), 0) FROM committed_batches").fetchone()[0]
        if sequence != last + 1:
            raise ValueError("Source sequence has a gap")
        _apply_events(db, batch)
        db.execute("INSERT INTO committed_batches VALUES (?, ?)", (sequence, digest))
        return True


def snapshot(db):
    return db.execute("SELECT id, value FROM current WHERE value IS NOT NULL ORDER BY id").fetchall()


if __name__ == "__main__":
    database = connect()
    apply_checkpointed(database, 1, [("a", 1, "created"), ("a", 3, None), ("a", 2, "late"), ("b", 1, "active")])
    print(snapshot(database))
