# Docling deadlines and local timing diagnostics

Docling's default per-file outer deadline is 120,000 ms. Set the existing
`parserOptions.fileTimeoutMs` to extend it for large documents. For example,
900,000 ms permits 15 minutes including worker startup and IPC. The worker's
conversion budget is 890 seconds in that case; the default remains 110 seconds.
Small deadlines retain at least one second of headroom when possible. Both
limits are per file, not per corpus; cancellation still terminates the worker.

Set `AUTORAG_DOCLING_TIMING_LOG` to an explicit writable local JSONL path to
record model verification, converter initialization, conversion/export and
Docling's native stage timings. This opt-in observer does not change OCR or table
settings. Log failures are reported on stderr without failing parsing. Logs
contain filenames, timing metadata and underlying errors, and should be kept
with private diagnostics. They do not intentionally include document bodies.

`docling_pipeline` records include native timing scopes, counts, sample durations
(in seconds) and start timestamps. These stages can overlap or nest: do not add
them to derive wall time. Native timing results are available only after the
conversion returns; a killed worker can leave a start without an end. Missing
samples are not zero-duration work. Initialization timings are per worker and
usually occur only on its first file. Initialization of actual pipeline models
may additionally occur during the first conversion.

The index already records `prepare`, `chunk`, `lexical`, `cache`, `embed`,
`write` and `maintain` events. Keep those events and parser timings together.
An index report can repeat historical parse durations, so its `parse` field is
not necessarily work performed during the current index call. Use independently
measured parse and index wall times for elapsed-time comparisons.

Longer deadlines do not repair overlapping table cells or empty OCR results.
Successful parsing and indexing also do not establish factual extraction quality.
