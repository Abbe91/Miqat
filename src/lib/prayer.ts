import umalqura from '@umalqura/core';
import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PolarCircleResolution, PrayerTimes, Qibla } from 'adhan';

export const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type Prayer = (typeof PRAYERS)[number];
/** Everything except sunrise, which is not a prayer. */
export const OBLIGATORY = PRAYERS.filter((p) => p !== 'sunrise');

export const METHODS = ['MuslimWorldLeague', 'MoonsightingCommittee', 'UmmAlQura', 'Egyptian', 'NorthAmerica'] as const;
export const RULES = ['SeventhOfTheNight', 'TwilightAngle', 'MiddleOfTheNight'] as const;

export type CalcSettings = {
  lat: number;
  lon: number;
  method: number;
  rule: number;
  hanafi: boolean;
  /** Minutes added to each time, in PRAYERS order. */
  adjust: number[];
  /** Days added to the Umm al-Qura calendar. */
  hijriShift?: number;
};
export type DayTimes = Record<Prayer, Date>;

export const dayAt = (now: Date, offset: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);

/** Height of the sun at noon in degrees, without refraction. Good to about half a degree. */
function noonHeight(day: Date, lat: number) {
  const n = (Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) - Date.UTC(day.getFullYear(), 0, 0)) / 864e5;
  return 90 - Math.abs(lat + 23.44 * Math.cos((2 * Math.PI * (n + 10)) / 365.24));
}
/** The nearest day, today first, for which `find` has an answer. */
function nearest<X>(day: Date, find: (d: Date) => X | null): X | null {
  for (let k = 0; k <= 183; k++)
    for (const d of k ? [-k, k] : [0]) {
      const x = find(dayAt(day, d));
      if (x) return x;
    }
  return null;
}
/** The library's times in minutes from noon, so one day's can be laid over another's. Null without a sunrise and sunset. */
function solve(day: Date, s: CalcSettings) {
  const p = CalculationMethod[METHODS[s.method]]();
  p.highLatitudeRule = HighLatitudeRule[RULES[s.rule]];
  p.madhab = s.hanafi ? Madhab.Hanafi : Madhab.Shafi;
  p.polarCircleResolution = PolarCircleResolution.Unresolved;
  // Umm al-Qura puts isha two hours after maghrib in Ramadan, instead of one and a half.
  if (METHODS[s.method] === 'UmmAlQura' && umalqura(dayAt(day, s.hijriShift ?? 0)).hm === 9) p.adjustments.isha = 30;
  const t = new PrayerTimes(new Coordinates(s.lat, s.lon), day, p);
  const [fajr, sunrise, asr, maghrib, isha] = [t.fajr, t.sunrise, t.asr, t.maghrib, t.isha].map((x) => (+x - +t.dhuhr) / 6e4);
  return { noon: t.dhuhr, at: fajr < sunrise && sunrise < 0 && maghrib > 0 && isha > maghrib ? { fajr, sunrise, asr, maghrib, isha } : null };
}

/**
 * Two things break down in the far north, and both borrow from the nearest day where they work (aqrab al-ayyam):
 * - no sunrise or sunset at all: the whole day is laid around today's own noon;
 * - a noon sun so low that asr, which is measured from shadows, has no meaning: asr keeps its share of the afternoon.
 */
export function timesFor(day: Date, s: CalcSettings): DayTimes {
  const { noon } = solve(day, s);
  const d = nearest(day, (x) => { const { at } = solve(x, s); return at && { ...at, low: noonHeight(x, s.lat) < 0.75 }; });
  if (!d) { const none = new Date(NaN); return { fajr: none, sunrise: none, dhuhr: none, asr: none, maghrib: none, isha: none }; }
  let asr = d.asr;
  if (d.low || !(asr > 0 && asr < d.maghrib)) {
    const share = nearest(day, (x) => {
      if (noonHeight(x, s.lat) < 0.75) return null;
      const { at } = solve(x, s);
      return at && at.asr > 0 && at.asr < at.maghrib ? at.asr / at.maghrib : null;
    });
    asr = Math.max(5, (share ?? 0.5) * d.maghrib); // Time to pray dhuhr, even when the day is minutes long.
  }
  const at = (min: number, i: number) => new Date(Math.round(+noon / 6e4 + min + s.adjust[i]) * 6e4);
  return { fajr: at(d.fajr, 0), sunrise: at(d.sunrise, 1), dhuhr: at(0, 2), asr: at(asr, 3), maghrib: at(d.maghrib, 4), isha: at(d.isha, 5) };
}

export type Upcoming = { prayer: Prayer; at: Date };

/** Prayers after `now`, in order. Starts from yesterday, since a summer isha can fall after midnight. */
export function upcoming(now: Date, s: CalcSettings, days: number): Upcoming[] {
  const out: Upcoming[] = [];
  for (let d = -1; d < days; d++) {
    const t = timesFor(dayAt(now, d), s);
    for (const prayer of OBLIGATORY) if (t[prayer] > now) out.push({ prayer, at: t[prayer] });
  }
  return out.sort((a, b) => +a.at - +b.at);
}
export const nextPrayer = (now: Date, s: CalcSettings) => upcoming(now, s, 2)[0];

export const hm = (d: Date) =>
  isNaN(+d) ? '–' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

export const qiblaBearing = (lat: number, lon: number) => Qibla(new Coordinates(lat, lon));

const R = Math.PI / 180;
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const h =
    Math.sin(((bLat - aLat) * R) / 2) ** 2 +
    Math.cos(aLat * R) * Math.cos(bLat * R) * Math.sin(((bLon - aLon) * R) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
export const kmToMecca = (lat: number, lon: number) => Math.round(distanceKm(lat, lon, 21.4225, 39.8262));

/** Degrees to turn, -180..180. Positive is to the right. */
export const turnBy = (bearing: number, heading: number) => ((((bearing - heading + 540) % 360) + 360) % 360) - 180;
