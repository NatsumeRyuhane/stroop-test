# The Stroop Test

A small multilingual instrument for finding which languages live in your head.

The Stroop effect: when a word's *meaning* and its *ink color* disagree, reading
beats looking — your brain trips on the conflict. If the script is automatic to
you, the conflict is louder. This test runs the same paradigm across ten
languages and ranks them by how much interference each one produced for you.

> **Live demo:** `https://<your-username>.github.io/stroop-test/`

## What this is

- 10 languages: English, Spanish, French, German, Russian, Arabic, Chinese,
  Japanese, Korean, Hindi.
- Per trial: a color word flashes briefly in a color, then two circles appear.
  Press **Z** (left) or **X** (right) for the color of the *ink*, not the word.
- ~20% of trials are congruent (word matches ink) so the test resists the
  trivial "always pick the option that isn't the word" strategy.
- Scoring uses *your own* reaction times to derive fast / slow gates
  (`μ ± σ` after IQR outlier trimming), then scores each trial against them.
  See [`lib/scoring.ts`](./lib/scoring.ts) for the math.

## Stack

- [Next.js 15](https://nextjs.org/) (App Router, static export)
- [React 19](https://react.dev/) + TypeScript
- [Tailwind CSS 3](https://tailwindcss.com/)
- [`next/font/google`](https://nextjs.org/docs/app/api-reference/components/font)
  for Instrument Serif, Inter Tight, JetBrains Mono — bundled at build time so
  the site works offline-ish on Pages with no FOUT.

## Project layout

```
app/                    Next.js App Router entry
  layout.tsx            Root layout, font setup, metadata
  page.tsx              Mounts <StroopLanguageTest />
  globals.css           Tailwind directives + the one CSS-var hover style
                        the option circles need

components/
  StroopLanguageTest.tsx  State machine: intro → fixation → prompt →
                          options → done. Owns the keyboard handler.
  Intro.tsx               Landing screen + trials-per-language picker.
  Results.tsx             Findings page: stats, scatter, per-language ranking.
  ReactionTimeChart.tsx   SVG scatter plot, jittered columns per language.
  ui/Kbd.tsx              Styled <kbd> element.
  ui/GrainOverlay.tsx     SVG noise filter for the warm-paper background.

lib/
  data.ts                 LANGUAGES, COLORS, palette constants, shared types.
  trials.ts               Trial generation (congruency mix, shuffles).
  scoring.ts              IQR trim → μ ± σ gates → per-trial score.

.github/workflows/deploy.yml   Builds and publishes to GitHub Pages on push.
next.config.mjs                output: 'export', basePath /stroop-test in prod.
tailwind.config.js             Custom palette, fonts, keyframes.
```

## Development

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm run lint
npm run build        # writes static site to out/
```

The build produces a fully static site in `out/`. In dev, `basePath` is empty,
so the app runs at `/`. In production it's `/stroop-test`, matching the GitHub
Pages URL.

## Deploying to GitHub Pages

1. Create a repo named **`stroop-test`** and push this code to `main`.
2. In the repo, go to **Settings → Pages** and set **Source: GitHub Actions**.
3. Push to `main`. The workflow at
   [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) will build
   the site, upload the `out/` directory as a Pages artifact, and deploy it.
4. Site goes live at `https://<your-username>.github.io/stroop-test/`.

### Using a different repo name or a user/org site

The `basePath` is hardcoded to `/stroop-test` in
[`next.config.mjs`](./next.config.mjs). If you fork under a different name,
change the `basePath` constant. For a user/org root site
(`<username>.github.io`), set `basePath = ''`.

### Custom domain

Add a `CNAME` file with your domain to the `public/` directory (create it if
missing) and set `basePath = ''`. The workflow will pick it up automatically.

## How scoring works (the short version)

1. Collect all reaction times from **incongruent** trials (congruent ones
   don't measure Stroop — they're decoys).
2. IQR-trim outliers: drop anything outside `[Q1 − 1.5·IQR, Q3 + 1.5·IQR]`.
3. Compute `μ` (mean) and `σ` (std dev) on the trimmed set.
4. Define gates: **fast** = `μ − σ`, **slow** = `μ + σ`.
5. Score each incongruent trial:
   - *Slow correct* → high score (you fought interference and won).
   - *Fast wrong* → high score (reading beat looking — the script is automatic).
   - *Slow wrong* → half credit (you fought and lost — still evidence).
   - *Fast correct* → near zero (no interference detected).
6. Early trials weigh more than late ones (`POS_DECAY = 0.5` linear decay)
   because the brain adapts to the task.
7. Per-language interference index = `Σ score / Σ cap`. Rank descending.
   Anything > 30% above the median (and ≥ 0.25 absolute) gets flagged.

Five trials per language is small. Treat the report as a parlor trick that
sometimes tells the truth.

## License

MIT. Do what you like.
