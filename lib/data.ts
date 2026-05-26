// Static reference data: prompt colors, language list, scatter palette, types.
// Tunable parameters live in /config.tsx — import from there for anything
// that may need adjustment for better stats.

export const COLORS = {
  red:    '#ef4444',
  green:  '#22c55e',
  blue:   '#3b82f6',
  yellow: '#facc15',
  purple: '#a855f7',
  orange: '#fb923c',
} as const;

export type ColorKey = keyof typeof COLORS;

export interface Language {
  code: string;
  name: string;
  prefix: string;
  suffix: string;
  rtl?: boolean;
  colors: Record<ColorKey, string>;
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English',  prefix: 'Select ',  suffix: '',
    colors: { red: 'Red',     green: 'Green',  blue: 'Blue',     yellow: 'Yellow',   purple: 'Purple',     orange: 'Orange' }},
  { code: 'es', name: 'Spanish',  prefix: 'Elige ',   suffix: '',
    colors: { red: 'Rojo',    green: 'Verde',  blue: 'Azul',     yellow: 'Amarillo', purple: 'Morado',     orange: 'Naranja' }},
  { code: 'fr', name: 'French',   prefix: 'Choisis ', suffix: '',
    colors: { red: 'Rouge',   green: 'Vert',   blue: 'Bleu',     yellow: 'Jaune',    purple: 'Violet',     orange: 'Orange' }},
  { code: 'de', name: 'German',   prefix: 'Wähle ',   suffix: '',
    colors: { red: 'Rot',     green: 'Grün',   blue: 'Blau',     yellow: 'Gelb',     purple: 'Lila',       orange: 'Orange' }},
  { code: 'ru', name: 'Russian',  prefix: 'Выбери ',  suffix: '',
    colors: { red: 'Красный', green: 'Зелёный',blue: 'Синий',    yellow: 'Жёлтый',   purple: 'Фиолетовый', orange: 'Оранжевый' }},
  { code: 'ar', name: 'Arabic',   prefix: 'اختر ',    suffix: '', rtl: true,
    colors: { red: 'أحمر',    green: 'أخضر',   blue: 'أزرق',     yellow: 'أصفر',     purple: 'بنفسجي',     orange: 'برتقالي' }},
  { code: 'zh', name: 'Chinese',  prefix: '选择',     suffix: '',
    colors: { red: '红色',    green: '绿色',   blue: '蓝色',     yellow: '黄色',     purple: '紫色',       orange: '橙色' }},
  { code: 'ja', name: 'Japanese', prefix: '',         suffix: 'を選択',
    colors: { red: '赤',      green: '緑',     blue: '青',       yellow: '黄',       purple: '紫',         orange: 'オレンジ' }},
  { code: 'ko', name: 'Korean',   prefix: '',         suffix: ' 선택',
    colors: { red: '빨강',    green: '초록',   blue: '파랑',     yellow: '노랑',     purple: '보라',       orange: '주황' }},
  { code: 'hi', name: 'Hindi',    prefix: '',         suffix: ' चुनें',
    colors: { red: 'लाल',     green: 'हरा',    blue: 'नीला',     yellow: 'पीला',     purple: 'बैंगनी',      orange: 'नारंगी' }},
];

// Distinct palette for languages in the scatter plot (kept separate from the
// six prompt colors so the viz never confuses "language identity" with "ink color")
export const LANG_COLORS: Record<string, string> = {
  en: '#f87171',
  es: '#fbbf24',
  fr: '#a78bfa',
  de: '#60a5fa',
  ru: '#f472b6',
  ar: '#34d399',
  zh: '#fb923c',
  ja: '#22d3ee',
  ko: '#a3e635',
  hi: '#e879f9',
};

export interface Trial {
  lang: string;
  langName: string;
  rtl: boolean;
  prefix: string;
  suffix: string;
  colorWord: string;
  wordColorKey: ColorKey;
  inkColorKey: ColorKey;
  congruent: boolean;
  options: ColorKey[];
}

export interface TrialResult extends Trial {
  globalIdx: number;
  selectedColor: ColorKey;
  reactionTime: number;
  correct: boolean;
}
