import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { ReadexPro_400Regular, ReadexPro_500Medium, ReadexPro_600SemiBold } from '@expo-google-fonts/readex-pro';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { syncAlerts } from '../lib/notify';
import { calc, place, StoreProvider, useStore } from '../lib/store';
import { widgetData } from '../lib/widget';
import MiqatWidget from '../../modules/miqat-widget';
import { useColors } from '../ui/kit';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Keeps the scheduled notifications and the widget in step with the settings, and renews them each time the app opens. */
function Alerts() {
  const { s } = useStore();
  const key = JSON.stringify([s.lang, s.city, s.gps, s.method, s.rule, s.hanafi, s.adjust, s.alerts, s.voice, s.loud, s.before, s.suhoor, s.hijriShift]);
  useEffect(() => {
    const sync = () => {
      syncAlerts(s);
      try { MiqatWidget?.update(JSON.stringify(widgetData(new Date(), calc(s), s.lang, place(s).name))); } catch (e) { console.warn('Could not update the widget', e); }
    };
    const wait = setTimeout(sync, 600);
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') sync(); });
    return () => { clearTimeout(wait); sub.remove(); };
    // `key` holds every setting that changes an alert.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}
function Screens() {
  const c = useColors();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />;
}
export default function Root() {
  const [fonts, fontError] = useFonts({ ReadexPro_400Regular, ReadexPro_500Medium, ReadexPro_600SemiBold, AmiriQuran_400Regular });
  const [ready, setReady] = useState(false);
  const show = fonts || !!fontError;
  useEffect(() => { if (show && ready) SplashScreen.hideAsync().catch(() => {}); }, [show, ready]);
  return (
    <SafeAreaProvider>
      <StoreProvider onReady={() => setReady(true)}>
        {show && <><StatusBar style="auto" /><Alerts /><Screens /></>}
      </StoreProvider>
    </SafeAreaProvider>
  );
}
