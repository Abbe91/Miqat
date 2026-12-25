import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, Text, useColorScheme, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { STR } from '../lib/i18n';
import { useStore } from '../lib/store';

const light = { bg: '#ffffff', ink: '#17242b', mut: '#5a6970', line: '#e3e8e8', soft: '#f0f4f3', sea: '#0d5c6b', on: '#ffffff', hot: '#c8402a' };
const dark: typeof light = { bg: '#14181c', ink: '#eef1ef', mut: '#a3afb3', line: '#2a3238', soft: '#1e252a', sea: '#7fcbd6', on: '#0c2329', hot: '#ff8a70' };
export const useColors = () => (useColorScheme() === 'dark' ? dark : light);

/** Layout direction follows the app's language, not the phone's, so it can switch without a restart. */
export function useLang() {
  const { s } = useStore();
  const rtl = s.lang === 'ar';
  return { L: STR[s.lang], lang: s.lang, rtl, dir: { direction: rtl ? 'rtl' : 'ltr' } as ViewStyle };
}

/**
 * Text starts at the side its language is read from. Phones already turn 'left' and 'right' around inside a
 * right-to-left layout, so there 'left' means the start. The web does not.
 */
const start = (rtl: boolean): TextStyle => (Platform.OS === 'web' ? { textAlign: rtl ? 'right' : 'left' } : { textAlign: 'left', direction: rtl ? 'rtl' : 'ltr' });
const FONT = { 400: 'ReadexPro_400Regular', 500: 'ReadexPro_500Medium', 600: 'ReadexPro_600SemiBold' } as const;
type TProps = TextProps & { size?: number; w?: keyof typeof FONT; color?: string; center?: boolean; num?: boolean; style?: StyleProp<TextStyle> };
export function T({ size = 16, w = 400, color, center, num, style, ...p }: TProps) {
  const c = useColors();
  const { rtl } = useLang();
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      {...p}
      style={[
        { fontFamily: FONT[w], fontSize: size, lineHeight: Math.round(size * 1.5), color: color ?? c.ink, writingDirection: rtl ? 'rtl' : 'ltr' },
        center ? { textAlign: 'center' } : start(rtl),
        num && { fontVariant: ['tabular-nums'] },
        style,
      ]}
    />
  );
}
/** Quran and dua text: always right to left. */
export const Q = ({ size = 26, center, style, children }: { size?: number; center?: boolean; style?: StyleProp<TextStyle>; children: ReactNode }) => {
  const c = useColors();
  return <Text accessibilityLanguage="ar" style={[{ fontFamily: 'AmiriQuran_400Regular', fontSize: size, lineHeight: size * 2.25, color: c.ink, writingDirection: 'rtl' }, center ? { textAlign: 'center' } : start(true), style]}>{children}</Text>;
};

export function Page({ children, top = true }: { children: ReactNode; top?: boolean }) {
  const c = useColors();
  const { dir } = useLang();
  const i = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={[dir, { paddingTop: top ? i.top + 20 : 0, paddingHorizontal: 18, paddingBottom: 32, gap: 18, width: '100%', maxWidth: 640, alignSelf: 'center' }]}>
      {children}
    </ScrollView>
  );
}
export function Btn({ children, style, ...p }: Omit<PressableProps, 'style' | 'children'> & { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" {...p} style={({ pressed }) => [{ minHeight: 44, justifyContent: 'center' }, style, pressed && { opacity: 0.6 }]}>
      {children}
    </Pressable>
  );
}
export function Wide({ label, onPress }: { label: string; onPress: () => void }) {
  const c = useColors();
  return <Btn onPress={onPress} style={{ backgroundColor: c.soft, borderRadius: 14, minHeight: 48, paddingHorizontal: 14 }}><T center w={500} color={c.sea}>{label}</T></Btn>;
}
export function Seg({ items, value, onChange }: { items: string[]; value: number; onChange: (i: number) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.soft, borderRadius: 14, padding: 4 }}>
      {items.map((x, i) => (
        <Btn key={x} onPress={() => onChange(i)} accessibilityState={{ selected: i === value }} style={{ flex: 1, borderRadius: 11, backgroundColor: i === value ? c.sea : 'transparent' }}>
          <T center w={500} size={15} color={i === value ? c.on : c.ink}>{x}</T>
        </Btn>
      ))}
    </View>
  );
}

const P: Record<string, string> = {
  clock: 'M12 3.5a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17M12 7v5l3.500 2',
  compass: 'M12 3.500a8.500 8.500 0 1 0 0 17a8.500 8.500 0 1 0 0-17M15.500 8.500l-2 5-5 2 2-5z',
  book: 'M12 6.500C10 5 7 4.500 3.500 4.500v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500zM12 6.500v13',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4M9 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
  sound: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4',
  off: 'M6 16V11a6 6 0 0 1 9-5.200M18 11v5l1.500 2H8M10 20.500h4M4 4l16 16',
  pin: 'M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21zM12 7a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5',
  moon: 'M20 14.500A8.500 8.500 0 1 1 10 4a6.800 6.800 0 0 0 10 10.500z',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
};
export function Icon({ name, color, size = 24 }: { name: string; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {name === 'beads'
        ? [[12, 4.5], [6, 7.5], [18, 7.5], [5.5, 13.5], [18.5, 13.5], [12, 17]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={1.8} />)
        : <Path d={P[name]} />}
      {name === 'beads' && <Path d="M12 19v3" />}
    </Svg>
  );
}
