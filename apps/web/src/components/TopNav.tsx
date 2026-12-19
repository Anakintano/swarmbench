import type { ReactNode } from "react";
import { ExternalLink, Moon, Sun } from "lucide-react";

export type AppView = "results" | "methodology";
export type ThemeMode = "light" | "dark";

interface TopNavProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  exportMenu: ReactNode;
}

export function TopNav({
  activeView,
  onChangeView,
  theme,
  onToggleTheme,
  exportMenu,
}: TopNavProps) {
  return (
    <header className="topnav">
      <div className="container topnav-inner">
        <div className="topnav-left">
          <button
            type="button"
            className="brand"
            onClick={() => onChangeView("results")}
            aria-label="swarmbench home"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <rect x="2.5" y="2.5" width="7.5" height="7.5" stroke="currentColor" strokeWidth="2" />
              <rect x="14" y="2.5" width="7.5" height="7.5" stroke="currentColor" strokeWidth="2" />
              <rect x="2.5" y="14" width="7.5" height="7.5" stroke="currentColor" strokeWidth="2" />
              <rect
                x="14"
                y="14"
                width="7.5"
                height="7.5"
                fill="var(--series-multi-2)"
                stroke="var(--series-multi-2)"
                strokeWidth="2"
              />
            </svg>
            <span>swarmbench</span>
            <span className="version-pill">v0.1.0</span>
          </button>

          <nav className="nav-tabs" role="tablist" aria-label="Primary views">
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "results"}
              className="nav-tab"
              onClick={() => onChangeView("results")}
            >
              Results
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "methodology"}
              className="nav-tab"
              onClick={() => onChangeView("methodology")}
            >
              Methodology
            </button>
          </nav>
        </div>

        <div className="topnav-right">
          {exportMenu}
          <a
            href="https://github.com/vitronium/swarmbench"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
            aria-label="Open vitronium/swarmbench repository on GitHub"
          >
            <span>GitHub</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="btn btn-icon btn-sm"
            onClick={onToggleTheme}
            aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            title={theme === "light" ? "Dark theme" : "Light theme"}
          >
            {theme === "light" ? (
              <Moon size={15} aria-hidden="true" />
            ) : (
              <Sun size={15} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
