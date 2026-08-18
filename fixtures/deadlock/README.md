Dependency cycle fixture: T-001 → T-002 → T-001, plus an always-failing harness.
Proves: dag-check names the cycle and exits 1; verify.sh fails loudly with transcript.
Used by: tests (dag-check, verify-fail).
