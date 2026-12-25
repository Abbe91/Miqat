import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { DHIKR, DUAS } from '../../lib/content';
import { useStore } from '../../lib/store';
import { Btn, Page, Q, Seg, T, useColors, useLang, Wide } from '../../ui/kit';

const ROUND = 33, LEN = 2 * Math.PI * 46;
export default function Dhikr() {
  const { s, set } = useStore();
  const c = useColors();
  const { L, lang } = useLang();
  const [tab, setTab] = useState(0);
  const tap = () => {
    if (s.count + 1 < ROUND) { set({ count: s.count + 1 }); Haptics.selectionAsync().catch(() => {}); return; }
    set({ count: 0, rounds: s.rounds + 1, dhikr: (s.dhikr + 1) % 3 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Page>
      <Seg items={[L.dua, L.tasbih]} value={tab} onChange={setTab} />
      {tab === 0 ? DUAS.map((d) => (
        <View key={d.ar} style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 14, gap: 4 }}>
          <T size={17} w={600}>{lang === 'ar' ? d.ar : d.sv}</T><Q size={23}>{d.text}</Q>
          {lang === 'sv' && <T>{d.tr}</T>}<T size={14} color={c.mut}>{lang === 'ar' ? d.srcAr : d.srcSv}</T>
        </View>
      )) : (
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
      )}
    </Page>
  );
}
