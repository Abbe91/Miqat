import umalqura from '@umalqura/core';
import { dayAt } from './prayer';

export type Hijri = { y: number; m: number; d: number };
/** Umm al-Qura date. `shift` is the person's own correction in days, for when their mosque sights the moon on another day. */
export function hijri(day: Date, shift = 0): Hijri {
  const h = umalqura(dayAt(day, shift));
  return { y: h.hy, m: h.hm, d: h.hd };
}

export type Ramadan = { year: number; start: Date; /** Days the calendar gives it. The 30th depends on the moon. */ length: number };
export function ramadan(year: number, shift = 0): Ramadan {
  const first = umalqura(year, 9, 1);
  return { year, start: dayAt(first.date, -shift), length: first.daysInMonth };
}
const daysBetween = (a: Date, b: Date) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);

/** This Ramadan, or the coming one. `day` is 1–30 inside it, or 0; `until` is the days left before it. */
export function ramadanNow(now: Date, shift = 0): Ramadan & { day: number; until: number } {
  const h = hijri(now, shift);
  const r = ramadan(h.m > 9 ? h.y + 1 : h.y, shift);
  const gone = daysBetween(r.start, now);
  return { ...r, day: h.m === 9 ? gone + 1 : 0, until: Math.max(0, -gone) };
}
export const isRamadan = (day: Date, shift = 0) => hijri(day, shift).m === 9;

/** 1 fasted, 2 to make up. */
export type Fast = 1 | 2;
export type Fasts = Record<string, { days: Record<number, Fast>; made: number }>;
export function fastCount(f: Fasts[string] | undefined) {
  const v = Object.values(f?.days ?? {});
  const owed = v.filter((x) => x === 2).length;
  return { fasted: v.filter((x) => x === 1).length, owed: Math.max(0, owed - (f?.made ?? 0)) };
}

/** Sura and verse where each juz begins, in the Madinah mushaf. */
export const JUZ: [number, number][] = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
  [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
  [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];
