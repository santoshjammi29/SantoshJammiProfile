import sqlite3
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from contextlib import closing
from labs import ai_document_pipeline as document_pipeline
from labs import analytics_grain as analytics
from labs import local_benchmark, pipeline_observability as observe, tenant_catalogue as platform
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

    def test_cdc_checkpoint_survives_reopen_and_rolls_back_conflicts(self):
        with TemporaryDirectory() as root:
            path = Path(root) / "cdc.sqlite"
            original = [("a", 1, "old")]
            with closing(cdc.connect(path)) as db:
                self.assertTrue(cdc.apply_checkpointed(db, 1, original))
            with closing(cdc.connect(path)) as db:
                self.assertFalse(cdc.apply_checkpointed(db, 1, original))
                with self.assertRaisesRegex(ValueError, "changed after commit"):
                    cdc.apply_checkpointed(db, 1, [("a", 2, "new")])
                with self.assertRaisesRegex(ValueError, "gap"):
                    cdc.apply_checkpointed(db, 3, [("a", 2, None)])
                with self.assertRaisesRegex(ValueError, "Conflicting"):
                    cdc.apply_checkpointed(db, 2, [("b", 1, "temporary"), ("a", 1, "changed")])
                self.assertEqual(cdc.snapshot(db), [("a", "old")])
                self.assertTrue(cdc.apply_checkpointed(db, 2, [("a", 2, None)]))
                self.assertEqual(cdc.snapshot(db), [])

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


    def test_tenant_registration_is_versioned_idempotent_and_scoped(self):
        catalogue = platform.Catalogue({"a": 10, "b": 10})
        request = platform.Request("a", "data", 1, 8, 30)
        self.assertIs(catalogue.register("a", request), catalogue.register("a", request))
        with self.assertRaises(PermissionError):
            catalogue.register("b", request)
        with self.assertRaisesRegex(ValueError, "higher contract version"):
            catalogue.register("a", platform.Request("a", "data", 1, 9, 30))
        with self.assertRaisesRegex(ValueError, "quota"):
            catalogue.register("a", platform.Request("a", "more", 1, 3, 30))
        actual = catalogue.register("a", platform.Request("a", "data", 2, 9, 30))
        peer = catalogue.register("b", platform.Request("b", "data", 1, 9, 30))
        self.assertNotEqual(actual.state_key, peer.state_key)
        self.assertEqual(catalogue.list_products("a"), (actual,))

    def test_first_attempt_freshness_and_volume_ignore_other_tenants(self):
        rows = [
            observe.Run("a", "sales", 0, 12, 100), observe.Run("a", "sales", 60, 90, 5),
            observe.Run("a", "sales", 60, 96, 100), observe.Run("b", "sales", 120, 121, 100),
        ]
        actual = observe.assess([0, 60, 120, 240], rows + rows, "a", "sales", 180, 15, 80)
        self.assertEqual(actual, {"due_runs": 3, "freshness_successes": 1, "volume_successes": 1,
                                  "alerts": [(60, "late"), (60, "low_volume"), (120, "missing")]})

    def test_public_benchmark_verifies_replay_and_citations(self):
        self.assertEqual(local_benchmark.cdc_workload(10, 3)["live_keys"], 8)
        result = local_benchmark.retrieval_workload(3)
        self.assertEqual(result["citations_checked"], 9)
        self.assertEqual(result["strategies"]["lexical"]["recall"], 1.0)
