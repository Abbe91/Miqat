import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, Icon, T, useColors, useLang } from '../../ui/kit';

const ICONS = ['clock', 'compass', 'book', 'beads', 'sliders'];

function Bar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const c = useColors();
  const { L, dir } = useLang();
  const i = useSafeAreaInsets();
  return (
    <View style={[dir, { flexDirection: 'row', borderTopWidth: 1, borderColor: c.line, backgroundColor: c.bg, paddingTop: 6, paddingBottom: Math.max(6, i.bottom) }]}>
      {state.routes.map((r, k) => {
        const on = state.index === k, color = on ? c.sea : c.mut;
        return (
          <Btn key={r.key} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, alignItems: 'center', gap: 2 }}
            onPress={() => { const e = emitter.emit({ type: 'tabPress', target: r.key, canPreventDefault: true }); if (!on && !e.defaultPrevented) navigateToTab(r.key); }}>
            <Icon name={ICONS[k]} color={color} />
            <T size={12.5} w={on ? 600 : 400} color={color} center numberOfLines={1} maxFontSizeMultiplier={1.15}>{L.tabs[k]}</T>
          </Btn>
        );
      })}
    </View>
  );
}
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(p) => <Bar {...p} />}>
      {['index', 'qibla', 'quran', 'dhikr', 'settings'].map((name) => <Tabs.Screen key={name} name={name} />)}
    </Tabs>
  );
}
