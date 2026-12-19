import { useRef, type ChangeEvent } from "react";
import { AlertTriangle, RotateCcw, Upload, X } from "lucide-react";
import { CouplingTagValues, type CouplingTag, type FairnessMode } from "@swarmbench/core";
import { COUPLING_META } from "../utils/labels";

interface FilterBarProps {
  couplingFilter: CouplingTag | "all";
  onChangeCoupling: (tag: CouplingTag | "all") => void;
  fairnessMode: FairnessMode;
  includeSynthetic: boolean;
  onChangeIncludeSynthetic: (include: boolean) => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  loadedFileName: string | null;
  uploadError: string | null;
  onDismissUploadError: () => void;
  onLoadFile: (file: File) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export function FilterBar({
  couplingFilter,
  onChangeCoupling,
  fairnessMode,
  includeSynthetic,
  onChangeIncludeSynthetic,
  searchQuery,
  onChangeSearch,
  loadedFileName,
  uploadError,
  onDismissUploadError,
  onLoadFile,
  onReset,
  hasActiveFilters,
}: FilterBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadFile(file);
    }
    e.target.value = "";
  };

  return (
    <div className="filter-bar" role="region" aria-label="Dataset and slice filters">
      <div className="filter-row">
        <div className="filter-group" role="group" aria-label="Coupling tag filter">
          <span className="filter-label">Coupling</span>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={couplingFilter === "all"}
            onClick={() => onChangeCoupling("all")}
          >
            All
          </button>
          {CouplingTagValues.map((tag) => {
            const meta = COUPLING_META[tag];
            return (
              <button
                key={tag}
                type="button"
                className="chip-btn"
                aria-pressed={couplingFilter === tag}
                onClick={() => onChangeCoupling(tag)}
                title={meta.description}
              >
                <span
                  className="swatch"
                  style={{ backgroundColor: meta.colorVar }}
                  aria-hidden="true"
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        <div className="filter-group">
          <span className="filter-label">Fairness</span>
          <span
            className="tag tag-baseline"
            title="Active suite fairness mode recorded in BenchmarkResult.suite.fairnessMode"
          >
            {fairnessMode}
          </span>
        </div>
      </div>

      <div className="filter-row">
        <div className="filter-group">
          <span className="filter-label">Provenance</span>
          <div className="segmented" role="group" aria-label="Synthetic data inclusion toggle">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={includeSynthetic}
              onClick={() => onChangeIncludeSynthetic(true)}
            >
              Include Synthetic Demo
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={!includeSynthetic}
              onClick={() => onChangeIncludeSynthetic(false)}
            >
              Empirical Only
            </button>
          </div>
          {loadedFileName && (
            <span className="tag" title="Loaded locally in browser memory (never uploaded)">
              file: {loadedFileName}
            </span>
          )}
        </div>

        <div className="filter-group">
          <label htmlFor="task-search-input" className="sr-only">
            Filter tasks by ID, title, repository, or language
          </label>
          <input
            id="task-search-input"
            type="search"
            className="search-input"
            placeholder="Search task, repo, language…"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
          />

          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            aria-label="Load local result.json file"
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => inputRef.current?.click()}
            title="Validate and inspect a local result.json in memory (zero network upload)"
          >
            <Upload size={14} aria-hidden="true" />
            Load result.json
          </button>

          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onReset}
            disabled={!hasActiveFilters}
            title="Reset filters and search"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="inline-error" role="alert">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <AlertTriangle size={14} aria-hidden="true" />
            <span>{uploadError}</span>
          </span>
          <button
            type="button"
            className="btn btn-icon btn-sm btn-ghost"
            onClick={onDismissUploadError}
            aria-label="Dismiss validation error"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
