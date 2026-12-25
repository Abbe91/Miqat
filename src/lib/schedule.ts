import { PRAYERS, upcoming, type CalcSettings } from './prayer';
import { prayerName, STR, type Lang } from './i18n';

export type Alert = 0 | 1 | 2; // sound, silent, off
export type Planned = { at: Date; title: string; body: string; silent: boolean; fajr: boolean };

/** The notifications to hand to the phone. The last one asks the person to open the app, which renews them. */
export function planAlerts(now: Date, s: CalcSettings & { alerts: Alert[]; lang: Lang }, place: string, days: number): Planned[] {
  const L = STR[s.lang];
  const all = upcoming(now, s, days);
  const out: Planned[] = all.flatMap(({ prayer, at }) => {
    const i = PRAYERS.indexOf(prayer);
    if (s.alerts[i] === 2) return [];
    const hhmm = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
    return [{ at, title: L.now(prayerName(i, at, s.lang)), body: `${place} · ${hhmm}`, silent: s.alerts[i] === 1, fajr: prayer === 'fajr' }];
  });
  if (out.length) out.push({ at: new Date(+out[out.length - 1].at + 60 * 60e3), title: L.renew, body: L.renewBody, silent: true, fajr: false });
  return out;
}
