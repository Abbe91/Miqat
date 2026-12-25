import raw from '../data/quran.json';
export type Sura = { n: number; ar: string; sv: string; m: boolean; v: string[] };
export const QURAN = raw as Sura[];
export const BASMALA = QURAN[0].v[0];
/** Sura names without vowel marks, hamza forms or punctuation, so search forgives spelling. */
export const plain = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670'’\-\s]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

export const DHIKR = ['سُبْحَانَ اللَّهِ', 'الحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ'];
export const DUAS = [
  { ar: 'عند الاستيقاظ', sv: 'När du vaknar', text: 'الحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', tr: 'Lov och pris till Allah som gav oss liv efter att ha låtit oss dö, och till Honom är uppståndelsen.', srcAr: 'البخاري', srcSv: 'al-Bukhari' },
  { ar: 'بعد الصلاة', sv: 'Efter bönen', text: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الجَلَالِ وَالإِكْرَامِ', tr: 'O Allah, Du är Friden och från Dig kommer friden. Välsignad är Du, Majestätets och Ärans Herre.', srcAr: 'مسلم', srcSv: 'Muslim' },
  { ar: 'عند دخول المسجد', sv: 'När du går in i moskén', text: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', tr: 'O Allah, öppna Din barmhärtighets portar för mig.', srcAr: 'مسلم', srcSv: 'Muslim' },
  { ar: 'عند الإفطار', sv: 'När du bryter fastan', text: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ العُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ', tr: 'Törsten är borta, ådrorna är fuktade och belöningen är säkrad, om Allah vill.', srcAr: 'أبو داود', srcSv: 'Abu Dawud' },
  { ar: 'قبل النوم', sv: 'Innan du sover', text: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', tr: 'I Ditt namn, o Allah, dör jag och lever jag.', srcAr: 'البخاري', srcSv: 'al-Bukhari' },
];
