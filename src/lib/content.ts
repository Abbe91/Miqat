import raw from '../data/quran.json';
export type Sura = { n: number; ar: string; sv: string; m: boolean; v: string[] };
export const QURAN = raw as Sura[];
export const BASMALA = QURAN[0].v[0];
/** Sura names without vowel marks, hamza forms or punctuation, so search forgives spelling. */
export const plain = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670'’\-\s]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

export const DHIKR = ['سُبْحَانَ اللَّهِ', 'الحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ'];
