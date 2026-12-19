export function MethodologyView() {
  return (
    <article className="methodology-layout" aria-labelledby="methodology-heading">
      <header className="prose-section">
        <p className="hero-eyebrow">Specification &amp; Statistical Methods</p>
        <h1 id="methodology-heading">Methodology, Reproducibility &amp; Limitations</h1>
        <p>
          <code>swarmbench</code> evaluates whether adding parallel or coordinated coding agents
          improves software engineering outcomes relative to a single-agent baseline on identical
          base commits, worktree isolation, and deterministic post-merge verification. It
          deliberately avoids any single composite &ldquo;Swarm Score&rdquo; because pass rate,
          wall-clock speedup, token cost, and conflict modes trade off differently by task coupling.
        </p>
      </header>

      <section className="prose-section-wide" aria-labelledby="fairness-heading">
        <h2 id="fairness-heading">Fairness Modes</h2>
        <div className="table-frame methodology-table-wrap">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col" style={{ width: "22%" }}>Mode</th>
                  <th scope="col" style={{ width: "39%" }}>Budget / Prompt Rule</th>
                  <th scope="col" style={{ width: "39%" }}>Interpretation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono">budget-matched</td>
                  <td>Shared total token or wall-clock cap across single and N-agent runs.</td>
                  <td>Tests whether coordination yields better output per unit compute.</td>
                </tr>
                <tr>
                  <td className="mono">unconstrained</td>
                  <td>No cross-config cap; records raw token multiplier and cost ratio.</td>
                  <td>Maps the upper-bound accuracy vs cost/latency Pareto frontier.</td>
                </tr>
                <tr>
                  <td className="mono">oracle-decomposition</td>
                  <td>Task YAML supplies pre-written subtask splits and advisory target paths.</td>
                  <td>Isolates execution/merge overhead from task-planning quality.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="prose-section" aria-labelledby="stats-heading">
        <h2 id="stats-heading">Statistical Definitions</h2>
        <ul>
          <li>
            <strong>Wilson 95% Score Interval:</strong> Used for every pass rate instead of the Wald
            interval (<span className="formula-box">z = 1.959964</span>), clamped to{" "}
            <code>[0, 1]</code>.
          </li>
          <li>
            <strong>Exact McNemar Test &amp; Mid-p:</strong> Computed on task-level paired majority
            outcomes <span className="formula-box">(b = single-only, c = multi-only)</span> using
            log-space binomial PMFs to avoid factorial overflow. Both two-sided exact p-values and
            Lancaster mid-p values are reported (Fagerland et al., 2013).
          </li>
          <li>
            <strong>Paired / Repo-Cluster Bootstrap:</strong> Uses deterministic{" "}
            <code>mulberry32(seed)</code> resampling (default <code>B = 10,000</code>). Whenever
            unique <code>repoId</code> count is smaller than task count, resampling occurs by
            repository cluster to preserve intra-repo correlation (Miller, 2024).
          </li>
          <li>
            <strong>Wilcoxon Signed-Rank (Pratt):</strong> Compares paired end-to-end wall-clock
            differences with Pratt zero handling, using exact sign permutations for{" "}
            <code>n_eff &le; 20</code> and tie-corrected normal approximation above.
          </li>
          <li>
            <strong>pass@k vs pass^k:</strong> Product-form overflow-safe estimators for capability
            (<code>pass@k</code>, Chen et al., 2021) and multi-trial consistency (
            <code>pass^k</code>, Yao et al., 2024).
          </li>
          <li>
            <strong>Underpowered Rule:</strong> A slice is flagged{" "}
            <code>underpowered: true</code> whenever <code>pairedTaskCount &lt; 20</code> or{" "}
            <code>discordantPairs &lt; 10</code>. Underpowered slices default to{" "}
            <code>inconclusive</code> when confidence intervals cross zero without unambiguous
            dominance.
          </li>
          <li>
            <strong>Unknown Cost Guard:</strong> Cost-per-resolved-task returns <code>null</code>{" "}
            (<code>N/A</code>) when zero trials resolve or any trial has{" "}
            <code>costProvenance: &quot;unknown&quot;</code>.
          </li>
        </ul>
      </section>

      <section className="prose-section-wide" aria-labelledby="conflict-heading">
        <h2 id="conflict-heading">Merge Conflict Taxonomy &amp; Semantic Breaks</h2>
        <p>
          Each worker runs inside a detached git worktree created from <code>baseCommit</code> with
          hooks disabled. Branches are evaluated non-destructively via{" "}
          <span className="formula-box">
            git merge-tree --write-tree -z --name-only --messages
          </span>{" "}
          both pairwise (for exact branch attribution) and sequentially chained (for overall merge
          status).
        </p>
        <div className="table-frame methodology-table-wrap">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col" style={{ width: "24%" }}>Bucket / Field</th>
                  <th scope="col" style={{ width: "76%" }}>Classification Rule</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono">Git Text Conflict</td>
                  <td>
                    <code>mergeTreeExitCode === 1</code> with at least one non-manifest/lockfile file
                    (categories: <code>content</code>, <code>modify/delete</code>,{" "}
                    <code>add/add</code>, <code>rename/delete</code>, <code>rename/rename</code>,{" "}
                    <code>directory/file</code>, <code>other</code>).
                  </td>
                </tr>
                <tr>
                  <td className="mono">manifestLockfileOnly</td>
                  <td>
                    True iff every conflicted file matches a known package manifest or lockfile
                    basename (e.g., <code>package-lock.json</code>, <code>pnpm-lock.yaml</code>,{" "}
                    <code>Cargo.lock</code>, <code>uv.lock</code>, <code>go.sum</code>).
                  </td>
                </tr>
                <tr>
                  <td className="mono">semanticConflict</td>
                  <td>
                    Clean git merge (<code>exitCode === 0</code>), post-merge verifier fails, and
                    at least one worker branch check passed or claimed success.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="prose-section-wide" aria-labelledby="disambig-heading">
        <h2 id="disambig-heading">Project Disambiguation</h2>
        <div className="table-frame methodology-table-wrap">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col" style={{ width: "26%" }}>Project</th>
                  <th scope="col" style={{ width: "48%" }}>Scope</th>
                  <th scope="col" style={{ width: "26%" }}>Reference</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono">vitronium/swarmbench</td>
                  <td>Paired 1-agent vs N-agent coding benchmark on real git worktrees (this app).</td>
                  <td>
                    <a
                      href="https://github.com/vitronium/swarmbench"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="mono">ying1973/SwarmBench</td>
                  <td>Python general LLM orchestrator benchmark (unrelated).</td>
                  <td>
                    <a
                      href="https://github.com/ying1973/SwarmBench"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>{" "}
                    (<code>arXiv:2608.30661</code>)
                  </td>
                </tr>
                <tr>
                  <td className="mono">x66ccff/swarmbench</td>
                  <td>Python 2D-grid swarm dynamics benchmark (unrelated).</td>
                  <td>
                    <a
                      href="https://github.com/x66ccff/swarmbench"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub
                    </a>{" "}
                    (<code>arXiv:2505.04364</code>)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="prose-section" aria-labelledby="refs-heading">
        <h2 id="refs-heading">References</h2>
        <ul>
          <li>
            <strong>CooperBench</strong> (
            <a
              href="https://arxiv.org/abs/2601.13295"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv:2601.13295
            </a>
            ): Multi-agent coding collaboration evaluation.
          </li>
          <li>
            <strong>MAST</strong> (
            <a
              href="https://arxiv.org/abs/2503.13657"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv:2503.13657
            </a>
            ): Multi-agent system failure taxonomy.
          </li>
          <li>
            <strong>Fagerland, Lydersen &amp; Laake (2013)</strong> (
            <a
              href="https://doi.org/10.1186/1471-2288-13-91"
              target="_blank"
              rel="noopener noreferrer"
            >
              DOI:10.1186/1471-2288-13-91
            </a>
            ): The McNemar test for binary matched-pairs data; mid-p and asymptotic versus exact
            conditional tests.
          </li>
          <li>
            <strong>Miller (2024)</strong> (
            <a
              href="https://arxiv.org/abs/2411.00640"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv:2411.00640
            </a>
            ): Adding error bars to evals. A statistical approach to language model evaluations.
          </li>
          <li>
            <strong>Chen et al. (2021)</strong> (
            <a
              href="https://arxiv.org/abs/2107.03374"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv:2107.03374
            </a>
            ): Evaluating Large Language Models Trained on Code (<code>pass@k</code>).
          </li>
          <li>
            <strong>Yao et al. (2024)</strong> (
            <a
              href="https://arxiv.org/abs/2406.12045"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv:2406.12045
            </a>
            ): &tau;-bench reliability over repeated trials (<code>pass^k</code>).
          </li>
          <li>
            <strong>Scaling Agent Systems</strong> (
            <a
              href="https://arxiv.org/abs/2512.08296"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv:2512.08296
            </a>
            ) and <strong>What Do Additional Agents Buy?</strong> (
            <a
              href="https://arxiv.org/abs/2612.28759"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv:2612.28759
            </a>
            ): Empirical analyses of coordination overhead versus task decomposition.
          </li>
        </ul>
      </section>

      <section className="prose-section" aria-labelledby="limits-heading">
        <h2 id="limits-heading">Known Limitations</h2>
        <ul>
          <li>
            <strong>Small-N Default Demo:</strong> The synthetic preview suite contains{" "}
            <code>N = 15</code> tasks across 4 repos (135 trials) solely to exercise the statistics,
            conflict taxonomy, and UI states. It is simulated data, not an empirical measurement of
            any model.
          </li>
          <li>
            <strong>External CLI Non-Determinism:</strong> Real model runs depend on upstream API
            versions, sampling temperature, system prompts, and local tool state. Record{" "}
            <code>manifestHash</code> and <code>contentHash</code> when publishing results.
          </li>
          <li>
            <strong>Client-Side Cost Estimates:</strong> Provider CLIs such as Claude Code report
            estimated USD totals locally (<code>costProvenance: &quot;estimated&quot;</code>).
            Billing invoices remain authoritative.
          </li>
          <li>
            <strong>Windows Line-Ending Sensitivity:</strong> Repositories with{" "}
            <code>core.autocrlf=true</code> may exhibit spurious diff noise; the runner flags{" "}
            <code>crlfWarning</code> in the manifest when detected.
          </li>
        </ul>
      </section>
    </article>
  );
}
