import { AlertTriangle } from "lucide-react";

interface UnderpoweredNoticeProps {
  taskCount: number;
  maxDiscordantPairs: number | null;
  reasons: ("n_lt_20" | "discordant_lt_10")[];
  scopeLabel: string;
}

export function UnderpoweredNotice({
  taskCount,
  maxDiscordantPairs,
  reasons,
  scopeLabel,
}: UnderpoweredNoticeProps) {
  const clauses: string[] = [];
  if (reasons.includes("n_lt_20")) {
    clauses.push(`N = ${taskCount} tasks < 20 threshold`);
  }
  if (reasons.includes("discordant_lt_10") && maxDiscordantPairs !== null) {
    clauses.push(`max discordant pairs = ${maxDiscordantPairs} < 10 threshold`);
  }
  const detail = clauses.length > 0 ? clauses.join("; ") : `N = ${taskCount} tasks`;

  return (
    <div className="underpowered-strip" role="note" aria-label="Statistical power notice">
      <AlertTriangle size={16} className="underpowered-strip-icon" aria-hidden="true" />
      <div>
        <strong>Underpowered slice ({scopeLabel}):</strong>{" "}
        <span className="mono">{detail}</span>. Do not treat point estimates or p-values as
        conclusive; inspect confidence intervals and discordant pair counts.
      </div>
    </div>
  );
}
