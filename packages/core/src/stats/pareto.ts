import type { BootstrapInterval, ParetoTag, UnderpoweredReason } from "../schema/index.js";

const PASS_EPS = 0.005; // 0.5 pp
const RATIO_EPS = 0.05; // 5%

export function checkUnderpowered(
  pairedTaskCount: number,
  discordantPairs: number,
): { underpowered: boolean; reasons: UnderpoweredReason[] } {
  const reasons: UnderpoweredReason[] = [];
  if (pairedTaskCount < 20) {
    reasons.push("n_lt_20");
  }
  if (discordantPairs < 10) {
    reasons.push("discordant_lt_10");
  }
  return {
    underpowered: reasons.length > 0,
    reasons,
  };
}

export interface ClassifyParetoInput {
  passRateDelta: number;
  passRateDeltaCI: BootstrapInterval | null;
  costMultiplier: number | null;
  wallClockSpeedup: number | null; // baselineMedian / comparatorMedian (>1 means multi faster)
  underpowered: boolean;
}

/**
 * Classifies Cost/Time/Pass Pareto dominance using ARCHITECTURE.md tolerances:
 * pass eps = 0.005 (0.5 pp), cost/time ratio eps = 0.05 (5%).
 */
export function classifyPareto(input: ClassifyParetoInput): ParetoTag {
  const { passRateDelta, passRateDeltaCI, costMultiplier, wallClockSpeedup, underpowered } = input;
  const timeRatio =
    wallClockSpeedup !== null && wallClockSpeedup > 0 ? 1 / wallClockSpeedup : null;

  const multiNotWorsePass = passRateDelta >= -PASS_EPS;
  const multiBetterPass = passRateDelta > PASS_EPS;
  const singleNotWorsePass = passRateDelta <= PASS_EPS;
  const singleBetterPass = passRateDelta < -PASS_EPS;

  const multiNotWorseCost = costMultiplier === null || costMultiplier <= 1 + RATIO_EPS;
  const multiBetterCost = costMultiplier !== null && costMultiplier < 1 - RATIO_EPS;
  const singleNotWorseCost = costMultiplier === null || costMultiplier >= 1 - RATIO_EPS;
  const singleBetterCost = costMultiplier !== null && costMultiplier > 1 + RATIO_EPS;

  const multiNotWorseTime = timeRatio === null || timeRatio <= 1 + RATIO_EPS;
  const multiBetterTime = timeRatio !== null && timeRatio < 1 - RATIO_EPS;
  const singleNotWorseTime = timeRatio === null || timeRatio >= 1 - RATIO_EPS;
  const singleBetterTime = timeRatio !== null && timeRatio > 1 + RATIO_EPS;

  const multiDominates =
    multiNotWorsePass &&
    multiNotWorseCost &&
    multiNotWorseTime &&
    (multiBetterPass || multiBetterCost || multiBetterTime);

  const singleDominates =
    singleNotWorsePass &&
    singleNotWorseCost &&
    singleNotWorseTime &&
    (singleBetterPass || singleBetterCost || singleBetterTime);

  const ciCrossesZero =
    passRateDeltaCI !== null && passRateDeltaCI.lower <= 0 && passRateDeltaCI.upper >= 0;

  if (underpowered && ciCrossesZero && !multiDominates && !singleDominates) {
    return "inconclusive";
  }
  if (multiDominates && !singleDominates) {
    return "multi-dominates";
  }
  if (singleDominates && !multiDominates) {
    return "single-dominates";
  }
  if (
    (multiBetterPass || multiBetterCost || multiBetterTime) &&
    (singleBetterPass || singleBetterCost || singleBetterTime)
  ) {
    return "trade-off";
  }
  return "tied";
}
