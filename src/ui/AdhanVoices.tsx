import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useStore } from '../lib/store';
import { Btn, T, useColors, useLang } from './kit';

const FILES = [require('../../assets/sounds/adhan_1.mp3'), require('../../assets/sounds/adhan_2.mp3'), require('../../assets/sounds/adhan_fajr.mp3')];

/** Listen to each adhan and choose one. The last is always used for fajr, so it can only be played. */
export function AdhanVoices() {
  const { s, set } = useStore();
  const c = useColors();
  const { L } = useLang();
  const focused = useIsFocused();
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [now, setNow] = useState(-1);
  const stop = () => { player.pause(); setNow(-1); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (status.didJustFinish) setNow(-1); }, [status.didJustFinish]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!focused && now >= 0) stop(); }, [focused]);
  return (
    <View style={{ backgroundColor: c.soft, borderRadius: 14, overflow: 'hidden' }}>
      {L.voices.map((name, i) => {
        const fajr = i === 2, on = s.voice === i;
        return (
          <View key={name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderColor: c.line }}>
            <T w={on ? 600 : 400} style={{ flex: 1 }}>{name}</T>
            {!fajr && (on
              ? <T size={14} color={c.mut}>{L.chosen}</T>
              : <Btn accessibilityLabel={`${L.choose}: ${name}`} onPress={() => set({ voice: i as 0 | 1 })}><T w={500} color={c.sea}>{L.choose}</T></Btn>)}
            <Btn accessibilityLabel={`${now === i ? L.stop : L.play}: ${name}`} style={{ minWidth: 60 }}
              onPress={() => { if (now === i) return stop(); player.replace(FILES[i]); player.play(); setNow(i); }}>
              <T w={500} center color={c.sea}>{now === i ? L.stop : L.play}</T>
            </Btn>
          </View>
        );
      })}
    </View>
  );
}
