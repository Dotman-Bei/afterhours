# Build log (Step 2 orchestrator)

One row per landed task. Gate re-run by the orchestrator before every commit; scope-checked against the manifest `files`.
Routing: per-spawn `model` + `effort` on `general-purpose` (the `.claude/agents/executor-*` variants load only in a fresh session; degraded: variant tool set not enforced, the prompt forbids spawning).

| Task | Commit | Requested tier | Resolved model | Dispatched effort | Note |
|---|---|---|---|---|---|
| client:1 | a3bbb21 | fast | claude-haiku-5-5 | low | gate re-run: Test Files 2 passed (2); all files verbatim from plan (LICENSE fetched per Step 4) |
| contracts:1 | 0cc26fe | fast | claude-haiku-5-5 | low | gate re-run: test result ok, 2 passed; all files verbatim; soroban-sdk 30.0.0 locked |
