import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { plain, QURAN } from '../../lib/content';
import { useStore } from '../../lib/store';
import { Btn, T, useColors, useLang } from '../../ui/kit';

export default function QuranList() {
  const { s } = useStore();
  const c = useColors();
  const { L, lang, rtl, dir } = useLang();
  const inset = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const list = useMemo(() => { const k = plain(q); return k ? QURAN.filter((x) => plain(x.ar).includes(k) || plain(x.sv).includes(k) || String(x.n) === q.trim()) : QURAN; }, [q]);
  const last = s.lastRead && QURAN[s.lastRead.sura - 1];
  return (
    <View style={[dir, { flex: 1, backgroundColor: c.bg, paddingTop: inset.top + 20 }]}>
      <View style={{ paddingHorizontal: 18, gap: 12, paddingBottom: 12 }}>
        <T size={26} w={600}>{L.quran}</T>
        <TextInput value={q} onChangeText={setQ} placeholder={L.search} accessibilityLabel={L.search} placeholderTextColor={c.mut} autoCorrect={false}
          style={{ height: 48, borderRadius: 12, backgroundColor: c.soft, color: c.ink, paddingHorizontal: 14, fontFamily: 'ReadexPro_400Regular', fontSize: 16, textAlign: rtl ? 'right' : 'left' }} />
        {last && !q && (
          <Btn onPress={() => router.push({ pathname: '/sura/[id]', params: { id: last.n, v: s.lastRead!.verse } })} style={{ backgroundColor: c.sea, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10 }}>
            <T w={500} color={c.on}>{L.resume}</T><T size={14} color={c.on}>{`${lang === 'ar' ? last.ar : last.sv} · ${s.lastRead!.verse}`}</T>
          </Btn>
        )}
      </View>
      <FlatList data={list} keyExtractor={(x) => String(x.n)} keyboardShouldPersistTaps="handled" initialNumToRender={14} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }}
        ListEmptyComponent={<T center color={c.mut} style={{ paddingTop: 24 }}>{L.none}</T>}
        renderItem={({ item: x }) => (
          <Btn onPress={() => router.push({ pathname: '/sura/[id]', params: { id: x.n } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, borderTopWidth: 1, borderColor: c.line }}>
            <T num w={600} color={c.sea} style={{ width: 34 }}>{x.n}</T>
            <View style={{ flex: 1 }}><T w={600}>{lang === 'ar' ? x.ar : x.sv}</T><T size={14} color={c.mut}>{`${x.m ? L.mecca : L.medina} · ${L.verses(x.v.length)}`}</T></View>
            {lang === 'sv' && <T size={20}>{x.ar}</T>}
          </Btn>
        )} />
    </View>
  );
}
