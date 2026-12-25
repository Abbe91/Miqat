import test from 'node:test';
import assert from 'node:assert/strict';
import { dayAt, hm, kmToMecca, nextPrayer, OBLIGATORY, PRAYERS, qiblaBearing, timesFor, turnBy, type CalcSettings } from '../src/lib/prayer';
import { CITIES } from '../src/lib/cities';
import { planAlerts, type Alert } from '../src/lib/schedule';
import { hijriDate, longDate, prayerName } from '../src/lib/i18n';
import { ADHKAR, DUAS, forTime } from '../src/lib/adhkar';
import { fastCount, isRamadan, JUZ, ramadan, ramadanNow } from '../src/lib/ramadan';
import { EXCUSED, dayKey, flip, share, streak, type Prayed } from '../src/lib/track';
import { DUAS_EN, EN } from '../src/lib/adhkar-en';
import { STR } from '../src/lib/i18n';
import { QURAN } from '../src/lib/content';
import { parseTranslation } from '../src/lib/quranenc';
import { disturbed, ease, headingOf } from '../src/lib/compass';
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
  const s = { ...base, lang: 'ar' as const, before: 0, suhoor: 0, alerts: [0, 2, 1, 0, 0, 0] as Alert[] };
  for (const now of [new Date(2026, 11, 25, 9), new Date(2027, 5, 21, 0, 5)]) {
    const p = planAlerts(now, s, 'x', 14, 62);
    assert.equal(p.length, 62);
    assert.ok(p.every((x, i) => x.at > now && (!i || +x.at >= +p[i - 1].at)));
  }
  assert.ok(planAlerts(new Date(2026, 11, 26, 9), s, 'x', 1, 62)[0].kind === 'silent');
  assert.equal(planAlerts(new Date(), { ...s, alerts: [2, 2, 2, 2, 2, 2] }, 'x', 12, 62).length, 0);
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
  const p = planAlerts(new Date(2026, 11, 25, 9), { ...base, lang: 'sv', before: 0, suhoor: 0, alerts: [0, 2, 0, 0, 0, 0] }, 'x', 3, 62).slice(0, -1);
  assert.ok(p.every((x) => (x.kind === 'fajr') === x.title.includes('Fajr')) && p.some((x) => x.kind === 'fajr'));
});
test('reminders come before their prayer, only for prayers that alert', () => {
  const p = planAlerts(new Date(2026, 11, 25, 9), { ...base, lang: 'sv', before: 15, suhoor: 0, alerts: [0, 2, 0, 0, 2, 0] }, 'x', 3, 62).slice(0, -1);
  assert.equal(p[0].title, 'Jumuah om 15 minuter');
  assert.equal(hm(p[0].at), '11:58');
  assert.ok(p.every((x, i) => x.kind !== 'soon' || +p[i + 1].at - +x.at === 15 * 6e4));
  assert.ok(!p.some((x) => x.title.includes('Maghrib')));
  // Inside the last 15 minutes the reminder is already past.
  assert.equal(planAlerts(new Date(2026, 11, 25, 12, 5), { ...base, lang: 'sv', before: 15, suhoor: 0, alerts: [0, 2, 0, 0, 0, 0] }, 'x', 1, 62)[0].kind, 'adhan');
});
test('Kiruna changes steadily through the polar night and the midnight sun', () => {
  const s = { ...base, lat: 67.8558, lon: 20.2253 };
  const wall = (d: Date) => d.getHours() * 60 + d.getMinutes();
  let worst = 0;
  for (let i = 1; i < 365; i++) for (const p of ['dhuhr', 'asr', 'maghrib', 'sunrise'] as const) {
    const a = timesFor(new Date(2027, 0, i, 12), s)[p], b = timesFor(new Date(2027, 0, i + 1, 12), s)[p];
    if (a.getTimezoneOffset() !== b.getTimezoneOffset()) continue;
    const d = Math.abs(wall(b) - wall(a));
    worst = Math.max(worst, Math.min(d, 1440 - d));
  }
  assert.ok(worst <= 30, `${worst} minutes`);
});
test('morning and evening adhkar', () => {
  for (const time of ['m', 'e'] as const) {
    const l = forTime(time);
    assert.ok(l.length >= 14);
    assert.equal(new Set(l.map((x) => x.id)).size, l.length);
    assert.ok(l.every((x) => x.count > 0 && x.text.length > 5 && x.srcAr && x.srcSv));
  }
  assert.ok(forTime('m').some((x) => x.text.includes('أَصْبَحْنَا')) && !forTime('m').some((x) => x.text.startsWith('أَمْسَيْنَا')));
  assert.ok(DUAS.every((d) => d.text && d.text.length < 260), 'a verse was not cut where expected');
  assert.ok(ADHKAR.length > 20 && DUAS.length > 12);
});
test('Quran text only uses marks the font can draw', () => {
  const all = QURAN.flatMap((s) => s.v).join('') + ADHKAR.map((x) => x.text).join('') + DUAS.map((x) => x.text).join('');
  assert.ok(!/[\u0656\u0657\u065E]/.test(all));
  assert.equal((all.match(/[\u08F0-\u08F2]/g) ?? []).length > 6600, true);
  const letters = (t: string) => t.replace(/[\u0656\u0657\u065E\u08F0-\u08F2]/g, '');
  quran.forEach((s, i) => s.v.forEach((v, j) => assert.equal(letters(QURAN[i].v[j]), letters(v))));
});
test('Ramadan 1448 begins 8 February 2027, and moves with the correction', () => {
  assert.equal(ramadan(1448).start.toDateString(), 'Mon Feb 08 2027');
  assert.equal(ramadan(1448, 1).start.toDateString(), 'Sun Feb 07 2027');
  assert.equal(ramadan(1448, -1).start.toDateString(), 'Tue Feb 09 2027');
  const at = (m: number, d: number, shift = 0) => { const r = ramadanNow(new Date(2027, m - 1, d, 0, 5), shift); return [r.year, r.day, r.until]; };
  assert.deepEqual(at(2, 7), [1448, 0, 1]);
  assert.deepEqual(at(2, 8), [1448, 1, 0]);
  assert.deepEqual(at(2, 8, -1), [1448, 0, 1]);
  assert.deepEqual(at(3, 8), [1448, 29, 0]);
  assert.equal(at(3, 9)[0], 1449);
  assert.equal(ramadanNow(new Date(2026, 11, 25)).until, 45);
  assert.ok(isRamadan(new Date(2027, 1, 8, 23, 59)) && !isRamadan(new Date(2027, 1, 7, 23, 59)));
});
test('suhoor reminder and iftar title only in Ramadan', () => {
  const s = { ...base, lang: 'sv' as const, before: 0, suhoor: 45, alerts: [2, 2, 2, 2, 0, 2] as Alert[] };
  const inside = planAlerts(new Date(2027, 1, 10, 0, 30), s, 'x', 1, 62);
  assert.deepEqual(inside.slice(0, 2).map((x) => x.title), ['Suhur: 45 minuter till fajr', 'Dags för iftar och maghrib']);
  assert.equal(+timesFor(new Date(2027, 1, 10, 12), base).fajr - +inside[0].at, 45 * 6e4);
  assert.equal(planAlerts(new Date(2027, 3, 10, 0, 30), s, 'x', 1, 62)[0].title, 'Det är dags för Maghrib');
});
test('Umm al-Qura isha is two hours after maghrib in Ramadan only', () => {
  const gap = (d: Date) => { const t = timesFor(d, { ...base, method: 2 }); return (+t.isha - +t.maghrib) / 6e4; };
  assert.equal(gap(new Date(2027, 1, 10, 12)), 120);
  assert.equal(gap(new Date(2027, 0, 10, 12)), 90);
});
test('fasting tally and juz starts', () => {
  assert.deepEqual(fastCount({ days: { 1: 1, 2: 2, 3: 2 }, made: 1 }), { fasted: 1, owed: 1 });
  assert.deepEqual(fastCount(undefined), { fasted: 0, owed: 0 });
  assert.equal(JUZ.length, 30);
  assert.ok(JUZ.every(([a, v], i) => QURAN[a - 1].v[v - 1] && (!i || a > JUZ[i - 1][0] || v > JUZ[i - 1][1])));
});
test('widget marks Ramadan days', () => {
  const d = widgetData(new Date(2027, 1, 8, 9), base, 'ar', 'x');
  assert.deepEqual(d.days.slice(0, 3).map((x) => x.ramadan), [false, true, true]);
});
test('prayer streak: today never breaks it, excused days are skipped', () => {
  const now = new Date(2027, 0, 10, 14), at = (i: number) => new Date(2027, 0, 10 + i, 12);
  let p: Prayed = {};
  for (const i of [-1, -2, -4]) p[dayKey(at(i))] = 31;
  assert.equal(streak(p, now), 2);
  p = flip(p, at(-3), EXCUSED);
  assert.equal(streak(p, now), 3);
  p[dayKey(at(0))] = 31;
  assert.equal(streak(p, now), 4);
  assert.equal(share({}, now), null);
  assert.equal(share({ [dayKey(at(-2))]: 31, [dayKey(at(-1))]: 0b00011 }, now), 70);
  assert.deepEqual(flip(flip({}, at(0), 1), at(0), 1), {});
});
test('English covers everything the others do', () => {
  assert.deepEqual(ADHKAR.map((x) => x.id).filter((id) => !EN[id]), []);
  assert.equal(DUAS_EN.length, DUAS.length);
  const shape = (o: object) => Object.entries(o).map(([k, v]) => `${k}:${Array.isArray(v) ? v.length : typeof v}`).sort();
  assert.deepEqual(shape(STR.en), shape(STR.ar));
  assert.deepEqual(shape(STR.sv), shape(STR.ar));
});

/** A file laid out like QuranEnc's: a block of comments, the header, then every verse. */
const file = (row: (s: number, a: number) => string) =>
  '\uFEFF"# Title: don\'t change, ""quoted"""\r\n# Source: https://quranenc.com, V1.0\r\nid,sura,aya,translation,footnotes\r\n' + QURAN.flatMap((s) => s.v.map((_, i) => row(s.n, i + 1))).filter(Boolean).join('\r\n') + '\r\n';
const counts = QURAN.map((s) => s.v.length);
test('translation file: every verse, with commas, quotes and notes over several lines kept', () => {
  const t = parseTranslation(file((s, a) => (s === 2 && a === 3 ? '10,2,3,"He said: ""Yes, 3""[1]","[1] One.\n[2] Two, more."' : `0,${s},${a},v${s}-${a},`)), counts);
  assert.equal(t.flat().length, 6236);
  assert.deepEqual(t[1][2], { t: 'He said: "Yes, 3"[1]', f: '[1] One.\n[2] Two, more.' });
  assert.deepEqual(t[113][5], { t: 'v114-6', f: '' });
});
test('translation file: verse numbers go only when the whole file has them', () => {
  assert.equal(parseTranslation(file((s, a) => `0,${s},${a},(${a}) text,`), counts)[1][254].t, 'text');
  assert.equal(parseTranslation(file((s, a) => `0,${s},${a},${s === 2 && a === 7 ? '7. text' : 'text'},`), counts)[1][6].t, '7. text');
});
test('translation file: anything incomplete is refused', () => {
  const ok = (s: number, a: number) => `0,${s},${a},x,`;
  assert.throws(() => parseTranslation(file((s, a) => (s === 5 && a === 9 ? '' : ok(s, a))), counts));
  assert.throws(() => parseTranslation(file((s, a) => (s === 114 && a === 6 ? '' : ok(s, a))), counts));
  assert.throws(() => parseTranslation(file((s, a) => (s === 2 ? `0,2,${a},,` : ok(s, a))), counts));
  assert.throws(() => parseTranslation('<html>Not found</html>', counts));
});

/** The rotation of a phone turned to `yaw`, then raised by `pitch` and rolled by `roll`: rows east, north, up. */
function held(yaw: number, pitch: number, roll: number) {
  const r = Math.PI / 180, [sy, cy, sp, cp, sr, cr] = [yaw, pitch, roll].flatMap((x) => [Math.sin(x * r), Math.cos(x * r)]);
  const mul = (a: number[], b: number[]) => a.map((_, i) => [0, 1, 2].reduce((t, k) => t + a[Math.floor(i / 3) * 3 + k] * b[k * 3 + (i % 3)], 0));
  return mul(mul([cy, sy, 0, -sy, cy, 0, 0, 0, 1], [1, 0, 0, 0, cp, -sp, 0, sp, cp]), [cr, 0, sr, 0, 1, 0, -sr, 0, cr]);
}
test('compass: tilting or raising the phone does not move the direction', () => {
  for (let yaw = 0; yaw < 360; yaw += 15) {
    for (const roll of [-40, 0, 40]) for (const pitch of [-30, 0, 20, 45]) assert.ok(Math.abs(turnBy(headingOf({ matrix: held(yaw, pitch, roll), declination: 5 }, false).deg, yaw + 5)) < 0.01, `${yaw} ${pitch} ${roll}`);
    let upright = false;
    for (let pitch = 0; pitch <= 110; pitch += 2) {
      const h = headingOf({ matrix: held(yaw, pitch, 0), declination: 0 }, upright);
      upright = h.upright;
      assert.ok(Math.abs(turnBy(h.deg, yaw)) < 0.01, `${yaw} raised ${pitch}`);
    }
    assert.ok(upright);
  }
});
test('compass: the dial reaches the reading, by the short way, and magnets are noticed', () => {
  let a = 350, turned = 0;
  for (let i = 0; i < 60; i++) { const b = ease(a, 20, 33); turned += Math.abs(turnBy(b, a)); a = b; }
  assert.equal(a, 20);
  assert.ok(Math.abs(turned - 30) < 0.01);
  assert.equal(disturbed({ field: 51, expected: 51 }), false);
  assert.equal(disturbed({ field: 0, expected: 51 }), false);
  assert.equal(disturbed({ field: 110, expected: 51 }), true);
});
