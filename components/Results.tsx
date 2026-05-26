import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { COLORS, LANG_COLORS } from '@/lib/data';
import type { TrialResult } from '@/lib/data';
import { analyze, scoreTrial } from '@/lib/scoring';
import { config } from '@/config';
import { GrainOverlay } from './ui/GrainOverlay';
import { ReactionTimeChart } from './ReactionTimeChart';

interface ResultsProps {
  results: TrialResult[];
  onRestart: () => void;
}

interface LangSummary {
  code: string;
  name: string;
  total: number;
  scoredTotal: number;
  correct: number;
  fastErrors: number;
  score: number;
  avgRt: number | null;
}

export function Results({ results, onRestart }: ResultsProps) {
  // Pass 1: derive user-specific baseline from incongruent RTs
  const analysis = useMemo(() => analyze(results), [results]);
  const { mu, sigma, fast, slow, baselineN, outliersExcluded } = analysis;

  // Pass 2: score each trial against the derived gates
  const scored = useMemo(() => {
    return results.map(r => {
      if (r.congruent) return { ...r, score: 0, cap: 0, scored: false };
      const { score, cap } = scoreTrial(
        r.reactionTime,
        r.correct,
        r.globalIdx,
        results.length,
        fast,
        slow,
      );
      return { ...r, score, cap, scored: true };
    });
  }, [results, fast, slow]);

  const byLang = useMemo<LangSummary[]>(() => {
    interface Bucket {
      code: string;
      name: string;
      total: number;
      scoredTotal: number;
      correct: number;
      fastErrors: number;
      scoreSum: number;
      capSum: number;
      rtSum: number;
      rtCount: number;
    }
    const map: Record<string, Bucket> = {};
    for (const r of scored) {
      if (!map[r.lang]) {
        map[r.lang] = {
          code: r.lang, name: r.langName,
          total: 0, scoredTotal: 0,
          correct: 0, fastErrors: 0,
          scoreSum: 0, capSum: 0,
          rtSum: 0, rtCount: 0,
        };
      }
      const d = map[r.lang];
      d.total++;
      if (r.correct) {
        d.correct++;
        d.rtSum += r.reactionTime;
        d.rtCount++;
      }
      if (r.scored) {
        d.scoredTotal++;
        d.scoreSum += r.score;
        d.capSum += r.cap;
        if (!r.correct && r.reactionTime < fast) d.fastErrors++;
      }
    }
    return Object.values(map)
      .map(d => ({
        code: d.code,
        name: d.name,
        total: d.total,
        scoredTotal: d.scoredTotal,
        correct: d.correct,
        fastErrors: d.fastErrors,
        score: d.capSum > 0 ? d.scoreSum / d.capSum : 0,
        avgRt: d.rtCount > 0 ? d.rtSum / d.rtCount : null,
      }))
      .sort((a, b) => b.score - a.score);
  }, [scored, fast]);

  const overall = useMemo(() => {
    const correctRts = scored.filter(r => r.correct).map(r => r.reactionTime);
    const scoredOnly = scored.filter(r => r.scored);
    const scoreSum = scoredOnly.reduce((a, r) => a + r.score, 0);
    const capSum = scoredOnly.reduce((a, r) => a + r.cap, 0);
    return {
      total: scored.length,
      correct: correctRts.length,
      accuracy: correctRts.length / scored.length,
      avgRt: correctRts.length > 0
        ? correctRts.reduce((a, b) => a + b, 0) / correctRts.length
        : 0,
      avgScore: capSum > 0 ? scoreSum / capSum : 0,
    };
  }, [scored]);

  const scoreValues = byLang.map(l => l.score).sort((a, b) => a - b);
  const medianScore = scoreValues.length
    ? scoreValues[Math.floor(scoreValues.length / 2)]
    : 0;
  const flagThreshold = Math.max(
    medianScore * config.flagging.medianMultiplier,
    config.flagging.absoluteFloor,
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink px-6 py-10 font-body text-cream">
      <GrainOverlay />
      <div className="relative z-10 mx-auto max-w-[920px]">
        <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-dim">
          report · {scored.length} trials
        </div>
        <h1 className="m-0 mb-10 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-normal italic leading-none tracking-[-0.03em]">
          findings.
        </h1>

        <div className="mb-8 grid gap-px border border-rule bg-rule [grid-template-columns:repeat(auto-fit,minmax(140px,1fr))]">
          <Stat label="trials" value={overall.total} />
          <Stat label="accuracy" value={`${(overall.accuracy * 100).toFixed(0)}%`} />
          <Stat label="μ ± σ" value={`${mu.toFixed(0)}±${sigma.toFixed(0)}`} unit="ms" />
          <Stat label="mean interference" value={`${(overall.avgScore * 100).toFixed(0)}`} />
        </div>

        <div className="mb-10 font-mono text-[10px] leading-[1.7] tracking-[0.05em] text-dim">
          gates derived from your own data: fast ={' '}
          <span style={{ color: COLORS.green }}>{fast.toFixed(0)}ms</span> · slow ={' '}
          <span style={{ color: COLORS.orange }}>{slow.toFixed(0)}ms</span> · baseline n ={' '}
          {baselineN}
          {outliersExcluded > 0 &&
            ` (${outliersExcluded} outlier${outliersExcluded === 1 ? '' : 's'} trimmed)`}
        </div>

        <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-dim">
          reaction times
        </div>
        <div className="mb-4 border border-rule bg-panel px-4 py-5">
          <ReactionTimeChart results={scored} mu={mu} fast={fast} slow={slow} />
        </div>
        <div className="mb-12 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] tracking-[0.05em] text-dim">
          <LegendItem
            swatch={<span className="inline-block h-2.5 w-2.5 rounded-full bg-cream opacity-30" />}
          >
            correct · dim
          </LegendItem>
          <LegendItem
            swatch={<span className="inline-block h-2.5 w-2.5 rounded-full bg-cream opacity-95" />}
          >
            wrong · bright
          </LegendItem>
          <LegendItem
            swatch={<span className="inline-block h-1.5 w-1.5 rounded-full bg-cream opacity-60" />}
          >
            congruent · small
          </LegendItem>
          <LegendItem
            swatch={<span className="inline-block h-px w-4 bg-stroop-green" />}
          >
            μ−σ (fast gate)
          </LegendItem>
          <LegendItem
            swatch={<span className="inline-block h-px w-4 bg-stroop-orange" />}
          >
            μ+σ (slow gate)
          </LegendItem>
        </div>

        <p className="m-0 mb-8 max-w-[580px] font-display text-[clamp(1.1rem,2vw,1.4rem)] italic leading-relaxed text-soft">
          Each language gets an interference index — how much the word&apos;s meaning
          leaked through. Sorted highest first. The languages at the top are the
          ones you read.
        </p>

        <div
          className="grid gap-4 px-6 pb-3 font-mono text-[10px] uppercase tracking-[0.15em] text-dim"
          style={{ gridTemplateColumns: '32px 1fr 220px 70px 90px 70px' }}
        >
          <span />
          <span>language</span>
          <span>interference</span>
          <span className="text-right">score</span>
          <span className="text-right">fast err</span>
          <span className="text-right">acc</span>
        </div>

        <div className="flex flex-col gap-0.5">
          {byLang.map((l, i) => {
            const flagged = l.score > flagThreshold;
            return (
              <div
                key={l.code}
                className="grid items-center gap-4 bg-panel px-6 py-[18px]"
                style={{
                  gridTemplateColumns: '32px 1fr 220px 70px 90px 70px',
                  borderLeft: flagged
                    ? `3px solid ${COLORS.orange}`
                    : '3px solid transparent',
                }}
              >
                <div className="font-mono text-[10px] tracking-[0.1em] text-dim">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className="h-2 w-2 flex-shrink-0 rounded-full"
                    style={{ background: LANG_COLORS[l.code] }}
                  />
                  <span className="font-display text-[22px] font-normal italic">
                    {l.name}
                  </span>
                </div>
                <div className="relative h-1 overflow-hidden rounded-sm bg-well">
                  <div
                    className="h-full transition-[width] duration-500 ease-out"
                    style={{
                      width: `${l.score * 100}%`,
                      background: flagged
                        ? `linear-gradient(90deg, ${COLORS.yellow}, ${COLORS.orange})`
                        : '#f5efe6',
                    }}
                  />
                </div>
                <div
                  className="text-right font-mono text-sm font-medium"
                  style={{ color: flagged ? COLORS.orange : '#f5efe6' }}
                >
                  {(l.score * 100).toFixed(0)}
                </div>
                <div
                  className="text-right font-mono text-xs"
                  style={{ color: l.fastErrors > 0 ? COLORS.orange : '#8a8278' }}
                >
                  {l.fastErrors > 0 ? `${l.fastErrors} ⚠` : '0'}
                </div>
                <div className="text-right font-mono text-xs text-dim">
                  {l.correct}/{l.total}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 max-w-[620px] font-mono text-[11px] leading-[1.7] tracking-[0.05em] text-dim">
          <div className="mb-3">
            <span style={{ color: COLORS.orange }}>orange rows</span> sit more than{' '}
            {Math.round((config.flagging.medianMultiplier - 1) * 100)}% above your
            median — soft signal of familiarity.
          </div>
          <div className="mb-3">
            <span style={{ color: COLORS.orange }}>fast errors ⚠</span> are wrong
            answers under {fast.toFixed(0)}ms — your own fast gate. Strongest
            evidence the script is automatic for you. Congruent trials (where the
            word told the truth) are excluded from this count.
          </div>
          <div>
            five trials per language is small. take the report for what it is: a
            parlor trick that sometimes tells the truth.
          </div>
        </div>

        <button
          onClick={onRestart}
          className="mt-10 cursor-pointer rounded-full border border-cream bg-transparent px-8 py-4 font-body text-sm font-medium uppercase tracking-[0.05em] text-cream transition-colors duration-100 hover:bg-cream hover:text-ink"
        >
          Run again
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: ReactNode; unit?: string }) {
  return (
    <div className="bg-ink px-5 py-6">
      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.15em] text-dim">
        {label}
      </div>
      <div className="flex items-baseline gap-1 font-display text-[32px] font-normal italic tracking-[-0.02em] text-cream">
        {value}
        {unit && (
          <span className="font-mono text-[11px] not-italic tracking-[0.05em] text-dim">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

function LegendItem({ swatch, children }: { swatch: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      {swatch}
      <span className="uppercase">{children}</span>
    </span>
  );
}
