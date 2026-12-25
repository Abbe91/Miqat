import raw from '../data/quran.json';
export type Sura = { n: number; ar: string; sv: string; m: boolean; v: string[] };
/**
 * The source writes the open tanween with the codes of the King Fahd Complex's own fonts (U+0657, U+065E, U+0656).
 * Our font has them at Unicode's standard places, and shows the others as a wrong mark or an empty box.
 */
const TANWEEN: Record<string, string> = { '\u0657': '\u08F0', '\u065E': '\u08F1', '\u0656': '\u08F2' };
const forFont = (v: string) => v.replace(/[\u0656\u0657\u065E]/g, (c) => TANWEEN[c]);
/** Usual spelling, where the source's list of names differs. */
const NAMES: Record<number, string> = { 14: 'إبراهيم', 34: 'سبأ', 76: 'الإنسان', 78: 'النبأ', 82: 'الانفطار', 84: 'الانشقاق' };
export const QURAN: Sura[] = (raw as Sura[]).map((s) => ({ ...s, ar: NAMES[s.n] ?? s.ar, v: s.v.map(forFont) }));
export const BASMALA = QURAN[0].v[0];
/** Sura names without vowel marks, hamza forms or punctuation, so search forgives spelling. */
export const plain = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670'’\-\s]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

export const DHIKR = ['سُبْحَانَ اللَّهِ', 'الحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ'];
