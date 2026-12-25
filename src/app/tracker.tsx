import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { View } from 'react-native';
import { dayAt, OBLIGATORY, timesFor } from '../lib/prayer';
import { calc, useStore } from '../lib/store';
import { EXCUSED, excused, flip, has, share, streak } from '../lib/track';
import { Btn, Icon, Page, T, useColors, useLang } from '../ui/kit';

const DAYS = Array.from({ length: 14 }, (_, i) => i);

export default function Tracker() {
  const { s, set } = useStore();
  const c = useColors();
  const { L } = useLang();
  const now = new Date();
  const names = L.prayers.filter((_, i) => i !== 1);
  const today = timesFor(dayAt(now, 0), calc(s));
  const pct = share(s.prayed, now);
  const mark = (d: Date, bit: number) => { Haptics.selectionAsync().catch(() => {}); set({ prayed: flip(s.prayed, d, bit) }); };
  return (
    <Page>
      <Btn onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ alignSelf: 'flex-start' }}><T color={c.sea} w={500}>{L.done}</T></Btn>
      <T size={26} w={600}>{L.tracker}</T>
      <View style={{ flexDirection: 'row' }}>
        {[[String(streak(s.prayed, now)), L.streak], [pct === null ? '–' : `\u2066${pct}%\u2069`, L.share30]].map(([v, label]) => (
          <View key={label} style={{ flex: 1 }}><T num center size={38} w={600} color={c.sea} maxFontSizeMultiplier={1.1}>{v}</T><T center size={14} color={c.mut}>{label}</T></View>
        ))}
      </View>
      <View>
        <View style={{ flexDirection: 'row', paddingBottom: 6 }}>
          <View style={{ width: 88 }} />
          {names.map((x) => <T key={x} center size={12} color={c.mut} numberOfLines={1} maxFontSizeMultiplier={1} style={{ flex: 1 }}>{x}</T>)}
        </View>
        {DAYS.map((i) => {
          const d = dayAt(now, -i), off = excused(s.prayed, d), label = i ? L.days[d.getDay()] : L.today;
          return (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: c.line, minHeight: 54 }}>
              <Btn accessibilityLabel={`${label} ${d.getDate()}/${d.getMonth() + 1}: ${L.excusedDay}`} accessibilityState={{ selected: off }} onPress={() => mark(d, EXCUSED)} style={{ width: 88 }}>
                <T size={14} w={500} numberOfLines={1} maxFontSizeMultiplier={1.1}>{label}</T>
                <T num size={12} color={c.mut} maxFontSizeMultiplier={1.1}>{`\u2066${d.getDate()}/${d.getMonth() + 1}\u2069`}</T>
              </Btn>
              {off ? <T center size={14} color={c.mut} style={{ flex: 1 }}>{L.excusedDay}</T> : OBLIGATORY.map((p, n) => {
                const later = i === 0 && today[p] > now, did = has(s.prayed, d, n);
                return (
                  <Btn key={p} disabled={later} accessibilityRole="checkbox" accessibilityState={{ checked: did, disabled: later }} accessibilityLabel={`${label}, ${names[n]}, ${L.prayedIt}`} onPress={() => mark(d, 1 << n)} style={{ flex: 1, alignItems: 'center' }}>
                    <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: did ? c.sea : c.line, backgroundColor: did ? c.sea : 'transparent', opacity: later ? 0.4 : 1, alignItems: 'center', justifyContent: 'center' }}>{did && <Icon name="check" color={c.on} size={18} />}</View>
                  </Btn>
                );
              })}
            </View>
          );
        })}
      </View>
      <T size={14} color={c.mut}>{`${L.trackTip} ${L.private}`}</T>
    </Page>
  );
}
