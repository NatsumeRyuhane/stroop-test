import type { TrialResult } from './data';
import { config } from '@/config';

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

export function positionCap(globalIdx: number, total: number): number {
  return 1 - config.scoring.positionDecay * (globalIdx / Math.max(1, total - 1));
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export interface Analysis {
  mu: number;
  sigma: number;
  fast: number;
  slow: number;
  q1: number;
  q3: number;
  iqr: number;
  outliersExcluded: number;
  baselineN: number;
}

// Two-pass: IQR-trim incongruent RTs, then μ ± k·σ become per-user gates.
// Congruent trials are excluded from baseline (they don't measure Stroop)
// but kept in the raw chart.
export function analyze(results: TrialResult[]): Analysis {
  const {
    iqrMultiplier,
    minSampleSize,
    minTrimmedSize,
    sigmaMultiplier,
    minFastMs,
    minGateGapMs,
    fallback,
  } = config.baseline;

  const incongruent = results.filter(r => !r.congruent);
  const rts = incongruent.map(r => r.reactionTime);

  if (rts.length < minSampleSize) {
    return { ...fallback, outliersExcluded: 0, baselineN: rts.length };
  }

  const sorted = [...rts].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lo = q1 - iqrMultiplier * iqr;
  const hi = q3 + iqrMultiplier * iqr;

  let filtered = rts.filter(rt => rt >= lo && rt <= hi);
  if (filtered.length < minTrimmedSize) filtered = rts;

  const mu = filtered.reduce((a, b) => a + b, 0) / filtered.length;
  const variance = filtered.reduce((a, b) => a + (b - mu) ** 2, 0) / filtered.length;
  const sigma = Math.sqrt(variance);

  const fast = Math.max(minFastMs, mu - sigmaMultiplier * sigma);
  const slow = Math.max(fast + minGateGapMs, mu + sigmaMultiplier * sigma);

  return {
    mu, sigma, fast, slow, q1, q3, iqr,
    outliersExcluded: rts.length - filtered.length,
    baselineN: filtered.length,
  };
}

export function scoreTrial(
  rt: number,
  correct: boolean,
  globalIdx: number,
  total: number,
  fast: number,
  slow: number,
): { score: number; cap: number } {
  const { wrongBase } = config.scoring;
  const cap = positionCap(globalIdx, total);
  const tNorm = clamp((rt - fast) / (slow - fast), 0, 1);
  // Correct: signal grows with RT (slow correct = beat interference).
  // Wrong:   any wrong is evidence of reading; speed modulates strength but
  //          never drops below wrongBase.
  const raw = correct
    ? tNorm
    : wrongBase + (1 - wrongBase) * (1 - tNorm);
  return { score: raw * cap, cap };
}
