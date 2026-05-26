import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { LANGUAGES } from '@/lib/data';
import { config } from '@/config';
import { GrainOverlay } from './ui/GrainOverlay';
import { Kbd } from './ui/Kbd';

interface IntroProps {
  onStart: () => void;
  trialsPerLang: number;
  onChangeTrialsPerLang: (n: number) => void;
}

export function Intro({ onStart, trialsPerLang, onChangeTrialsPerLang }: IntroProps) {
  const total = trialsPerLang * LANGUAGES.length;
  const minutes = Math.round(
    (total * (config.timing.fixationMs + config.timing.promptMs + 1200)) / 1000 / 60,
  );

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-6 py-10 font-body text-cream">
      <GrainOverlay />
      <div className="z-10 max-w-[640px]">
        <div className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-dim">
          a perception experiment · n = {total}
        </div>

        <h1 className="m-0 mb-2 font-display text-[clamp(3rem,7vw,5.5rem)] font-normal italic leading-none tracking-[-0.03em]">
          the stroop test
        </h1>
        <p className="m-0 mb-10 font-display text-[clamp(1.25rem,2.5vw,1.75rem)] italic text-dim">
          a small instrument for finding which languages live in your head.
        </p>

        <div className="mb-10 flex flex-col gap-5">
          <Step n="01">
            A color word appears, briefly. The word is usually rendered in a{' '}
            <em className="font-display italic">different</em> color than the one it
            names — but sometimes they match. Don&apos;t assume.
          </Step>
          <Step n="02">
            After one second it vanishes. Two color circles appear — left and right.
          </Step>
          <Step n="03">
            Press <Kbd>Z</Kbd> for the left circle, <Kbd>X</Kbd> for the right. Pick
            the <em className="font-display italic">color of the ink</em> — not what
            the word said.
          </Step>
          <Step n="04">
            Keys, not mouse — mouse motion adds noise to the timing. Rest your
            fingers on Z and X before each prompt.
          </Step>
        </div>

        <div className="mb-10 border border-rule bg-panel px-5 py-5">
          <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            how scoring works
          </div>
          <div className="text-sm leading-relaxed text-muted">
            After you finish, your own reaction times set the gates: μ−σ is &ldquo;fast&rdquo;
            and μ+σ is &ldquo;slow&rdquo;, computed from your test (outliers trimmed first).
            Three patterns score: a <em className="not-italic text-cream">slow correct</em>{' '}
            (you fought and won), a <em className="not-italic text-cream">fast wrong</em>{' '}
            (reading beat looking), and a <em className="not-italic text-cream">slow wrong</em>{' '}
            (you fought and lost — half credit). Only fast-correct gives nothing.
            Early trials weigh more than late ones; the brain adapts.
          </div>
        </div>

        <div className="mb-4 font-mono text-[11px] tracking-[0.1em] text-dim">
          LANGUAGES TESTED
        </div>
        <div className="mb-10 flex flex-wrap gap-x-3.5 gap-y-1 text-sm text-muted">
          {LANGUAGES.map((l, i) => (
            <Fragment key={l.code}>
              {i > 0 && <span className="text-edge">·</span>}
              <span>{l.name}</span>
            </Fragment>
          ))}
        </div>

        <div className="mb-4 font-mono text-[11px] tracking-[0.1em] text-dim">
          TRIALS PER LANGUAGE
        </div>
        <div className="mb-2 flex flex-wrap gap-2">
          {config.trials.perLanguageOptions.map(n => {
            const active = n === trialsPerLang;
            return (
              <button
                key={n}
                onClick={() => onChangeTrialsPerLang(n)}
                className={[
                  'cursor-pointer rounded-full border px-5 py-2.5 font-mono text-[13px] font-medium tracking-[0.05em]',
                  'transition-colors duration-100',
                  active
                    ? 'border-cream bg-cream text-ink'
                    : 'border-edge bg-transparent text-cream hover:border-cream/60',
                ].join(' ')}
              >
                {n}
              </button>
            );
          })}
        </div>
        <div className="mb-10 font-mono text-[11px] tracking-[0.05em] text-dim">
          → {total} trials total · ~{minutes} min
        </div>

        <button
          onClick={onStart}
          className="cursor-pointer rounded-full border-none bg-cream px-9 py-[18px] font-body text-[15px] font-medium uppercase tracking-[0.05em] text-ink transition-transform duration-100 hover:-translate-y-0.5"
        >
          Begin →
        </button>
      </div>
    </div>
  );
}

function Step({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-5">
      <div className="min-w-[28px] font-mono text-[11px] tracking-[0.1em] text-dim">
        {n}
      </div>
      <div className="text-base leading-relaxed text-soft">{children}</div>
    </div>
  );
}
