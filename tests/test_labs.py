import sqlite3
import unittest
from contextlib import closing
from labs import ai_document_pipeline as document_pipeline
from labs import analytics_grain as analytics
from labs import cdc_replay as cdc, release_promotion as release, retrieval_evaluation as retrieval


class ReferenceLabs(unittest.TestCase):
    def test_cdc_orders_deduplicates_and_keeps_tombstones(self):
        with cdc.connect() as db:
            events = [("id", 2, None), ("id", 1, "late"), ("other", 1, "value")]
            cdc.apply(db, events)
            cdc.apply(db, events[::-1])
            self.assertEqual(cdc.snapshot(db), [("other", "value")])
            with self.assertRaisesRegex(ValueError, "Conflicting"):
                cdc.apply(db, [("new", 1, "rolled back"), ("other", 1, "different")])
            self.assertEqual(cdc.snapshot(db), [("other", "value")])

    def test_release_order_digest_approval_and_rollback(self):
        artifact = b"v1"
        checksum = release.digest(artifact)
        history = release.promote((), "Dev", artifact, checksum)
        with self.assertRaises(ValueError):
            release.promote(history, "UAT", artifact, checksum, {"UAT"})
        with self.assertRaises(ValueError):
            release.promote(history, "Test", b"v2", checksum)
        history = release.promote(history, "Test", artifact, checksum)
        with self.assertRaises(ValueError):
            release.promote(history, "UAT", artifact, checksum, {"Production"})
        history = release.promote(history, "UAT", artifact, checksum, {"UAT"})
        history = release.promote(history, "Production", artifact, checksum, {"Production"})
        self.assertEqual(history[-1], ("Production", checksum))
        self.assertEqual(release.rollback((*history, ("Production", "next")), "Production"), checksum)

    def test_retrieval_isolation_tombstones_and_metrics(self):
        docs = [retrieval.Document("id", "team", 1, "restart now"),
                retrieval.Document("id", "team", 2, None),
                retrieval.Document("elsewhere", "other", 1, "restart"),
                retrieval.Document("ok", "team", 1, "restart")]
        self.assertEqual(retrieval.retrieve(docs, "team", "restart"), ["ok"])
        scores = retrieval.evaluate(["wrong", "ok", "ok"], {"ok"}, 3)
        self.assertEqual(scores["recall"], 1)
        self.assertEqual(scores["mrr"], 0.5)
        self.assertAlmostEqual(scores["ndcg"], 0.6309297535)
        self.assertEqual(retrieval.evaluate(["x"], set(), 1), {"recall": 0, "mrr": 0, "ndcg": 0})

    def test_analytics_fact_grain_and_scoping(self):
        stores = [("s1", "team", "East"), ("s2", "other", "East"), ("s3", "team", "West")]
        sales = [("a", "s1", 100), ("b", "s1", -20), ("c", "s2", 500), ("d", "s3", 75)]
        with closing(analytics.connect(stores, sales)) as db:
            self.assertEqual(analytics.net_sales_by_region(db, "team"), [("East", 80, 2), ("West", 75, 1)])
            self.assertEqual(analytics.net_sales_by_region(db, "other"), [("East", 500, 1)])
        with self.assertRaises(sqlite3.IntegrityError):
            analytics.connect(stores, [*sales, ("a", "s2", 300)])
        with self.assertRaises(sqlite3.IntegrityError):
            analytics.connect(stores, [("missing", "unknown", 50)])

    def test_document_pipeline_tracks_revision_chunks_and_tenant(self):
        docs = [
            retrieval.Document("guide", "team", 1, "retired old terminology"),
            retrieval.Document("guide", "team", 2, "restore dataset then validate watermark"),
            retrieval.Document("guide", "other", 2, "restore dataset confidential"),
        ]
        index = document_pipeline.build_index(docs, words_per_chunk=3)
        ranked = document_pipeline.search(index, "team", "validate watermark")
        self.assertEqual([(row.text, row.citation) for row in ranked], [("validate watermark", ("guide", 2, 3))])
        self.assertEqual(document_pipeline.search(index, "team", "retired"), [])
        docs.append(retrieval.Document("guide", "team", 3, None))
        self.assertEqual(document_pipeline.search(document_pipeline.build_index(docs), "team", "restore"), [])
