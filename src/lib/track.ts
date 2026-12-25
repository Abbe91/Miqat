import { dayAt } from './prayer';

/** One number per day: a bit for each of the five prayers, plus EXCUSED for a day that does not count. */
export type Prayed = Record<string, number>;
export const EXCUSED = 32;
const ALL = 31;

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** `i` is 0–4, fajr to isha. */
export const has = (p: Prayed, d: Date, i: number) => ((p[dayKey(d)] ?? 0) & (1 << i)) > 0;
export const excused = (p: Prayed, d: Date) => ((p[dayKey(d)] ?? 0) & EXCUSED) > 0;
export function flip(p: Prayed, d: Date, bit: number): Prayed {
  const k = dayKey(d), v = (p[k] ?? 0) ^ bit, next = { ...p, [k]: v };
  if (!v) delete next[k];
  return next;
}
const full = (v: number) => (v & ALL) === ALL;

/** Whole days in a row. Today only ever adds, and excused days neither add nor break. */
export function streak(p: Prayed, now: Date) {
  let n = 0;
  for (let i = 0; i > -3660; i--) {
    const v = p[dayKey(dayAt(now, i))] ?? 0;
    if (v & EXCUSED) continue;
    if (full(v)) n++;
    else if (i < 0) break;
  }
  return n;
}
/** Share prayed of the last 30 finished days, from the first day marked. Null until there is one. */
export function share(p: Prayed, now: Date) {
  const first = Object.keys(p).sort()[0];
  let done = 0, of = 0;
  for (let i = 1; i <= 30; i++) {
    const k = dayKey(dayAt(now, -i)), v = p[k] ?? 0;
    if (!first || k < first || v & EXCUSED) continue;
    of += 5;
    for (let b = 0; b < 5; b++) if (v & (1 << b)) done++;
  }
  return of ? Math.round((done / of) * 100) : null;
}
