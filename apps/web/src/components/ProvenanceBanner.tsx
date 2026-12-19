import { AlertTriangle } from "lucide-react";
import { SYNTHETIC_LABEL } from "@swarmbench/core";

interface ProvenanceBannerProps {
  seed: number;
  label?: string;
  onSwitchEmpirical: () => void;
}

export function ProvenanceBanner({
  seed,
  label = SYNTHETIC_LABEL,
  onSwitchEmpirical,
}: ProvenanceBannerProps) {
  return (
    <div className="provenance-banner" role="region" aria-label="Synthetic data provenance notice">
      <div className="provenance-banner-inner">
        <div className="provenance-banner-copy">
          <AlertTriangle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span className="provenance-banner-strong">{label}.</span>
          <span>
            Displaying synthetic paired runs (seed <span className="mono">{seed}</span>). Switch to
            Empirical Only to exclude synthetic runs.
          </span>
        </div>
        <button
          type="button"
          className="provenance-action-btn"
          onClick={onSwitchEmpirical}
        >
          Switch to Empirical Only
        </button>
      </div>
    </div>
  );
}
