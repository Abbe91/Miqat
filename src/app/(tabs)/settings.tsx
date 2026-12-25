import * as Location from 'expo-location';
import { useState } from 'react';
import { ActivityIndicator, Linking, Platform, View } from 'react-native';
import MiqatWidget from '../../../modules/miqat-widget';
import { CITIES } from '../../lib/cities';
import { hijriDate } from '../../lib/i18n';
import { testAlert } from '../../lib/notify';
import { hm, PRAYERS, timesFor } from '../../lib/prayer';
import { calc, place, useStore } from '../../lib/store';
import { AdhanVoices } from '../../ui/AdhanVoices';
import { Btn, Page, Seg, T, useColors, useLang, Wide } from '../../ui/kit';

const LANGS = ['ar', 'sv', 'en'] as const;
const BEFORE = [0, 10, 15, 30], SUHOOR = [0, 30, 45, 60], SHIFT = [-1, 0, 1];

/** A closed row that opens into a list of choices. */
function Pick({ label, items, value, shown, onChange }: { label: string; items: string[]; value: number; shown: string; onChange: (i: number) => void }) {
  const c = useColors();
  const { L } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T w={500}>{label}</T>
      <View style={{ backgroundColor: c.soft, borderRadius: 14, overflow: 'hidden' }}>
        <Btn onPress={() => setOpen(!open)} accessibilityState={{ expanded: open }} accessibilityLabel={`${label}: ${shown}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, minHeight: 50, gap: 12 }}>
          <T w={500} style={{ flexShrink: 1 }}>{shown}</T><T color={c.sea}>{L.change}</T>
        </Btn>
        {open && items.map((x, i) => (
          <Btn key={x} onPress={() => { onChange(i); setOpen(false); }} accessibilityState={{ selected: i === value }} style={{ paddingHorizontal: 14, borderTopWidth: 1, borderColor: c.line, backgroundColor: i === value ? c.sea : 'transparent' }}>
            <T color={i === value ? c.on : c.ink}>{x}</T>
          </Btn>
        ))}
      </View>
    </View>
  );
}

export default function Settings() {
  const { s, set } = useStore();
  const c = useColors();
  const { L, lang } = useLang();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState('');
  const [manual, setManual] = useState(false);
  const test = async () => {
    const a = await testAlert(s, L.now(L.prayers[2]), L.testBody);
    if (a === 'denied') return void Linking.openSettings();
    setNote(L.testing);
    setTimeout(() => setNote(''), 12000);
  };
  const now = new Date();
  const june = new Date(now.getFullYear() + (now.getMonth() > 5 ? 1 : 0), 5, 21, 12);

  const locate = async () => {
    setBusy(true); setFailed(false);
    try {
      if (!(await Location.requestForegroundPermissionsAsync()).granted) throw new Error('denied');
      const p = (await Location.getLastKnownPositionAsync({ maxAge: 36e5 })) ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
      // Two decimals is about a kilometre: enough for prayer times, and no more than is needed.
      const lat = Math.round(p.coords.latitude * 100) / 100, lon = Math.round(p.coords.longitude * 100) / 100;
      const a = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon }).catch(() => []);
      set({ city: -1, gps: { lat, lon, name: a[0]?.city || a[0]?.district || a[0]?.subregion || '' } });
    } catch { setFailed(true); }
    setBusy(false);
  };
  const cities = CITIES.map((x) => (lang === 'ar' ? `${x.ar} (${x.sv})` : x.sv));
  return (
    <Page>
      <T size={26} w={600}>{L.settings}</T>
      <View style={{ gap: 6 }}><T w={500}>{L.lang}</T><Seg items={['العربية', 'Svenska', 'English']} value={LANGS.indexOf(lang)} onChange={(i) => set({ lang: LANGS[i] })} /></View>
      <Pick label={L.city} items={cities} value={s.city} shown={s.city < 0 ? (place(s).name === L.gpsOn ? L.gpsOn : `${place(s).name} (${L.gpsOn})`) : cities[s.city]} onChange={(city) => set({ city })} />
      {busy ? <ActivityIndicator color={c.sea} style={{ height: 48 }} /> : <Wide label={L.gps} onPress={locate} />}
      {failed && <T size={14} color={c.hot}>{L.gpsFail}</T>}

      <View style={{ gap: 10 }}>
        <T size={19} w={600}>{L.adhan}</T>
        <AdhanVoices />
        <T size={14} color={c.mut}>{`${L.fajrNote}${Platform.OS === 'ios' ? ` ${L.shortNote}` : ''}`}</T>
        {Platform.OS === 'android' && (
          <View style={{ gap: 6 }}>
            <T w={500}>{L.loud}</T><T size={14} color={c.mut}>{L.loudNote}</T>
            <Seg items={[L.off, L.on]} value={s.loud ? 1 : 0} onChange={(i) => set({ loud: i === 1 })} />
          </View>
        )}
        <View style={{ gap: 6 }}>
          <T w={500}>{L.before}</T>
          <Seg items={BEFORE.map((m) => (m ? L.minutes(m) : L.off))} value={Math.max(0, BEFORE.indexOf(s.before))} onChange={(i) => set({ before: BEFORE[i] })} />
        </View>
        <View style={{ gap: 6 }}>
          <T w={500}>{`${L.suhoor} (${L.ramadan})`}</T>
          <Seg items={SUHOOR.map((m) => (m ? L.minutes(m) : L.off))} value={Math.max(0, SUHOOR.indexOf(s.suhoor))} onChange={(i) => set({ suhoor: SUHOOR[i] })} />
        </View>
        {Platform.OS !== 'web' && <Wide label={note || L.test} onPress={test} />}
      </View>
      {MiqatWidget && (
        <View style={{ gap: 8 }}>
          <T size={19} w={600}>{L.widget}</T><T size={14} color={c.mut}>{L.widgetNote}</T>
          <Wide label={L.widgetAdd} onPress={() => { let ok = false; try { ok = !!MiqatWidget?.pin(); } catch {} setManual(!ok); }} />
          {manual && <T size={14} color={c.mut}>{L.widgetManual}</T>}
        </View>
      )}

      <View style={{ gap: 8 }}>
        <T size={19} w={600}>{L.rule}</T><T size={14} color={c.mut}>{L.ruleWhy}</T>
        {L.rules.map((x, i) => {
          const t = timesFor(june, { ...calc(s), rule: i }), on = s.rule === i;
          return (
            <Btn key={x} onPress={() => set({ rule: i })} accessibilityState={{ selected: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 2, borderRadius: 14, borderColor: on ? c.sea : c.line, backgroundColor: on ? c.soft : 'transparent' }}>
              <View style={{ flex: 1 }}><T w={600}>{x}</T><T size={14} color={c.mut}>{L.ruleNote[i]}</T></View>
              <View><T num w={500}>{`${L.prayers[0]} ${hm(t.fajr)}`}</T><T num w={500}>{`${L.prayers[5]} ${hm(t.isha)}`}</T></View>
            </Btn>
          );
        })}
      </View>
      <Pick label={L.method} items={L.methods} value={s.method} shown={L.methods[s.method]} onChange={(method) => set({ method })} />
      <View style={{ gap: 6 }}><T w={500}>{L.asr}</T><Seg items={L.asrs} value={s.hanafi ? 1 : 0} onChange={(i) => set({ hanafi: i === 1 })} /></View>
      <View style={{ gap: 6 }}>
        <T w={500}>{L.hijriShift}</T><T size={14} color={c.mut}>{L.hijriShiftWhy}</T>
        <Seg items={['\u2066−1\u2069', '0', '\u2066+1\u2069']} value={SHIFT.indexOf(s.hijriShift)} onChange={(i) => set({ hijriShift: SHIFT[i] })} />
        <T size={14} color={c.sea}>{hijriDate(now, lang, s.hijriShift)}</T>
      </View>
      <View>
        <T w={500}>{L.adjust}</T><T size={14} color={c.mut}>{L.adjustWhy}</T>
        {PRAYERS.map((p, i) => i === 1 ? null : (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: c.line, minHeight: 50 }}>
            <T style={{ flex: 1 }}>{L.prayers[i]}</T>
            {[-1, 0, 1].map((d) => d === 0
              ? <T key={d} num center w={600} style={{ width: 52, writingDirection: 'ltr' }}>{`${s.adjust[i] > 0 ? '+' : ''}${s.adjust[i]}`}</T>
              : <Btn key={d} accessibilityLabel={`${L.prayers[i]} ${d > 0 ? '+1' : '−1'}`} onPress={() => set({ adjust: s.adjust.map((a, j) => (j === i ? Math.max(-60, Math.min(60, a + d)) : a)) })} style={{ width: 44 }}><T center size={24} color={c.sea}>{d > 0 ? '+' : '−'}</T></Btn>)}
          </View>
        ))}
      </View>
      <View style={{ gap: 6 }}><T w={500}>{L.sources}</T><T size={14} color={c.mut}>{L.sourcesText}</T></View>
    </Page>
  );
}
