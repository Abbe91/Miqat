import { hm, PRAYERS, upcoming, type CalcSettings } from './prayer';
import { prayerName, STR, type Lang } from './i18n';

export type Alert = 0 | 1 | 2; // adhan, silent, off
/** `soon` is the short reminder before a prayer. */
export type Kind = 'adhan' | 'fajr' | 'soon' | 'silent';
export type Planned = { at: Date; title: string; body: string; kind: Kind };
export type AlertSettings = CalcSettings & { alerts: Alert[]; lang: Lang; before: number };

/** At most `max` notifications for the phone. The last one asks the person to open the app, which renews them. */
export function planAlerts(now: Date, s: AlertSettings, place: string, days: number, max: number): Planned[] {
  const L = STR[s.lang];
  const out: Planned[] = [];
  for (const { prayer, at } of upcoming(now, s, days)) {
    const i = PRAYERS.indexOf(prayer);
    if (s.alerts[i] === 2) continue;
    const name = prayerName(i, at, s.lang), body = `${place} · ${hm(at)}`;
    const early = new Date(+at - s.before * 6e4);
    if (s.before && early > now) out.push({ at: early, title: L.soon(name, s.before), body, kind: 'soon' });
    out.push({ at, title: L.now(name), body, kind: s.alerts[i] === 1 ? 'silent' : prayer === 'fajr' ? 'fajr' : 'adhan' });
  }
  if (!out.length) return out;
  const kept = out.sort((a, b) => +a.at - +b.at).slice(0, max - 1);
  return [...kept, { at: new Date(+kept[kept.length - 1].at + 60 * 60e3), title: L.renew, body: L.renewBody, kind: 'silent' }];
}
