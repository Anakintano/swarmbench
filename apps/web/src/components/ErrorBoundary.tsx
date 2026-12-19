import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error details stay local; no external telemetry is sent.
  }

  private handleReset = (): void => {
    this.setState({ error: null });
  };

  override render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="container">
          <div className="error-card" role="alert">
            <h1 style={{ fontSize: 18, margin: "0 0 8px", display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={16} aria-hidden="true" />
              Rendering error in dashboard
            </h1>
            <p style={{ margin: "0 0 12px", color: "var(--ink-secondary)", fontSize: 13 }}>
              The current dataset or view encountered an unexpected client-side error. Your data was not uploaded anywhere.
            </p>
            <pre
              className="mono"
              style={{
                margin: "0 0 16px",
                padding: 10,
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-sm)",
                fontSize: 12,
                overflowX: "auto",
              }}
            >
              {this.state.error.message}
            </pre>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn" onClick={this.handleReset}>
                <RotateCcw size={14} aria-hidden="true" />
                Retry render
              </button>
              <button type="button" className="btn" onClick={() => window.location.reload()}>
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
