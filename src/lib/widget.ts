import { STR, type Lang } from './i18n';
import { dayAt, OBLIGATORY, timesFor, type CalcSettings } from './prayer';

/** What the Android widget reads (WidgetStore.kt). Starts yesterday, since a summer isha can fall after midnight. */
export function widgetData(now: Date, s: CalcSettings, lang: Lang, place: string, days = 60) {
  const L = STR[lang];
  const names = L.prayers.filter((_, i) => i !== 1);
  return {
    rtl: lang === 'ar',
    place,
    title: L.left('%s'),
    open: L.widgetOpen,
    names,
    friday: names.map((x, i) => (i === 1 ? L.friday : x)),
    days: Array.from({ length: days + 1 }, (_, i) => {
      const day = dayAt(now, i - 1), t = timesFor(day, s);
      return { friday: day.getDay() === 5, t: OBLIGATORY.map((p) => +t[p]) };
    }),
  };
}
