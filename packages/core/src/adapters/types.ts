import type {
  AdapterKind,
  AgentConfig,
  AgentRole,
  TaskSpec,
  TokenUsage,
} from "../schema/index.js";

export interface AdapterContext {
  task: TaskSpec;
  agent: AgentConfig;
  role: AgentRole;
  workerIndex: number;
  worktreePath: string;
  prompt: string;
  baseSha: string;
  timeoutMs: number;
  signal: AbortSignal;
}

export interface AdapterOutput {
  exitCode: number | null;
  timedOut: boolean;
  wallClockMs: number;
  usage: TokenUsage;
  branchCheckPassed: boolean | null;
  claimedSuccess: boolean | null;
  rawStdout: string;
  rawStderr: string;
  errorMessage?: string | undefined;
}

export interface AgentAdapter {
  readonly kind: AdapterKind;
  execute(ctx: AdapterContext): Promise<AdapterOutput>;
}
