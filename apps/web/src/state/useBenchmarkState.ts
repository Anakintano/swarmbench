import { useCallback, useMemo, useState } from "react";
import {
  aggregateSuite,
  BenchmarkResultSchema,
  SYNTHETIC_LABEL,
  type BenchmarkResult,
  type CouplingTag,
  type SuiteAggregateStats,
} from "@swarmbench/core";
import { loadDemoSuite } from "../data/loadDemo";
import type { AppView } from "../components/TopNav";

export interface BenchmarkState {
  result: BenchmarkResult;
  activeResult: BenchmarkResult;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  couplingFilter: CouplingTag | "all";
  setCouplingFilter: (tag: CouplingTag | "all") => void;
  includeSynthetic: boolean;
  setIncludeSynthetic: (include: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedComparatorId: string | null;
  setSelectedComparatorId: (configId: string | null) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (taskId: string | null) => void;
  loadedFileName: string | null;
  uploadError: string | null;
  clearUploadError: () => void;
  loadResultFile: (file: File) => Promise<void>;
  resetFilters: () => void;
  hasActiveFilters: boolean;
  filteredTasks: BenchmarkResult["tasks"];
  filteredTrials: BenchmarkResult["trials"];
  activeAggregates: SuiteAggregateStats;
  showSyntheticBanner: boolean;
  isEmpiricalEmpty: boolean;
}

export function useBenchmarkState(): BenchmarkState {
  const [result, setResult] = useState<BenchmarkResult>(() => loadDemoSuite());
  const [loadedFileName, setLoadedFileName] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<AppView>("results");
  const [couplingFilter, setCouplingFilter] = useState<CouplingTag | "all">("all");
  const [includeSynthetic, setIncludeSynthetic] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedComparatorId, setSelectedComparatorId] = useState<string | null>(
    () => result.configs.find((c) => c.id !== result.suite.baselineConfigId)?.id ?? null,
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTasks = useMemo(() => {
    return result.tasks.filter((task) => {
      if (couplingFilter !== "all" && task.coupling !== couplingFilter) {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const hay = `${task.id} ${task.title} ${task.repoId} ${task.language} ${task.coupling}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
  }, [result.tasks, couplingFilter, normalizedQuery]);

  const filteredTrials = useMemo(() => {
    const taskIds = new Set(filteredTasks.map((t) => t.id));
    return result.trials.filter((trial) => {
      if (!includeSynthetic && trial.provenance === "synthetic") {
        return false;
      }
      return taskIds.has(trial.taskId);
    });
  }, [result.trials, filteredTasks, includeSynthetic]);

  const isUnfilteredView =
    couplingFilter === "all" &&
    normalizedQuery.length === 0 &&
    (includeSynthetic || !result.trials.some((t) => t.provenance === "synthetic"));

  const activeAggregates = useMemo<SuiteAggregateStats>(() => {
    if (isUnfilteredView) {
      return result.aggregates;
    }
    return aggregateSuite(
      {
        configs: result.configs,
        tasks: filteredTasks,
        trials: filteredTrials,
        baselineConfigId: result.suite.baselineConfigId,
      },
      {
        empiricalOnly: !includeSynthetic,
        couplingFilter,
        seed: result.manifest.seed,
        bootstrapIterations: result.manifest.bootstrapIterations,
      },
    );
  }, [isUnfilteredView, result, filteredTasks, filteredTrials, includeSynthetic, couplingFilter]);

  const hasSyntheticInLoaded =
    result.provenance === "synthetic" ||
    result.syntheticNotice !== null ||
    result.trials.some((t) => t.provenance === "synthetic");

  const isEmpiricalEmpty = !includeSynthetic && filteredTrials.length === 0;

  // Always show non-dismissible amber banner whenever synthetic records are active in the view
  const showSyntheticBanner =
    activeAggregates.includesSynthetic ||
    (includeSynthetic && hasSyntheticInLoaded && filteredTrials.some((t) => t.provenance === "synthetic"));

  // Build active result snapshot for exports — unconditionally preserving syntheticNotice if synthetic
  const activeResult = useMemo<BenchmarkResult>(() => {
    if (isUnfilteredView) {
      return result;
    }
    const taskIds = new Set(filteredTasks.map((t) => t.id));
    const activePairedTasks = result.pairedTasks.filter((pt) => taskIds.has(pt.taskId));
    const containsSynthetic = activeAggregates.includesSynthetic || showSyntheticBanner;
    const preservedSyntheticNotice = containsSynthetic
      ? result.syntheticNotice ?? {
          isSynthetic: true as const,
          syntheticLabel: SYNTHETIC_LABEL,
          generatorVersion: "1.0.0",
          seed: result.manifest.seed,
          assumptions: ["Active view contains synthetic trial records."],
        }
      : null;

    return {
      ...result,
      provenance: containsSynthetic ? "synthetic" : result.provenance,
      syntheticNotice: preservedSyntheticNotice,
      tasks: filteredTasks,
      trials: filteredTrials,
      pairedTasks: activePairedTasks,
      aggregates: activeAggregates,
    };
  }, [isUnfilteredView, result, filteredTasks, filteredTrials, activeAggregates, showSyntheticBanner]);

  const loadResultFile = useCallback(async (file: File) => {
    setUploadError(null);
    let rawText: string;
    try {
      rawText = await file.text();
    } catch {
      setUploadError(`Could not read "${file.name}".`);
      return;
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid JSON syntax";
      setUploadError(`Failed to parse "${file.name}" as JSON: ${msg}`);
      return;
    }

    const validated = BenchmarkResultSchema.safeParse(parsedJson);
    if (!validated.success) {
      const issues = validated.error.issues
        .slice(0, 2)
        .map((i) => `${i.path.length > 0 ? i.path.join(".") : "<root>"}: ${i.message}`)
        .join("; ");
      setUploadError(`Schema validation failed for "${file.name}" (${issues}).`);
      return;
    }

    const data = validated.data;
    setResult(data);
    setLoadedFileName(file.name);
    setCouplingFilter("all");
    setSearchQuery("");
    setSelectedTaskId(null);
    setIncludeSynthetic(
      data.provenance === "synthetic" || data.trials.some((t) => t.provenance === "synthetic"),
    );
    const firstMulti = data.configs.find((c) => c.id !== data.suite.baselineConfigId)?.id ?? null;
    setSelectedComparatorId(firstMulti);
  }, []);

  const resetFilters = useCallback(() => {
    setCouplingFilter("all");
    setSearchQuery("");
    setSelectedTaskId(null);
  }, []);

  const clearUploadError = useCallback(() => {
    setUploadError(null);
  }, []);

  const hasActiveFilters = couplingFilter !== "all" || normalizedQuery.length > 0;

  return {
    result,
    activeResult,
    activeView,
    setActiveView,
    couplingFilter,
    setCouplingFilter,
    includeSynthetic,
    setIncludeSynthetic,
    searchQuery,
    setSearchQuery,
    selectedComparatorId,
    setSelectedComparatorId,
    selectedTaskId,
    setSelectedTaskId,
    loadedFileName,
    uploadError,
    clearUploadError,
    loadResultFile,
    resetFilters,
    hasActiveFilters,
    filteredTasks,
    filteredTrials,
    activeAggregates,
    showSyntheticBanner,
    isEmpiricalEmpty,
  };
}
