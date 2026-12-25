import test from 'node:test';
import assert from 'node:assert/strict';
import { dayAt, hm, kmToMecca, nextPrayer, OBLIGATORY, PRAYERS, qiblaBearing, timesFor, turnBy, type CalcSettings } from '../src/lib/prayer';
import { CITIES } from '../src/lib/cities';
import { planAlerts, type Alert } from '../src/lib/schedule';
import { hijriDate, longDate, prayerName } from '../src/lib/i18n';
import { widgetData } from '../src/lib/widget';
import quran from '../src/data/quran.json';

const base: CalcSettings = { lat: 57.7089, lon: 11.9746, method: 0, rule: 0, hanafi: false, adjust: [0, 0, 0, 0, 0, 0] };
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);
const list = (d: Date, s = base) => PRAYERS.map((p) => hm(timesFor(d, s)[p]));

test('Göteborg matches the times approved in the prototype', () => {
  assert.deepEqual(list(day(2026, 12, 25)), ['06:26', '08:56', '12:13', '13:19', '15:29', '17:52']);
  assert.deepEqual(list(day(2027, 6, 21)), ['03:20', '04:11', '13:15', '17:50', '22:17', '23:07']);
});
test('every city, every day of 2027, every rule: valid and in order', () => {
  for (const c of CITIES) for (let r = 0; r < 3; r++) for (let i = 0; i < 365; i++) {
    const t = timesFor(new Date(2027, 0, 1 + i, 12), { ...base, lat: c.lat, lon: c.lon, rule: r });
    const v = PRAYERS.map((p) => +t[p]);
    assert.ok(v.every((x) => !isNaN(x)), `${c.sv} rule ${r} day ${i}`);
    assert.ok(v.every((x, k) => !k || x > v[k - 1]), `${c.sv} rule ${r} day ${i} order ${PRAYERS.map((p) => hm(t[p]))}`);
  }
});
test('summer isha after midnight is still the next prayer', () => {
  const n = nextPrayer(new Date(2027, 5, 21, 0, 30), { ...base, rule: 2 });
  assert.equal(n.at.getDate(), 21);
  assert.equal(hm(n.at), '01:14');
});
test('after isha comes tomorrow fajr', () => {
  const n = nextPrayer(new Date(2026, 11, 25, 20), base);
  assert.equal(n.prayer, 'fajr');
  assert.equal(n.at.getDate(), 26);
});
test('minute adjustments and Hanafi asr apply', () => {
  const t = timesFor(day(2026, 12, 25), { ...base, adjust: [5, 0, 0, 0, -3, 0] });
  assert.equal(hm(t.fajr), '06:31');
  assert.equal(hm(t.maghrib), '15:26');
  assert.ok(timesFor(day(2027, 4, 1), { ...base, hanafi: true }).asr > timesFor(day(2027, 4, 1), base).asr);
});
test('iPhone plan stays under 64 notifications, in order, and respects switches', () => {
  const s = { ...base, lang: 'ar' as const, alerts: [0, 2, 1, 0, 0, 0] as Alert[] };
  for (const now of [new Date(2026, 11, 25, 9), new Date(2027, 5, 21, 0, 5)]) {
    const p = planAlerts(now, s, 'x', 12);
    assert.ok(p.length <= 62 && p.length >= 55, String(p.length));
    assert.ok(p.every((x, i) => x.at > now && (!i || +x.at >= +p[i - 1].at)));
  }
  assert.ok(planAlerts(new Date(2026, 11, 26, 9), s, 'x', 1)[0].silent);
  assert.equal(planAlerts(new Date(), { ...s, alerts: [2, 2, 2, 2, 2, 2] }, 'x', 12).length, 0);
});
test('daylight saving changes keep local clock times right', () => {
  const a = timesFor(day(2027, 3, 27), base).dhuhr, b = timesFor(day(2027, 3, 28), base).dhuhr;
  assert.equal(b.getHours() - a.getHours(), 1);
});
test('qibla and turning', () => {
  assert.equal(Math.round(qiblaBearing(57.7089, 11.9746)), 139);
  assert.ok(Math.abs(kmToMecca(57.7089, 11.9746) - 4619) < 5);
  assert.equal(turnBy(10, 350), 20);
  assert.equal(turnBy(350, 10), -20);
});
test('dates', () => {
  assert.equal(hijriDate(day(2026, 12, 25), 'ar'), '16 رجب 1448');
  assert.equal(longDate(day(2026, 12, 25), 'sv'), 'fredag 25 december');
  assert.equal(prayerName(2, day(2026, 12, 25), 'ar'), 'الجمعة');
  assert.equal(dayAt(new Date(2026, 11, 31, 23, 59), 1).getFullYear(), 2027);
  assert.equal(OBLIGATORY.length, 5);
});
test('Quran is complete', () => {
  assert.equal(quran.length, 114);
  assert.equal(quran.reduce((a, s) => a + s.v.length, 0), 6236);
  assert.ok(quran.every((s) => s.v.every((v) => v.length > 0)));
});
test('widget data starts before now, covers weeks, and names Friday', () => {
  const now = new Date(2026, 11, 25, 9), d = widgetData(now, base, 'ar', 'يوتبوري');
  assert.equal(d.days.length, 61);
  assert.equal(d.title.replace('%s', d.friday[1]), 'باقي على صلاة الجمعة');
  assert.deepEqual(d.names, ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء']);
  const flat = d.days.flatMap((x) => x.t);
  assert.ok(flat.every((x, i) => Number.isInteger(x) && (!i || x > flat[i - 1])));
  assert.equal(flat.find((x) => x > +now), +nextPrayer(now, base).at);
  assert.ok(d.days[1].friday && !d.days[0].friday);
});
test('only fajr gets the fajr adhan', () => {
  const p = planAlerts(new Date(2026, 11, 25, 9), { ...base, lang: 'sv', alerts: [0, 2, 0, 0, 0, 0] }, 'x', 3).slice(0, -1);
  assert.ok(p.every((x) => x.fajr === x.title.includes('Fajr')) && p.some((x) => x.fajr));
});
