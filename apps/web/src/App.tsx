import { useCallback, useRef, useState } from "react";
import { Upload } from "lucide-react";
import type { CouplingTag } from "@swarmbench/core";
import { ConflictStackedChart } from "./components/ConflictStackedChart";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ExportMenu } from "./components/ExportMenu";
import { FilterBar } from "./components/FilterBar";
import { HeroSection } from "./components/HeroSection";
import { LeaderboardTable } from "./components/LeaderboardTable";
import { MethodologyView } from "./components/MethodologyView";
import { PairedDumbbellChart } from "./components/PairedDumbbellChart";
import { ParetoScatterChart } from "./components/ParetoScatterChart";
import { ProvenanceBanner } from "./components/ProvenanceBanner";
import { TaskDrilldownDrawer } from "./components/TaskDrilldownDrawer";
import { TaskMatrixTable } from "./components/TaskMatrixTable";
import { TopNav } from "./components/TopNav";
import { UnderpoweredNotice } from "./components/UnderpoweredNotice";
import { useBenchmarkState } from "./state/useBenchmarkState";
import { applyAndPersistTheme, readInitialTheme, type ThemeMode } from "./utils/theme";

function DashboardApp() {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const emptyFileInputRef = useRef<HTMLInputElement | null>(null);
  const leaderboardAnchorRef = useRef<HTMLDivElement | null>(null);

  const state = useBenchmarkState();

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "light" ? "dark" : "light";
      applyAndPersistTheme(next);
      return next;
    });
  }, []);

  const handleSelectCouplingAndScroll = useCallback(
    (tag: CouplingTag) => {
      state.setCouplingFilter(tag);
      state.setActiveView("results");
      window.setTimeout(() => {
        leaderboardAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 20);
    },
    [state],
  );

  const handleOpenTask = useCallback(
    (taskId: string, triggerEl: HTMLElement | null) => {
      lastTriggerRef.current = triggerEl;
      state.setSelectedTaskId(taskId);
    },
    [state],
  );

  const handleCloseDrawer = useCallback(() => {
    state.setSelectedTaskId(null);
    const el = lastTriggerRef.current;
    if (el && typeof el.focus === "function") {
      window.setTimeout(() => el.focus(), 0);
    }
  }, [state]);

  const handleSelectConfig = useCallback(
    (configId: string) => {
      if (configId === state.result.suite.baselineConfigId) {
        return;
      }
      state.setSelectedComparatorId(configId);
    },
    [state],
  );

  const maxDiscordant =
    state.activeAggregates.comparisonsVsBaseline.length > 0
      ? Math.max(
          ...state.activeAggregates.comparisonsVsBaseline.map((c) => c.mcnemar.discordantPairs),
        )
      : null;

  const scopeLabel =
    state.couplingFilter === "all" ? "overall suite" : `coupling: ${state.couplingFilter}`;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <TopNav
        activeView={state.activeView}
        onChangeView={state.setActiveView}
        theme={theme}
        onToggleTheme={toggleTheme}
        exportMenu={
          <ExportMenu
            activeResult={state.activeResult}
            fullResult={state.result}
            isFilteredView={state.hasActiveFilters}
            isSyntheticActive={state.showSyntheticBanner}
            disabled={state.isEmpiricalEmpty}
          />
        }
      />

      {state.showSyntheticBanner && (
        <ProvenanceBanner
          seed={state.result.syntheticNotice?.seed ?? state.result.manifest.seed}
          label={state.result.syntheticNotice?.syntheticLabel}
          onSwitchEmpirical={() => state.setIncludeSynthetic(false)}
        />
      )}

      <main id="main-content" className="main-content">
        <div className="container">
          {state.activeView === "methodology" ? (
            <MethodologyView />
          ) : (
            <>
              <HeroSection
                aggregates={state.isEmpiricalEmpty ? null : state.activeAggregates}
                baselineConfigId={state.result.suite.baselineConfigId}
                selectedComparatorId={state.selectedComparatorId}
                isSynthetic={state.showSyntheticBanner}
                onSelectCoupling={handleSelectCouplingAndScroll}
              />

              <FilterBar
                couplingFilter={state.couplingFilter}
                onChangeCoupling={state.setCouplingFilter}
                fairnessMode={state.result.suite.fairnessMode}
                includeSynthetic={state.includeSynthetic}
                onChangeIncludeSynthetic={state.setIncludeSynthetic}
                searchQuery={state.searchQuery}
                onChangeSearch={state.setSearchQuery}
                loadedFileName={state.loadedFileName}
                uploadError={state.uploadError}
                onDismissUploadError={state.clearUploadError}
                onLoadFile={(file) => void state.loadResultFile(file)}
                onReset={state.resetFilters}
                hasActiveFilters={state.hasActiveFilters}
              />

              {state.isEmpiricalEmpty ? (
                <section className="empty-state" aria-labelledby="empty-empirical-title">
                  <h2 id="empty-empirical-title">Empirical Only — No Empirical Run Loaded</h2>
                  <p>
                    No empirical run loaded. Synthetic demo runs are excluded in Empirical Only
                    mode. Load a <span className="mono">result.json</span> produced by{" "}
                    <span className="mono">swarmbench run</span> or switch back to Include
                    Synthetic Demo.
                  </p>
                  <div className="cli-box" style={{ marginBottom: 12 }}>
                    <pre className="cli-code">
                      <code>
                        <span className="cli-prompt" aria-hidden="true">
                          $
                        </span>
                        node packages/cli/dist/index.js init my-eval
                      </code>
                    </pre>
                  </div>
                  <div className="empty-state-actions">
                    <input
                      ref={emptyFileInputRef}
                      type="file"
                      accept=".json,application/json"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void state.loadResultFile(file);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => emptyFileInputRef.current?.click()}
                    >
                      <Upload size={14} aria-hidden="true" />
                      Load local result.json
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => state.setIncludeSynthetic(true)}
                    >
                      Include Synthetic Demo
                    </button>
                  </div>
                </section>
              ) : (
                <>
                  <div ref={leaderboardAnchorRef}>
                    {state.activeAggregates.underpowered && (
                      <UnderpoweredNotice
                        taskCount={state.activeAggregates.totalTasks}
                        maxDiscordantPairs={maxDiscordant}
                        reasons={state.activeAggregates.underpoweredReasons}
                        scopeLabel={scopeLabel}
                      />
                    )}

                    <LeaderboardTable
                      configs={state.activeAggregates.byConfig}
                      comparisons={state.activeAggregates.comparisonsVsBaseline}
                      baselineConfigId={state.result.suite.baselineConfigId}
                      selectedConfigId={state.selectedComparatorId}
                      onSelectConfig={handleSelectConfig}
                    />
                  </div>

                  <section className="section-block" aria-labelledby="figures-heading">
                    <div className="section-header">
                      <h2 id="figures-heading" className="section-title">
                        Trade-Off &amp; Conflict Figures
                      </h2>
                      <span className="section-meta">
                        Custom inline SVG figures with CVD-safe shapes and hatch patterns.
                      </span>
                    </div>

                    <ParetoScatterChart
                      aggregates={state.activeAggregates}
                      configs={state.activeAggregates.byConfig}
                      baselineConfigId={state.result.suite.baselineConfigId}
                      activeCoupling={state.couplingFilter}
                      selectedConfigId={state.selectedComparatorId}
                      onSelectCoupling={handleSelectCouplingAndScroll}
                    />

                    <div className="charts-grid-2">
                      <PairedDumbbellChart
                        aggregates={state.activeAggregates}
                        baselineConfigId={state.result.suite.baselineConfigId}
                        comparatorConfigId={state.selectedComparatorId}
                        activeCoupling={state.couplingFilter}
                      />
                      <ConflictStackedChart
                        configs={state.activeAggregates.byConfig}
                        trials={state.filteredTrials}
                      />
                    </div>
                  </section>

                  <TaskMatrixTable
                    tasks={state.filteredTasks}
                    configs={state.result.configs}
                    trials={state.filteredTrials}
                    baselineConfigId={state.result.suite.baselineConfigId}
                    selectedComparatorId={state.selectedComparatorId}
                    selectedTaskId={state.selectedTaskId}
                    onSelectTask={handleOpenTask}
                  />
                </>
              )}
            </>
          )}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <span className="mono" style={{ fontWeight: 600, color: "var(--ink-primary)" }}>
              swarmbench
            </span>{" "}
            · Apache-2.0 ·{" "}
            <a href="https://github.com/vitronium/swarmbench" target="_blank" rel="noopener noreferrer">
              github.com/vitronium/swarmbench
            </a>
          </div>
          <div>
            Distinct from{" "}
            <a href="https://github.com/ying1973/SwarmBench" target="_blank" rel="noopener noreferrer">
              ying1973/SwarmBench
            </a>{" "}
            and{" "}
            <a href="https://github.com/x66ccff/swarmbench" target="_blank" rel="noopener noreferrer">
              x66ccff/swarmbench
            </a>
            . Zero external fonts or telemetry; files stay in browser memory.
          </div>
        </div>
      </footer>

      {state.selectedTaskId && !state.isEmpiricalEmpty && (
        <TaskDrilldownDrawer
          result={state.activeResult}
          taskId={state.selectedTaskId}
          baselineConfigId={state.result.suite.baselineConfigId}
          selectedComparatorId={state.selectedComparatorId}
          onChangeComparator={(id) => state.setSelectedComparatorId(id)}
          onClose={handleCloseDrawer}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <DashboardApp />
    </ErrorBoundary>
  );
}
