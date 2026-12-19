## Summary

<!-- Describe what this change does and why. -->

## Change Type

- [ ] Code change (`packages/core`, `packages/cli`, `apps/web`)
- [ ] Benchmark task or fixture (`tasks/`, `fixtures/`)
- [ ] Documentation / governance / CI
- [ ] Tests (`tests/unit`, `tests/security`, `tests/integration`)

## Verification

Paste the summary of local verification commands run:

- [ ] `npm run build`
- [ ] `npm run typecheck`
- [ ] `npm run schema:check`
- [ ] `npm run demo:check`
- [ ] `npm test`

## Checklist

- [ ] No fabricated metrics or unattributed synthetic data mixed into empirical aggregates.
- [ ] Generated files (`schemas/*.schema.json`, `data/demo/synthetic-suite.json`) were emitted via CLI, not hand-edited.
- [ ] `packages/core/src/index.ts` remains free of `node:*` imports.
- [ ] No `shell: true`, `exec`, unescaped HTML/XML/JSON-script output, or secret env leaks introduced.
- [ ] If adding a task YAML, exact `baseCommit`, `coupling` tag, `repoId`, deterministic `verifier`, and `fairnessMode` disclosures are included.
