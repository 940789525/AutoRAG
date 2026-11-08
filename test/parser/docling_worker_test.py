"""The optional timing observer must preserve parser errors and emit no text."""
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location(
    "docling_worker", Path(__file__).resolve().parents[2] / "src/parser/docling-worker.py")
worker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(worker)


class TimingTests(unittest.TestCase):
    def test_stage_success_and_failure(self):
        with tempfile.TemporaryDirectory() as root:
            target = Path(root) / "timings.jsonl"
            with patch.dict(os.environ, {"AUTORAG_DOCLING_TIMING_LOG": str(target)}):
                with worker.timed_stage("example.pdf", "verify_models"):
                    pass
                with self.assertRaisesRegex(ValueError, "failure sentinel"):
                    with worker.timed_stage("example.pdf", "convert_and_export"):
                        raise ValueError("failure sentinel")
            rows = [json.loads(line) for line in target.read_text().splitlines()]
            self.assertEqual([row["state"] for row in rows], ["start", "end", "start", "error"])
            self.assertGreaterEqual(rows[1]["durationMs"], 0)
            self.assertEqual(rows[-1]["error"], "failure sentinel")
            self.assertTrue(all("text" not in row for row in rows))

    def test_disabled_or_unwritable_log_does_not_change_operation(self):
        with patch.dict(os.environ, {"AUTORAG_DOCLING_TIMING_LOG": ""}):
            with worker.timed_stage("example.pdf", "convert_and_export"):
                pass
        with tempfile.TemporaryDirectory() as root:
            with patch.dict(os.environ, {"AUTORAG_DOCLING_TIMING_LOG": root}):
                with worker.timed_stage("example.pdf", "convert_and_export"):
                    pass


if __name__ == "__main__":
    unittest.main()
