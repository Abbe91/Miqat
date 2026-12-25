import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { QURAN } from '../lib/content';
import { dayAt, hm, timesFor } from '../lib/prayer';
import { fastCount, JUZ, ramadanNow, type Fast } from '../lib/ramadan';
import { calc, place, useStore } from '../lib/store';
import { Btn, Page, Seg, T, useColors, useLang, Wide } from '../ui/kit';

const COLS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const, IDX = [0, 2, 3, 4, 5];
const DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

type Now = ReturnType<typeof ramadanNow>;

/** The month's times as one card, drawn so that it can be sent on as a picture. */
function Schedule({ r }: { r: Now }) {
  const { s } = useStore();
  const c = useColors();
  const { L, lang, dir } = useLang();
  const card = useRef<ComponentRef<typeof View>>(null);
  const [failed, setFailed] = useState(false);
  const rows = useMemo(() => {
    const k = calc(s);
    return DAYS.map((n) => { const d = dayAt(r.start, n - 1), t = timesFor(d, k); return { n, d, t: COLS.map((p) => hm(t[p])) }; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, +r.start]);
  const share = async () => {
    setFailed(false);
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: L.share });
    } catch { setFailed(true); }
  };
  const head = { color: c.mut, size: 11.5, center: true, numberOfLines: 1, maxFontSizeMultiplier: 1 } as const;
  return (
    <>
      <View ref={card} collapsable={false} style={[dir, { marginHorizontal: -10, backgroundColor: c.bg }]}>
        <View style={{ backgroundColor: '#0d5c6b', paddingVertical: 14, paddingHorizontal: 12, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
          <T center size={20} w={600} color="#fff" maxFontSizeMultiplier={1.1}>{L.imsakiyya(r.year)}</T>
          <T center size={14} color="#d5e9ec" maxFontSizeMultiplier={1.1}>{place(s).name}</T>
        </View>
        <View style={{ flexDirection: 'row', paddingVertical: 6 }}>
          <T {...head} style={{ width: 26 }}>{L.day}</T><T {...head} style={{ width: 46 }}>{L.date}</T>
          {IDX.map((i) => <T key={i} {...head} color={i === 0 || i === 4 ? c.sea : c.mut} w={i === 0 || i === 4 ? 600 : 400} style={{ flex: 1 }}>{i === 0 && lang === 'ar' ? L.suhoorEnd : i === 4 ? L.iftar : L.prayers[i]}</T>)}
        </View>
        {rows.map((x) => {
          const on = x.n === r.day, ink = on ? c.on : c.ink;
          return (
            <View key={x.n} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderTopWidth: 1, borderColor: c.line, backgroundColor: on ? c.sea : 'transparent' }}>
              <T num center size={13} w={600} color={ink} maxFontSizeMultiplier={1} style={{ width: 26 }}>{x.n}{x.n > r.length ? '*' : ''}</T>
              <T num center size={12} color={on ? c.on : c.mut} maxFontSizeMultiplier={1} style={{ width: 46 }}>{`\u2066${x.d.getDate()}/${x.d.getMonth() + 1}\u2069`}</T>
              {x.t.map((v, j) => <T key={j} num center size={13} w={j === 0 || j === 3 ? 600 : 400} color={ink} maxFontSizeMultiplier={1} style={{ flex: 1 }}>{v}</T>)}
            </View>
          );
        })}
        <T center size={12} color={c.mut} maxFontSizeMultiplier={1.1} style={{ paddingVertical: 8, borderTopWidth: 1, borderColor: c.line }}>{`${r.length < 30 ? `* ${L.day30} ` : ''}${L.foot}  ·  ${L.madeWith}`}</T>
      </View>
      {Platform.OS !== 'web' && <Wide label={L.share} onPress={share} />}
      {failed && <T size={14} color={c.hot}>{L.shareFail}</T>}
      <T size={14} color={c.mut}>{L.startNote}</T>
    </>
  );
}

function Grid({ render }: { render: (n: number) => { fill: string; ink: string; label: string; ring?: boolean; off?: boolean; onPress: () => void } }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 10 }}>
      {DAYS.map((n) => {
        const x = render(n);
        return (
          <View key={n} style={{ width: `${100 / 6}%`, alignItems: 'center' }}>
            <Btn disabled={x.off} accessibilityLabel={x.label} onPress={() => { Haptics.selectionAsync().catch(() => {}); x.onPress(); }}
              style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', backgroundColor: x.fill, borderWidth: 2, borderColor: x.ring ? c.hot : 'transparent', opacity: x.off ? 0.45 : 1 }}>
              <T num center w={600} color={x.ink} maxFontSizeMultiplier={1.1}>{n}</T>
            </Btn>
          </View>
        );
      })}
    </View>
  );
}
function Figure({ value, label, color }: { value: number; label: string; color: string }) {
  const c = useColors();
  return <View style={{ flex: 1 }}><T num center size={38} w={600} color={color} maxFontSizeMultiplier={1.1}>{value}</T><T center size={14} color={c.mut}>{label}</T></View>;
}

function Fasting({ r }: { r: Now }) {
  const { s, set } = useStore();
  const c = useColors();
  const { L } = useLang();
  // Until the next Ramadan starts, last year's days are the ones still being made up.
  const year = r.day ? r.year : s.fasts[r.year - 1] ? r.year - 1 : r.year;
  const f = s.fasts[year] ?? { days: {}, made: 0 }, n = fastCount(f);
  const save = (x: typeof f) => set({ fasts: { ...s.fasts, [year]: x } });
  const last = year < r.year ? 30 : r.day;
  return (
    <>
      <View style={{ flexDirection: 'row' }}><Figure value={n.fasted} label={L.fasted} color={c.sea} /><Figure value={n.owed} label={L.owed} color={n.owed ? c.hot : c.mut} /></View>
      <Grid render={(d) => {
        const x = f.days[d] ?? 0;
        return {
          fill: x === 1 ? c.sea : x === 2 ? c.hot : c.soft, ink: x ? c.on : c.ink, ring: d === r.day && year === r.year && x !== 2, off: d > last, label: L.fastDay(d, x),
          onPress: () => { const days = { ...f.days }; if (x === 2) delete days[d]; else days[d] = (x + 1) as Fast; save({ days, made: Math.min(f.made, Object.values(days).filter((v) => v === 2).length) }); },
        };
      }} />
      <T size={14} color={c.mut}>{`${r.day || year < r.year ? L.fastTip : L.ramadanIn(r.until)} ${L.private}`}</T>
      {n.owed > 0 && <Wide label={L.madeUp} onPress={() => save({ ...f, made: f.made + 1 })} />}
      {f.made > 0 && <Btn onPress={() => save({ ...f, made: f.made - 1 })}><T center color={c.sea}>{`${L.madeUp} (${f.made}) · ${L.undo}`}</T></Btn>}
    </>
  );
}

function Khatma({ r }: { r: Now }) {
  const { s, set } = useStore();
  const c = useColors();
  const { L, lang } = useLang();
  const read = s.khatma.juz;
  const next = DAYS.find((n) => !read.includes(n)) ?? 1;
  const [sura, verse] = JUZ[next - 1];
  const late = r.day - 1 - read.length; // Today's own juz is not late until tomorrow.
  const toggle = (n: number) => {
    const juz = read.includes(n) ? read.filter((x) => x !== n) : [...read, n];
    if (juz.length < 30) return set({ khatma: { ...s.khatma, juz } });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    set({ khatma: { juz: [], done: s.khatma.done + 1 } });
  };
  return (
    <>
      <View style={{ backgroundColor: c.soft, borderRadius: 16, padding: 16, gap: 10 }}>
        <View><T size={22} w={600}>{L.juz(next)}</T><T size={14} color={c.mut}>{`${lang === 'ar' ? QURAN[sura - 1].ar : QURAN[sura - 1].sv} · ${verse}`}</T></View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn onPress={() => router.push({ pathname: '/sura/[id]', params: { id: sura, v: verse } })} style={{ flex: 1, backgroundColor: c.sea, borderRadius: 12 }}><T center w={500} color={c.on}>{L.read}</T></Btn>
          <Btn onPress={() => toggle(next)} style={{ flex: 1, borderWidth: 2, borderColor: c.sea, borderRadius: 12 }}><T center w={500} color={c.sea}>{L.markRead}</T></Btn>
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.soft, overflow: 'hidden' }}><View style={{ height: 6, width: `${(read.length / 30) * 100}%`, backgroundColor: c.sea }} /></View>
        <T size={14} color={c.mut}>{`${L.khatma(read.length)}${r.day ? ` · ${late > 0 && !s.khatma.done ? L.behind(late) : L.ahead}` : ''}`}</T>
        {s.khatma.done > 0 && <T w={600} color={c.sea}>{L.khatmaDone(s.khatma.done)}</T>}
      </View>
      <Grid render={(n) => { const on = read.includes(n); return { fill: on ? c.sea : c.soft, ink: on ? c.on : c.ink, label: `${L.juz(n)}${on ? `, ${L.markRead}` : ''}`, onPress: () => toggle(n) }; }} />
      <T size={14} color={c.mut}>{`${L.juzTip} ${L.onePerDay}`}</T>
    </>
  );
}

export default function RamadanScreen() {
  const { s } = useStore();
  const c = useColors();
  const { L } = useLang();
  const [tab, setTab] = useState(0);
  const r = ramadanNow(new Date(), s.hijriShift);
  return (
    <Page key={tab}>
      <Btn onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ alignSelf: 'flex-start' }}><T color={c.sea} w={500}>{L.done}</T></Btn>
      <T size={26} w={600}>{r.day ? L.ramadanDay(r.day) : L.ramadanIn(r.until)}</T>
      <Seg items={L.tabsR} value={tab} onChange={setTab} />
      {tab === 0 ? <Schedule r={r} /> : tab === 1 ? <Fasting r={r} /> : <Khatma r={r} />}
    </Page>
  );
}
