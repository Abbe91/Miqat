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
};
export type DayTimes = Record<Prayer, Date>;

export const dayAt = (now: Date, offset: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);

export function timesFor(day: Date, s: CalcSettings): DayTimes {
  const p = CalculationMethod[METHODS[s.method]]();
  p.highLatitudeRule = HighLatitudeRule[RULES[s.rule]];
  p.madhab = s.hanafi ? Madhab.Hanafi : Madhab.Shafi;
  p.polarCircleResolution = PolarCircleResolution.AqrabBalad;
  PRAYERS.forEach((k, i) => (p.adjustments[k] = s.adjust[i]));
  // In the far north the sun may not rise or set, or asr can land after sunset.
  // Then use the nearest latitude to the south where the whole day is in order.
  for (let lat = s.lat; ; lat -= 0.25) {
    const t = new PrayerTimes(new Coordinates(lat, s.lon), day, p);
    const ordered = +t.sunrise < +t.dhuhr && +t.dhuhr < +t.asr && +t.asr < +t.maghrib;
    if (ordered || Math.abs(s.lat) < 60 || lat < 60)
      return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
  }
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
