import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { hm, PRAYERS, timesFor } from '../lib/prayer';
import { calc, place, useStore } from '../lib/store';
import { Btn, Icon, Page, T, useColors, useLang } from '../ui/kit';

export default function Month() {
  const { s } = useStore();
  const c = useColors();
  const { L, lang, rtl } = useLang();
  const now = new Date();
  const [m, setM] = useState(0);
  const first = new Date(now.getFullYear(), now.getMonth() + m, 1, 12);
  const y = first.getFullYear(), mo = first.getMonth();
  const rows = useMemo(() => {
    const k = calc(s), n = new Date(y, mo + 1, 0).getDate();
    return Array.from({ length: n }, (_, i) => { const t = timesFor(new Date(y, mo, i + 1, 12), k); return PRAYERS.map((p) => hm(t[p])); });
  }, [s, y, mo]);
  const cell = { flex: 1 } as const;
  return (
    <Page>
      <Btn onPress={() => router.back()} style={{ alignSelf: 'flex-start' }}><T color={c.sea} w={500}>{L.done}</T></Btn>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Btn accessibilityLabel="−1" onPress={() => setM(m - 1)} style={{ width: 44, alignItems: 'center' }}><Icon name={rtl ? 'right' : 'left'} color={c.ink} /></Btn>
        <View style={{ flex: 1 }}><T center size={22} w={600}>{`${L.months[mo]} ${y}`}</T><T center size={14} color={c.mut}>{place(s).name}</T></View>
        <Btn accessibilityLabel="+1" onPress={() => setM(m + 1)} style={{ width: 44, alignItems: 'center' }}><Icon name={rtl ? 'left' : 'right'} color={c.ink} /></Btn>
      </View>
      <View>
        <View style={{ flexDirection: 'row', paddingBottom: 6 }}>
          <T center size={12} color={c.mut} style={{ width: 30 }}>{L.day}</T>
          {L.prayers.map((x, i) => <T key={x} center size={12} color={c.mut} numberOfLines={1} maxFontSizeMultiplier={1} style={cell}>{i === 1 && lang !== 'ar' ? (lang === 'sv' ? 'Sol' : 'Sun') : x}</T>)}
        </View>
        {rows.map((r, i) => {
          const on = m === 0 && i + 1 === now.getDate(), color = on ? c.on : c.ink;
          return (
            <View key={i} style={{ flexDirection: 'row', paddingVertical: 8, borderTopWidth: 1, borderColor: c.line, backgroundColor: on ? c.sea : 'transparent' }}>
              <T num center size={13} w={600} color={color} style={{ width: 30 }}>{i + 1}</T>
              {r.map((x, j) => <T key={j} num center size={13} color={color} maxFontSizeMultiplier={1.05} style={cell}>{x}</T>)}
            </View>
          );
        })}
      </View>
    </Page>
  );
}
