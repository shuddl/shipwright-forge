# AUDIT — 2026-08-18

- Phase 0 RECONCILE: map-v2 steps 3–6, open-map, fixtures A-M1–A-M5, README
  paragraph [skipped — already done: 190cf31…df9b614]; plus post-prompt work
  the source doc predates: 2.4.0 End-State Contract, 2.4.1 hooks fix +
  questions-default (7800206, 6ae01e6).
- Phase A: [skipped — already done] (see above).
- Phase B: PASS — node --test tests/engine.test.mjs → pass 13 fail 0 (c0ff505).
- Phase C: PASS — audit.sh 8/8 clean exit 0; broken-alias run printed FAIL,
  7 passed · 1 failed; restored clean (24461b7).
- Phase D: PASS — harness transcript written with verbatim command + tag +
  stderr tail on the deadlock fixture's failing run (9931784).
- Phase E: PASS — CHANGELOG, LICENSE, .gitignore, 5 fixture READMEs, D13
  claude.ai note, v2.5.0 (99609fa).
- The two numbers that changed: gate-fail fixture rollup now reads
  **first-pass gate rate 0%** and **rework ratio > 0** — computed from raw
  events and hand-trace-matched, no longer uniformly perfect, which is the point.
