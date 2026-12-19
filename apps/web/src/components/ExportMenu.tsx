import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, FileJson } from "lucide-react";
import {
  renderHtmlReport,
  renderMarkdownReport,
  type BenchmarkResult,
} from "@swarmbench/core";

interface ExportMenuProps {
  activeResult: BenchmarkResult;
  fullResult: BenchmarkResult;
  isFilteredView: boolean;
  isSyntheticActive: boolean;
  disabled?: boolean;
}

function triggerBlobDownload(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportMenu({
  activeResult,
  fullResult,
  isFilteredView,
  isSyntheticActive,
  disabled = false,
}: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const stem = `${activeResult.suite.id}${isSyntheticActive ? "-synthetic" : ""}`;

  const handleDownloadHtml = () => {
    const html = renderHtmlReport(activeResult);
    triggerBlobDownload(html, "text/html;charset=utf-8", `${stem}.report.html`);
    setOpen(false);
  };

  const handleDownloadMarkdown = () => {
    const md = renderMarkdownReport(activeResult);
    triggerBlobDownload(md, "text/markdown;charset=utf-8", `${stem}.report.md`);
    setOpen(false);
  };

  const handleDownloadJson = () => {
    const json = JSON.stringify(fullResult, null, 2);
    const fullStem = `${fullResult.suite.id}${fullResult.provenance === "synthetic" ? "-synthetic" : ""}`;
    triggerBlobDownload(json, "application/json;charset=utf-8", `${fullStem}.result.json`);
    setOpen(false);
  };

  return (
    <div className="menu-wrap" ref={wrapRef}>
      <button
        type="button"
        className="btn btn-sm"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Download size={14} aria-hidden="true" />
        <span>Export</span>
        <ChevronDown size={13} aria-hidden="true" />
      </button>

      {open && (
        <div className="menu-dropdown" role="menu" aria-label="Export reports">
          <button type="button" className="menu-item" role="menuitem" onClick={handleDownloadHtml}>
            <span>Download HTML</span>
            <span className="menu-item-meta">.html</span>
          </button>
          <button type="button" className="menu-item" role="menuitem" onClick={handleDownloadMarkdown}>
            <span>Download Markdown</span>
            <span className="menu-item-meta">.md</span>
          </button>
          <button type="button" className="menu-item" role="menuitem" onClick={handleDownloadJson}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <FileJson size={13} aria-hidden="true" />
              Download Full result.json
            </span>
            <span className="menu-item-meta">.json</span>
          </button>
          {isFilteredView && (
            <div className="menu-note" style={{ color: "var(--ink-muted)" }} role="note">
              HTML/Markdown export the active filtered slice; result.json keeps full manifest integrity.
            </div>
          )}
          {isSyntheticActive && (
            <div className="menu-note" role="note">
              Exports retain synthetic provenance banner and metadata.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
