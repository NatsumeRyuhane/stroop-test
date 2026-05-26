/**
 * Single source of truth for tunable parameters.
 *
 * Edit values here and everything downstream picks them up — scoring, gates,
 * chart bounds, flagging, timing. Pure data, no React. (`.tsx` per request;
 * no JSX inside.)
 *
 * Groups:
 *   trials    — how many, how often the word "tells the truth"
 *   timing    — how long the fixation cross and prompt are shown
 *   baseline  — IQR trim + μ ± σ → per-user fast/slow gates
 *   scoring   — position decay + wrong-answer floor
 *   flagging  — which languages get the orange marker in Results
 *   chart     — y-axis bounds for the reaction-time scatter
 */
export const config = {
  // ── Trials ─────────────────────────────────────────────────────────────
  trials: {
    /** Default trials per language on first load. */
    defaultPerLanguage: 5,
    /** Selectable values in the Intro picker. */
    perLanguageOptions: [3, 5, 7, 10] as const,
    /**
     * Probability that a trial is congruent (word color matches ink color).
     * Anti-cheat: "always pick the option the word doesn't say" fails here.
     * Congruent trials are excluded from the baseline + per-language score.
     */
    congruentProbability: 0.2,
  },

  // ── Timing (ms) ────────────────────────────────────────────────────────
  timing: {
    /** "+" fixation cross duration before each prompt. */
    fixationMs: 450,
    /** How long the colored word stays on screen before the circles appear. */
    promptMs: 700,
  },

  // ── Baseline calculation ───────────────────────────────────────────────
  // Incongruent RTs are IQR-trimmed, then μ ± σ on the trimmed set become
  // the per-user fast/slow gates used for scoring.
  baseline: {
    /** Tukey k for outlier filter: drop x < Q1 − k·IQR or x > Q3 + k·IQR. */
    iqrMultiplier: 1.5,
    /** Below this many incongruent trials, skip stats and use `fallback`. */
    minSampleSize: 4,
    /** Safety: if IQR drops below this many, restore the un-trimmed set. */
    minTrimmedSize: 6,
    /**
     * fast = μ − k·σ, slow = μ + k·σ. Raise to make scoring more forgiving
     * (wider band → fewer fast errors, more slow-correct credit).
     */
    sigmaMultiplier: 1.25,

    // Hard floors so the gate calc never produces absurd values.
    /** Floor for the fast gate. RT below physiological reaction time is noise. */
    minFastMs: 200,
    /** Minimum spacing between the fast and slow gates. */
    minGateGapMs: 200,

    /** Returned when there's too little data to estimate the gates. */
    fallback: {
      mu: 800,
      sigma: 300,
      fast: 500,
      slow: 1100,
      q1: 600,
      q3: 1000,
      iqr: 400,
    },
  },

  // ── Scoring ────────────────────────────────────────────────────────────
  scoring: {
    /**
     * Linear decay across the test: final-trial cap = (1 − positionDecay).
     * The brain adapts to the task, so early trials get more weight.
     * 0 = no decay; 1 = final trial scores zero.
     */
    positionDecay: 0.5,
    /**
     * Floor for wrong-answer score. A slow wrong is still evidence — reading
     * just took longer to win. Fast wrongs score 1.0, slow wrongs floor here.
     */
    wrongBase: 0.5,
  },

  // ── Per-language flagging ──────────────────────────────────────────────
  flagging: {
    /** Score must exceed `median × this` to be flagged. */
    medianMultiplier: 1.3,
    /** AND must be at least this absolute value (so a flat field doesn't flag everything). */
    absoluteFloor: 0.25,
  },

  // ── Reaction-time chart ────────────────────────────────────────────────
  chart: {
    /** Headroom (ms) above the slow gate when computing y-axis max. */
    yMaxPaddingAboveSlowMs: 400,
    /** y-axis max also bounded by rawMax × this (lets fast tests zoom in). */
    yMaxRtMultiplier: 1.08,
    /** Hard ceiling for y-axis max so one extreme outlier can't squash the rest. */
    yMaxAbsoluteCeilingMs: 3500,
    /** Grid + tick spacing on the y-axis (ms). */
    yTickStepMs: 500,
  },
};
