import { LANGUAGES } from './data';
import type { ColorKey, Trial } from './data';
import { config } from '@/config';

function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateTrials(perLang: number): Trial[] {
  const trials: Trial[] = [];
  for (const lang of LANGUAGES) {
    const colorKeys = Object.keys(lang.colors) as ColorKey[];
    for (let i = 0; i < perLang; i++) {
      const congruent = Math.random() < config.trials.congruentProbability;
      const picked = shuffle(colorKeys).slice(0, 2);
      let wordColorKey: ColorKey, inkColorKey: ColorKey, distractor: ColorKey;
      if (congruent) {
        wordColorKey = picked[0];
        inkColorKey  = picked[0]; // same — the word tells the truth
        distractor   = picked[1];
      } else {
        wordColorKey = picked[0];
        inkColorKey  = picked[1];
        distractor   = wordColorKey; // the meaning fights you
      }
      const options = shuffle([inkColorKey, distractor]);
      trials.push({
        lang: lang.code,
        langName: lang.name,
        rtl: !!lang.rtl,
        prefix: lang.prefix,
        suffix: lang.suffix,
        colorWord: lang.colors[wordColorKey],
        wordColorKey,
        inkColorKey,
        congruent,
        options,
      });
    }
  }
  return shuffle(trials);
}
