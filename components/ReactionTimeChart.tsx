import { LANGUAGES, LANG_COLORS, COLORS } from '@/lib/data';
import type { TrialResult } from '@/lib/data';
import { clamp } from '@/lib/scoring';
import { config } from '@/config';

interface Props {
  results: TrialResult[];
  mu: number;
  fast: number;
  slow: number;
}

const CREAM = '#f5efe6';
const DIM = '#8a8278';

export function ReactionTimeChart({ results, mu, fast, slow }: Props) {
  const W = 880;
  const H = 320;
  const padding = { top: 16, right: 50, bottom: 36, left: 56 };
  const plotW = W - padding.left - padding.right;
  const plotH = H - padding.top - padding.bottom;

  // Pad above max, cap so one outlier doesn't squash the rest
  const {
    yMaxPaddingAboveSlowMs,
    yMaxRtMultiplier,
    yMaxAbsoluteCeilingMs,
    yTickStepMs,
  } = config.chart;
  const allRts = results.map(r => r.reactionTime);
  const rawMax = allRts.length ? Math.max(...allRts) : 2000;
  const yMax = Math.max(
    slow + yMaxPaddingAboveSlowMs,
    Math.min(rawMax * yMaxRtMultiplier, yMaxAbsoluteCeilingMs),
  );
  const yMaxRounded = Math.ceil(yMax / yTickStepMs) * yTickStepMs;

  const langs = LANGUAGES;
  const colW = plotW / langs.length;
  const langIdx = (code: string) => langs.findIndex(l => l.code === code);

  const yScale = (rt: number) =>
    padding.top + plotH * (1 - clamp(rt / yMaxRounded, 0, 1));

  // Deterministic jitter per trial (stable across renders)
  const pointFor = (r: TrialResult, i: number) => {
    const li = langIdx(r.lang);
    const hash = ((i * 9973 + r.globalIdx * 1597) % 1000) / 1000;
    const jitter = (hash - 0.5) * colW * 0.6;
    return {
      cx: padding.left + colW * (li + 0.5) + jitter,
      cy: yScale(r.reactionTime),
      color: LANG_COLORS[r.lang],
      correct: r.correct,
      congruent: r.congruent,
    };
  };

  const points = results.map(pointFor);
  const correctPoints = points.filter(p => p.correct);
  const wrongPoints = points.filter(p => !p.correct);

  const yTicks: number[] = [];
  for (let t = 0; t <= yMaxRounded; t += yTickStepMs) yTicks.push(t);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full">
      {langs.map((l, i) =>
        i > 0 ? (
          <line
            key={`sep-${l.code}`}
            x1={padding.left + colW * i}
            x2={padding.left + colW * i}
            y1={padding.top}
            y2={padding.top + plotH}
            stroke="#1f1c17"
            strokeWidth={1}
          />
        ) : null,
      )}

      {yTicks.map(t => (
        <g key={t}>
          <line
            x1={padding.left}
            x2={W - padding.right}
            y1={yScale(t)}
            y2={yScale(t)}
            stroke="#1f1c17"
            strokeWidth={1}
          />
          <text
            x={padding.left - 8}
            y={yScale(t)}
            textAnchor="end"
            dominantBaseline="middle"
            fill={DIM}
            fontSize="10"
            className="font-mono"
          >
            {t}
          </text>
        </g>
      ))}

      <line
        x1={padding.left}
        x2={W - padding.right}
        y1={yScale(fast)}
        y2={yScale(fast)}
        stroke={COLORS.green}
        strokeWidth={1}
        strokeDasharray="4 4"
        opacity={0.7}
      />
      <line
        x1={padding.left}
        x2={W - padding.right}
        y1={yScale(mu)}
        y2={yScale(mu)}
        stroke={CREAM}
        strokeWidth={1}
        strokeDasharray="2 6"
        opacity={0.35}
      />
      <line
        x1={padding.left}
        x2={W - padding.right}
        y1={yScale(slow)}
        y2={yScale(slow)}
        stroke={COLORS.orange}
        strokeWidth={1}
        strokeDasharray="4 4"
        opacity={0.7}
      />

      {correctPoints.map((p, i) => (
        <circle
          key={`c${i}`}
          cx={p.cx}
          cy={p.cy}
          r={p.congruent ? 3 : 5}
          fill={p.color}
          opacity={0.3}
        />
      ))}

      {wrongPoints.map((p, i) => (
        <circle
          key={`w${i}`}
          cx={p.cx}
          cy={p.cy}
          r={p.congruent ? 3.5 : 5.5}
          fill={p.color}
          opacity={0.95}
          stroke={CREAM}
          strokeWidth={0.6}
        />
      ))}

      {langs.map((l, i) => (
        <text
          key={l.code}
          x={padding.left + colW * (i + 0.5)}
          y={H - padding.bottom + 18}
          textAnchor="middle"
          fill={DIM}
          fontSize="10"
          className="font-mono"
        >
          {l.code.toUpperCase()}
        </text>
      ))}

      <text
        x={W - padding.right + 4}
        y={yScale(fast)}
        textAnchor="start"
        dominantBaseline="middle"
        fill={COLORS.green}
        fontSize="9"
        className="font-mono"
      >
        μ−σ
      </text>
      <text
        x={W - padding.right + 4}
        y={yScale(slow)}
        textAnchor="start"
        dominantBaseline="middle"
        fill={COLORS.orange}
        fontSize="9"
        className="font-mono"
      >
        μ+σ
      </text>
      <text
        x={W - padding.right + 4}
        y={yScale(mu)}
        textAnchor="start"
        dominantBaseline="middle"
        fill={DIM}
        fontSize="9"
        className="font-mono"
      >
        μ
      </text>

      <text
        x={14}
        y={padding.top + plotH / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={DIM}
        fontSize="10"
        className="font-mono"
        transform={`rotate(-90 14 ${padding.top + plotH / 2})`}
        letterSpacing="0.15em"
      >
        REACTION TIME (MS)
      </text>
    </svg>
  );
}
