import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { FlatList, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BASMALA, QURAN } from '../../lib/content';
import { useStore } from '../../lib/store';
import { Btn, Q, T, useColors, useLang } from '../../ui/kit';

export default function SuraScreen() {
  const { id, v } = useLocalSearchParams<{ id: string; v?: string }>();
  const s = QURAN[Number(id) - 1];
  const start = Math.min(Math.max(Number(v) || 1, 1), s?.v.length ?? 1);
  const { set } = useStore();
  const c = useColors();
  const { L, lang, dir } = useLang();
  const inset = useSafeAreaInsets();
  const list = useRef<FlatList<string>>(null);
  const seen = useRef(start);
  const jump = (i: number) => list.current?.scrollToIndex({ index: i, animated: false });
  useEffect(() => {
    if (!s) return;
    const t = start > 1 ? setTimeout(() => jump(start - 1), 60) : undefined;
    // Saved on leaving, so reading does not write to storage on every scroll.
    return () => { clearTimeout(t); set({ lastRead: { sura: s.n, verse: seen.current } }); };
  }, [s, start, set]);
  const onView = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => { const i = viewableItems[0]?.index; if (i != null) seen.current = i + 1; }).current;
  if (!s) return null;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={[dir, { paddingTop: inset.top + 4, paddingHorizontal: 18, borderBottomWidth: 1, borderColor: c.line, flexDirection: 'row', alignItems: 'center' }]}>
        <Btn onPress={() => (router.canGoBack() ? router.back() : router.replace('/quran'))} style={{ width: 84 }}><T color={c.sea} w={500}>{L.done}</T></Btn>
        <T center size={18} w={600} style={{ flex: 1 }}>{lang === 'ar' ? s.ar : s.sv}</T><View style={{ width: 84 }} />
      </View>
      <FlatList ref={list} data={s.v} keyExtractor={(_, i) => String(i)} initialNumToRender={12} onViewableItemsChanged={onView} viewabilityConfig={{ itemVisiblePercentThreshold: 40 }}
        onScrollToIndexFailed={(e) => { list.current?.scrollToOffset({ offset: e.averageItemLength * e.index, animated: false }); setTimeout(() => jump(e.index), 80); }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: inset.bottom + 32, width: '100%', maxWidth: 720, alignSelf: 'center' }}
        ListHeaderComponent={s.n !== 1 && s.n !== 9 ? <Q center>{BASMALA}</Q> : undefined}
        renderItem={({ item, index }) => (
          <View style={{ flexDirection: 'row-reverse', direction: 'ltr', gap: 12, borderTopWidth: index ? 1 : 0, borderColor: c.line, paddingVertical: 4 }}>
            <Q style={{ flex: 1 }}>{item}</Q>
            <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: c.sea, alignItems: 'center', justifyContent: 'center', marginTop: 14 }}><T num size={12} w={500} color={c.sea} maxFontSizeMultiplier={1}>{index + 1}</T></View>
          </View>
        )} />
    </View>
  );
}
