# Contributing to swarmbench

Thank you for contributing. `swarmbench` focuses on reproducible, falsifiable
single-agent vs multi-agent coding evaluations, so review standards prioritize
correctness, provenance clarity, and offline testability.

## Local Setup

Requirements:

- Node.js `>= 22.0.0` (CI runs Node 24)
- Git `>= 2.38` (required for `git merge-tree --write-tree -z`)

```bash
npm install
npm run build
npm run verify
```

On Windows, if `git` is installed outside `PATH` (for example
`C:\Program Files\Git\cmd\git.exe`), set `SWARMBENCH_GIT_BIN` or pass
`--git-bin` to `swarmbench run`.

## Workspace Commands

| Command | Purpose |
| :--- | :--- |
| `npm run build` | Builds `@swarmbench/core`, `@swarmbench/cli`, then `@swarmbench/web`. |
| `npm run typecheck` | Runs strict `tsc --noEmit` across all workspaces. |
| `npm test` | Runs unit, statistical, security, and integration tests via Vitest. |
| `npm run test:security` | Runs `tests/security` only (injection, traversal, YAML DoS, XSS, env scrub). |
| `npm run schema:emit` | Regenerates Draft 2020-12 JSON Schemas into `schemas/*.schema.json`. |
| `npm run schema:check` | Fails if committed schemas drift from Zod definitions. |
| `npm run demo:emit` | Deterministically regenerates `data/demo/synthetic-suite.json`. |
| `npm run demo:check` | Fails if committed synthetic demo JSON drifts from the generator. |
| `npm run verify` | Runs `build`, `typecheck`, `schema:check`, `demo:check`, and `test`. |
| `npm run dev:web` | Starts the Vite dev server for `apps/web`. |

## Submitting Benchmark Tasks

New YAML tasks belong under `tasks/` and must satisfy `schemas/task.schema.json`.

Required checklist for task PRs:

1. **Exact base commit:** Pin a 7-40 character hex SHA in `baseCommit`.
2. **Coupling tag:** Choose one of `disjoint`, `shared-interface`, `hotspot`,
   `refactor`, or `read-heavy-audit`, and justify it briefly in the PR.
3. **Deterministic verifier:** Specify `command` and explicit `args` (no shell
   strings), `timeoutSec`, and `expectedExitCode`. Keep `envAllowlist` empty
   unless strictly required.
4. **Fairness disclosure:** State which `fairnessMode` (`budget-matched`,
   `unconstrained`, or `oracle-decomposition`) applies. If `subtasks` are
   provided, note whether they are advisory hints for `oracle-decomposition`.
5. **Repo cluster key:** Set `repoId` accurately so repo-cluster bootstrap
   resampling treats tasks from the same repository as correlated.
6. **Validation:** Run:
   ```bash
   node packages/cli/dist/index.js validate tasks/<your-task>.yaml --kind task
   ```

## Data Integrity & Provenance Rules

- Never fabricate empirical measurements or mix synthetic runs into empirical
  aggregates.
- Any generated demo dataset must keep `provenance: "synthetic"` and a non-null
  `syntheticNotice`.
- Never hand-edit `data/demo/synthetic-suite.json` or `schemas/*.schema.json`;
  regenerate them with `npm run demo:emit` and `npm run schema:emit`.
- Do not introduce invented or fallback prices for unlisted models. Unknown
  pricing must remain `costUsd: null` with `costProvenance: "unknown"`.

## Code & Security Expectations

- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `ci:`).
- Keep `packages/core/src/index.ts` free of `node:*` imports so `apps/web`
  bundles without polyfills.
- Never use `shell: true`, `exec`, or interpolated command strings. Pass binary
  and argv arrays directly to `spawn`.
- Never use `dangerouslySetInnerHTML` or unescaped HTML/XML/JSON-script
  interpolation.
- Avoid adding npm dependencies without justification; stats, SVG charts, and
  exporters are intentionally zero-dependency.
- Before opening a PR, run `npm run verify` and include the exact command
  output summary in the PR template.
