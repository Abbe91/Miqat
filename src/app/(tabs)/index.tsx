import { useIsFocused } from 'expo-router';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hijriDate, longDate, prayerName } from '../../lib/i18n';
import { access, askAccess, syncAlerts, type Access } from '../../lib/notify';
import { dayAt, hm, nextPrayer, PRAYERS, timesFor, type Upcoming } from '../../lib/prayer';
import { isRamadan, ramadanNow } from '../../lib/ramadan';
import { excused, flip, has } from '../../lib/track';
import type { Alert } from '../../lib/schedule';
import { calc, place, useStore } from '../../lib/store';
import { Btn, Icon, T, useColors, useLang, Wide } from '../../ui/kit';
import { phaseAt, Sky } from '../../ui/Sky';

function Countdown({ to, color, onDone }: { to: Date; color: string; onDone: () => void }) {
  const left = () => Math.max(0, Math.ceil((+to - Date.now()) / 1000));
  const [s, setS] = useState(left);
  useEffect(() => {
    setS(left());
    const t = setInterval(() => { const n = left(); setS(n); if (n === 0) onDone(); }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [+to]);
  const z = (n: number) => String(n).padStart(2, '0');
  return <T num size={52} w={600} color={color} maxFontSizeMultiplier={1.1} style={{ lineHeight: 62, writingDirection: 'ltr' }}>{`${Math.floor(s / 3600)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`}</T>;
}

export default function Home() {
  const { s, set } = useStore();
  const c = useColors();
  const { L, lang, rtl, dir } = useLang();
  const inset = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  const [now, setNow] = useState(() => new Date());
  const [off, setOff] = useState(0);
  const [acc, setAcc] = useState<Access>('ok');
  const refresh = useCallback(() => { setNow(new Date()); access().then(setAcc).catch(() => {}); }, []);
  useEffect(() => {
    refresh();
    const t = setInterval(() => setNow(new Date()), 60000);
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') { setOff(0); refresh(); } });
    return () => { clearInterval(t); sub.remove(); };
  }, [refresh]);

  const k = calc(s);
  const today = timesFor(dayAt(now, 0), k);
  const next: Upcoming = nextPrayer(now, k);
  const day = dayAt(now, off), t = timesFor(day, k);
  const lite = phaseAt(+now, today) === 'day', ink = lite ? '#0b2f3a' : '#fff';
  const r = ramadanNow(now, s.hijriShift);
  const fasting = isRamadan(next.at, s.hijriShift);
  const title = fasting && next.prayer === 'maghrib' ? L.leftIftar : fasting && next.prayer === 'fajr' ? L.leftFajr : L.left(prayerName(PRAYERS.indexOf(next.prayer), next.at, lang));
  const fix = async () => {
    if (acc === 'denied') return void Linking.openSettings();
    const a = await askAccess(s);
    setAcc(a);
    if (a !== 'denied') syncAlerts(s);
  };
  const cycle = (i: number) => set({ alerts: s.alerts.map((a, j) => (j === i ? (((a + 1) % 3) as Alert) : a)) });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={[dir, { paddingBottom: 24 }]}>
      {focused && <StatusBar style={lite ? 'dark' : 'light'} />}
      <View style={{ height: Math.max(300, Math.min(390, height * 0.45)) + inset.top }}>
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} accessible={false}><Sky now={+now} times={today} rtl={rtl} /></View>
        <View style={{ paddingTop: inset.top + 8, paddingHorizontal: 18 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <Btn onPress={() => router.navigate('/settings')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
              <Icon name="pin" color={ink} /><T w={600} color={ink} numberOfLines={1} style={{ flexShrink: 1 }}>{place(s).name}</T>
            </Btn>
            <T size={15} color={ink}>{hijriDate(now, lang, s.hijriShift)}</T>
          </View>
          <T size={19} w={500} color={ink} style={{ marginTop: 6 }}>{title}</T>
          <Countdown to={next.at} color={ink} onDone={refresh} />
          <T num color={ink}>{`${L.at} ${hm(next.at)}`}</T>
        </View>
      </View>

      {acc !== 'ok' && (
        <Btn onPress={fix} style={{ backgroundColor: c.hot, paddingHorizontal: 18, paddingVertical: 12 }}>
          <T w={500} center color={c.on}>{acc === 'ask' ? L.enable : acc === 'denied' ? L.denied : L.exact}</T>
        </Btn>
      )}

      {(r.day > 0 || r.until <= 60) && (
        <Btn onPress={() => router.push('/ramadan')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: c.soft, borderBottomWidth: 1, borderColor: c.line }}>
          <Icon name="moon" color={c.sea} />
          <View style={{ flex: 1 }}>
            <T w={600}>{r.day ? L.ramadanDay(r.day) : L.ramadanIn(r.until)}</T>
            {r.day > 0 && <T num size={14} color={c.mut}>{`${L.suhoorEnd} ${hm(today.fajr)} · ${L.iftar} ${hm(today.maghrib)}`}</T>}
          </View>
          <Icon name={rtl ? 'left' : 'right'} color={c.mut} />
        </Btn>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6, borderBottomWidth: 1, borderColor: c.line }}>
        <Btn accessibilityLabel={L.prev} onPress={() => setOff(off - 1)} style={{ width: 44, alignItems: 'center' }}><Icon name={rtl ? 'right' : 'left'} color={c.ink} /></Btn>
        <Btn onPress={() => setOff(0)} style={{ flex: 1 }}>
          <T center w={600}>{off ? longDate(day, lang) : `${L.today} · ${longDate(day, lang)}`}</T>
          <T center size={14} color={off ? c.sea : c.mut}>{off ? `${hijriDate(day, lang, s.hijriShift)} · ${L.back}` : hijriDate(day, lang, s.hijriShift)}</T>
        </Btn>
        <Btn accessibilityLabel={L.next} onPress={() => setOff(off + 1)} style={{ width: 44, alignItems: 'center' }}><Icon name={rtl ? 'left' : 'right'} color={c.ink} /></Btn>
      </View>

      {PRAYERS.map((p, i) => {
        const sun = i === 1, on = !sun && p === next.prayer && +t[p] === +next.at, a = s.alerts[i];
        const color = on ? c.on : sun ? c.mut : c.ink;
        const n = i ? i - 1 : 0, past = !sun && t[p] <= now, did = past && has(s.prayed, day, n);
        return (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'center', minHeight: sun ? 42 : 52, paddingHorizontal: 18, gap: 12, backgroundColor: on ? c.sea : 'transparent' }}>
            {past && !excused(s.prayed, day) ? (
              <Btn accessibilityRole="checkbox" accessibilityState={{ checked: did }} accessibilityLabel={`${prayerName(i, day, lang)}, ${L.prayedIt}`} hitSlop={8} onPress={() => set({ prayed: flip(s.prayed, day, 1 << n) })}>
                <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: did ? c.sea : c.mut, backgroundColor: did ? c.sea : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{did && <Icon name="check" color={c.on} size={16} />}</View>
              </Btn>
            ) : <View style={{ width: 26 }} />}
            <T w={sun ? 400 : 500} color={color} style={{ flex: 1 }}>{prayerName(i, day, lang)}</T>
            <T num size={sun ? 16 : 20} w={sun ? 400 : 500} color={color}>{hm(t[p])}</T>
            {sun ? <View style={{ width: 44 }} /> : (
              <Btn accessibilityLabel={`${prayerName(i, day, lang)}: ${L.alert[a]}`} onPress={() => cycle(i)} style={{ width: 44, alignItems: 'center' }}>
                <Icon name={['sound', 'bell', 'off'][a]} color={on ? c.on : a === 2 ? c.mut : c.sea} />
              </Btn>
            )}
          </View>
        );
      })}
      <View style={{ padding: 18, gap: 14 }}>
        <Wide label={L.tracker} onPress={() => router.push('/tracker')} />
        <Wide label={L.month} onPress={() => router.push('/month')} />
        {!r.day && r.until > 60 && <Wide label={L.ramadan} onPress={() => router.push('/ramadan')} />}
        <View style={{ gap: 8 }}>
          <T w={600}>{L.nearby}</T>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[[L.mosques, L.mosqueQuery], [L.halal, L.halalQuery]].map(([label, q]) => (
              <View key={label} style={{ flex: 1 }}><Wide label={label} onPress={() => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`)} /></View>
            ))}
          </View>
        </View>
        <T size={14} color={c.mut}>{L.foot}</T>
      </View>
    </ScrollView>
  );
}
