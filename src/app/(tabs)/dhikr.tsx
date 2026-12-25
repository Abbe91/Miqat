import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { DUAS, duaIn, forTime, meaning, source } from '../../lib/adhkar';
import { DHIKR } from '../../lib/content';
import { useStore } from '../../lib/store';
import { Btn, Page, Q, Seg, T, useColors, useLang, Wide } from '../../ui/kit';

const tick = () => Haptics.selectionAsync().catch(() => {});
const done = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

/** The day's morning or evening adhkar. Tap a card to count; it starts afresh each day. */
function Adhkar({ time }: { time: 'm' | 'e' }) {
  const { s, set } = useStore();
  const c = useColors();
  const { L, lang } = useLang();
  const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const said = s.said.day === day ? s.said.n : {};
  const list = forTime(time);
  const count = (id: string) => said[`${time}-${id}`] ?? 0;
  const full = list.filter((x) => count(x.id) >= x.count).length;
  const save = (n: Record<string, number>) => set({ said: { day, n } });
  return (
    <>
      <View style={{ gap: 8 }}>
        <T size={24} w={600}>{time === 'm' ? L.morningTitle : L.eveningTitle}</T>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.soft, overflow: 'hidden' }}><View style={{ height: 6, width: `${(full / list.length) * 100}%`, backgroundColor: c.sea }} /></View>
        <T size={14} color={c.mut}>{L.progress(full, list.length)}</T>
      </View>
      {list.map((x) => {
        const n = count(x.id), ok = n >= x.count;
        const tap = () => { if (ok) return; save({ ...said, [`${time}-${x.id}`]: n + 1 }); (n + 1 === x.count ? done : tick)(); };
        return (
          <Btn key={x.id} onPress={tap} accessibilityLabel={`${x.text}. ${ok ? L.said : `${n} / ${x.count}`}`} style={{ borderWidth: 2, borderColor: ok ? c.sea : c.line, backgroundColor: ok ? c.soft : 'transparent', borderRadius: 16, padding: 14, gap: 8 }}>
            <Q size={22}>{x.text}</Q>
            {!!meaning(x, lang) && <T size={15}>{meaning(x, lang)}</T>}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <T size={14} color={c.mut} style={{ flex: 1 }}>{`${source(x, lang)} · ${L.times(x.count)}`}</T>
              <View style={{ minWidth: 72, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: ok ? c.sea : c.soft }}>
                <T num center w={600} color={ok ? c.on : c.sea}>{ok ? L.said : `\u2066${n} / ${x.count}\u2069`}</T>
              </View>
            </View>
          </Btn>
        );
      })}
      <Wide label={L.again} onPress={() => save(Object.fromEntries(Object.entries(said).filter(([k]) => !k.startsWith(`${time}-`))))} />
    </>
  );
}

const ROUND = 33, LEN = 2 * Math.PI * 46;
function Tasbih() {
  const { s, set } = useStore();
  const c = useColors();
  const { L } = useLang();
  const tap = () => {
    if (s.count + 1 < ROUND) { set({ count: s.count + 1 }); tick(); return; }
    set({ count: 0, rounds: s.rounds + 1, dhikr: (s.dhikr + 1) % 3 });
    done();
  };
  return (
    <>
      <Seg items={DHIKR} value={s.dhikr} onChange={(dhikr) => set({ dhikr, count: 0 })} />
      <Btn onPress={tap} accessibilityLabel={`${L.tap}: ${s.count}`} style={{ alignSelf: 'center', width: '76%', maxWidth: 290, aspectRatio: 1, borderRadius: 200, backgroundColor: c.sea, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100">
            <Circle cx="50" cy="50" r="46" fill="none" stroke={c.on} strokeWidth={2.5} opacity={0.25} />
            {s.count > 0 && <Circle cx="50" cy="50" r="46" fill="none" stroke={c.on} strokeWidth={2.5} strokeLinecap="round" strokeDasharray={`${(s.count / ROUND) * LEN} ${LEN}`} transform="rotate(-90 50 50)" />}
          </Svg>
        </View>
        <T num center size={72} w={600} color={c.on} maxFontSizeMultiplier={1}>{s.count}</T>
      </Btn>
      <T center>{`${L.rounds}: ${s.rounds}`}</T>
      <Wide label={L.reset} onPress={() => set({ count: 0, rounds: 0, dhikr: 0 })} />
    </>
  );
}

export default function Dhikr() {
  const c = useColors();
  const { L, lang } = useLang();
  // Opens on what the hour calls for.
  const [tab, setTab] = useState(() => { const h = new Date().getHours(); return h >= 4 && h < 12 ? 0 : h >= 14 ? 1 : 2; });
  return (
    <Page key={tab}>
      <Seg items={[L.morning, L.evening, L.dua, L.tasbih]} value={tab} onChange={setTab} />
      {tab === 0 && <Adhkar time="m" />}
      {tab === 1 && <Adhkar time="e" />}
      {tab === 2 && DUAS.map((d, i) => (
        <View key={d.ar} style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 14, gap: 4 }}>
          <T size={17} w={600}>{duaIn(i, lang).title}</T><Q size={23}>{d.text}</Q>
          {!!duaIn(i, lang).tr && <T>{duaIn(i, lang).tr}</T>}<T size={14} color={c.mut}>{source(d, lang)}</T>
        </View>
      ))}
      {tab === 3 && <Tasbih />}
    </Page>
  );
}
