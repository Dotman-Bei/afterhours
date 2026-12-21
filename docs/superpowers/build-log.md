# Build log (Step 2 orchestrator)

One row per landed task. Gate re-run by the orchestrator before every commit; scope-checked against the manifest `files`.
Routing: per-spawn `model` + `effort` on `general-purpose` (the `.claude/agents/executor-*` variants load only in a fresh session; degraded: variant tool set not enforced, the prompt forbids spawning).

| Task | Commit | Requested tier | Resolved model | Dispatched effort | Note |
|---|---|---|---|---|---|
| client:1 | a3bbb21 | fast | claude-haiku-5-5 | low | gate re-run: Test Files 2 passed (2); all files verbatim from plan (LICENSE fetched per Step 4) |
| contracts:1 | 0cc26fe | fast | claude-haiku-5-5 | low | gate re-run: test result ok, 2 passed; all files verbatim; soroban-sdk 30.0.0 locked |
| client:2 | 4846f29 | standard | claude-sonnet-5-5 | high | worktree build; gate re-run on main: Test Files 3 passed (3), 14 tests; all files verbatim |
| frontend-data:1 | 37af1ff | fast | claude-haiku-5-5 | low | retry 1 (executor-miss: undeclared file:.. dep removed, lock regenerated); gate re-run: 2 passed + base-path True; attempt 1 skipped fail-first (scaffold) |
| client:3 | ae26f82 | standard | claude-sonnet-5-5 | high | worktree build; gate re-run on main: 2 passed, 10 tests; verbatim |
| client:5 | 5e121d5 | standard | claude-sonnet-5-5 | high | worktree build; gate re-run on main: 2 passed, 9 tests; verbatim |
| client:4 | c7cf164 | standard | claude-sonnet-5-5 | high | worktree build; gate re-run on main: 2 passed, 15 tests; verbatim; executor skipped fail-first |
| client:6 | 51e9109 | standard | claude-sonnet-5-5 | high | worktree build; gate re-run on main: 2 passed, 7 tests; verbatim; fail-first observed |
