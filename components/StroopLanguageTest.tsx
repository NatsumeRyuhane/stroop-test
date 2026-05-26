'use client';

import { useState, useEffect, useRef } from 'react';
import { COLORS } from '@/lib/data';
import type { ColorKey, Trial, TrialResult } from '@/lib/data';
import { generateTrials } from '@/lib/trials';
import { config } from '@/config';
import { Intro } from './Intro';
import { Results } from './Results';
import { GrainOverlay } from './ui/GrainOverlay';
import { Kbd } from './ui/Kbd';

type Phase = 'intro' | 'fixation' | 'prompt' | 'options' | 'done';

export default function StroopLanguageTest() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [trials, setTrials] = useState<Trial[]>([]);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<TrialResult[]>([]);
  const [trialsPerLang, setTrialsPerLang] = useState<number>(config.trials.defaultPerLanguage);

  const optionsShownAt = useRef(0);
  const trialsRef = useRef<Trial[]>([]);
  const idxRef = useRef(0);
  const phaseRef = useRef<Phase>('intro');

  // Refs so the keyboard listener can read current trial without re-binding
  useEffect(() => { trialsRef.current = trials; }, [trials]);
  useEffect(() => { idxRef.current = idx; }, [idx]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  const start = () => {
    setTrials(generateTrials(trialsPerLang));
    setIdx(0);
    setResults([]);
    setPhase('fixation');
  };

  // Phase timers: fixation → prompt → options (waiting on input)
  useEffect(() => {
    if (phase === 'fixation') {
      const t = setTimeout(() => setPhase('prompt'), config.timing.fixationMs);
      return () => clearTimeout(t);
    }
    if (phase === 'prompt') {
      const t = setTimeout(() => {
        optionsShownAt.current = performance.now();
        setPhase('options');
      }, config.timing.promptMs);
      return () => clearTimeout(t);
    }
  }, [phase, idx]);

  // Mid-test: collect raw data only. Scoring happens later in Results.
  const recordSelection = (colorKey: ColorKey) => {
    if (phaseRef.current !== 'options') return;
    const curTrials = trialsRef.current;
    const curIdx = idxRef.current;
    const trial = curTrials[curIdx];
    const rt = performance.now() - optionsShownAt.current;
    const correct = colorKey === trial.inkColorKey;
    setResults(prev => [
      ...prev,
      {
        ...trial,
        globalIdx: curIdx,
        selectedColor: colorKey,
        reactionTime: rt,
        correct,
      },
    ]);
    if (curIdx + 1 >= curTrials.length) {
      setPhase('done');
    } else {
      setIdx(curIdx + 1);
      setPhase('fixation');
    }
  };

  // Keyboard: Z = left circle, X = right circle. Bound once; reads refs.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'options') return;
      const trial = trialsRef.current[idxRef.current];
      if (!trial) return;
      const k = e.key.toLowerCase();
      if (k === 'z') {
        e.preventDefault();
        recordSelection(trial.options[0]);
      } else if (k === 'x') {
        e.preventDefault();
        recordSelection(trial.options[1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (phase === 'intro') {
    return (
      <Intro
        onStart={start}
        trialsPerLang={trialsPerLang}
        onChangeTrialsPerLang={setTrialsPerLang}
      />
    );
  }
  if (phase === 'done') return <Results results={results} onRestart={start} />;

  const trial = trials[idx];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink font-body text-cream">
      <GrainOverlay />

      {/* Top bar */}
      <div className="z-10 flex items-center justify-between border-b border-rule px-8 py-6">
        <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-dim">
          stroop · trial {String(idx + 1).padStart(2, '0')} / {trials.length}
        </div>
        <div className="relative mx-6 h-px flex-1 bg-rule">
          <div
            className="absolute left-0 top-0 h-full bg-cream transition-[width] duration-300 ease-out"
            style={{ width: `${((idx + 1) / trials.length) * 100}%` }}
          />
        </div>
        <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-dim">
          {trial.langName.toLowerCase()}
        </div>
      </div>

      {/* Stage */}
      <div className="z-10 flex flex-1 flex-col items-center justify-center gap-14 p-8">
        <div className="flex h-[180px] w-full items-center justify-center">
          {phase === 'fixation' && (
            <div className="select-none font-mono text-[40px] text-edge">+</div>
          )}
          {phase === 'prompt' && (
            <div
              dir={trial.rtl ? 'rtl' : 'ltr'}
              className="animate-stroop-fade select-none text-center font-prompt text-[clamp(2.5rem,7vw,5rem)] font-medium leading-[1.1] tracking-[-0.02em]"
            >
              <span className="text-cream">{trial.prefix}</span>
              <span
                style={{ color: COLORS[trial.inkColorKey] }}
                className="font-semibold"
              >
                {trial.colorWord}
              </span>
              <span className="text-cream">{trial.suffix}</span>
            </div>
          )}
        </div>

        {/* Options with Z/X labels */}
        <div className="flex min-h-[220px] items-start justify-center gap-16">
          {phase === 'options' &&
            trial.options.map((opt, i) => (
              <div
                key={opt}
                className="flex flex-col items-center gap-[22px] animate-stroop-pop"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <button
                  onClick={() => recordSelection(opt)}
                  aria-label={`Pick ${opt} (key ${i === 0 ? 'Z' : 'X'})`}
                  className="option-circle h-[140px] w-[140px] cursor-pointer rounded-full border-none"
                  style={
                    {
                      background: COLORS[opt],
                      ['--c' as string]: COLORS[opt],
                    } as React.CSSProperties
                  }
                />
                <Kbd>{i === 0 ? 'Z' : 'X'}</Kbd>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
