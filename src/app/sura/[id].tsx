import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { FlatList, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BASMALA, QURAN } from '../../lib/content';
import { useStore } from '../../lib/store';
import { useMeaning } from '../../lib/translation';
import { Btn, Q, T, Wide, useColors, useLang } from '../../ui/kit';

export default function SuraScreen() {
  const { id, v } = useLocalSearchParams<{ id: string; v?: string }>();
  const s = QURAN[Number(id) - 1];
  const start = Math.min(Math.max(Number(v) || 1, 1), s?.v.length ?? 1);
  const { s: st, set } = useStore();
  const c = useColors();
  const { L, lang, dir } = useLang();
  const tr = useMeaning(lang, s?.n ?? 1);
  const meaning = st.meaning ? tr.v : undefined;
  const inset = useSafeAreaInsets();
  const list = useRef<FlatList<string>>(null);
  const seen = useRef(start);
  const jump = (i: number) => list.current?.scrollToIndex({ index: i, animated: false });
  // Saved on leaving, so reading does not write to storage on every scroll.
  useEffect(() => { if (s) return () => set({ lastRead: { sura: s.n, verse: seen.current } }); }, [s, set]);
  /**
   * Finding a verse far down the list: heights there are estimates until drawn, and the meaning changes them. So the
   * jump is repeated each time the list's size changes, until it has been still for a moment or the reader scrolls.
   */
  const target = useRef(0);
  const quiet = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const settle = () => { clearTimeout(quiet.current); target.current = 0; };
  const place = () => {
    if (!target.current) return;
    jump(target.current - 1);
    clearTimeout(quiet.current);
    // Once more when all is still: the list learns the verses' new heights just after it reports its size.
    quiet.current = setTimeout(() => { jump(target.current - 1); quiet.current = setTimeout(settle, 500); }, 700);
  };
  // The list is made anew when the meaning appears or goes (its `key`), as it would keep the old heights.
  const waiting = tr.state === 'loading', shown = !!meaning;
  useEffect(() => {
    if (waiting || seen.current < 2) return;
    target.current = seen.current;
    const t = setTimeout(place, 60);
    return () => { clearTimeout(t); settle(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, shown]);
  const onView = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => { const i = viewableItems[0]?.index; if (i != null && !target.current) seen.current = i + 1; }).current;
  if (!s) return null;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={[dir, { paddingTop: inset.top + 4, paddingHorizontal: 18, borderBottomWidth: 1, borderColor: c.line, flexDirection: 'row', alignItems: 'center' }]}>
        <Btn onPress={() => (router.canGoBack() ? router.back() : router.replace('/quran'))} style={{ width: 84 }}><T color={c.sea} w={500}>{L.done}</T></Btn>
        <T center size={18} w={600} style={{ flex: 1 }}>{lang === 'ar' ? s.ar : s.sv}</T>
        {tr.state === 'ready'
          ? <Btn onPress={() => set({ meaning: !st.meaning })} accessibilityRole="switch" accessibilityLabel={L.meaning} accessibilityState={{ checked: st.meaning }} style={{ width: 84 }}><T color={c.sea} w={500} size={15} style={{ textAlign: 'right' }}>{st.meaning ? L.hideMeaning : L.showMeaning}</T></Btn>
          : <View style={{ width: 84 }} />}
      </View>
      <FlatList key={String(shown)} windowSize={9} ref={list} onScrollBeginDrag={settle} onContentSizeChange={place} data={s.v} extraData={meaning} keyExtractor={(_, i) => String(i)} initialNumToRender={12} onViewableItemsChanged={onView} viewabilityConfig={{ itemVisiblePercentThreshold: 40 }}
        onScrollToIndexFailed={(e) => { list.current?.scrollToOffset({ offset: e.averageItemLength * e.index, animated: false }); setTimeout(place, 80); }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: inset.bottom + 32, width: '100%', maxWidth: 720, alignSelf: 'center' }}
        ListHeaderComponent={
          <View>
            {(tr.state === 'missing' || tr.state === 'busy' || tr.state === 'failed') && (
              <View style={{ paddingTop: 14, gap: 8 }}>
                {tr.state === 'busy' ? <T center color={c.mut} accessibilityLiveRegion="polite">{L.trBusy}</T> : <Wide label={L.trGet} onPress={tr.fetchIt} />}
                {tr.state !== 'busy' && <T center size={14} color={tr.state === 'failed' ? c.hot : c.mut}>{tr.state === 'failed' ? L.trFail : L.trNote}</T>}
              </View>
            )}
            {s.n !== 1 && s.n !== 9 && <Q center>{BASMALA}</Q>}
          </View>
        }
        ListFooterComponent={meaning && tr.info ? <T size={13} color={c.mut} style={{ paddingTop: 16 }}>{`QuranEnc.com · ${tr.info.title} · ${L.version} ${tr.info.version}`}</T> : undefined}
        renderItem={({ item, index }) => (
          <View style={{ borderTopWidth: index ? 1 : 0, borderColor: c.line, paddingVertical: 4 }}>
          <View style={{ flexDirection: 'row-reverse', direction: 'ltr', gap: 12 }}>
            <Q style={{ flex: 1 }}>{item}</Q>
            <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: c.sea, alignItems: 'center', justifyContent: 'center', marginTop: 14 }}><T num size={12} w={500} color={c.sea} maxFontSizeMultiplier={1}>{index + 1}</T></View>
          </View>
          {meaning?.[index] && (
            <View style={{ paddingBottom: 12, gap: 6 }}>
              <T size={17}>{meaning[index].t}</T>
              {!!meaning[index].f && <T size={14} color={c.mut}>{meaning[index].f}</T>}
            </View>
          )}
          </View>
        )} />
    </View>
  );
}
