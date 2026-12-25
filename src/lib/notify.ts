import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { planAlerts } from './schedule';
import { calc, place, type State } from './store';

/**
 * The adhan recording. Put a file under 30 seconds (the iPhone limit) in assets/sounds,
 * list it under the expo-notifications plugin in app.json, and write its name here, e.g. 'adhan.wav'.
 * Android fixes a channel's sound when it is created, so change SOUND_CHANNEL whenever the sound changes.
 */
export const ADHAN_SOUND: string | null = null;
const SOUND_CHANNEL = 'prayer-sound-1';
const SILENT_CHANNEL = 'prayer-silent-1';

/** iOS keeps at most 64 pending notifications: 12 days of 5 prayers, plus the reminder. */
const DAYS = Platform.OS === 'ios' ? 12 : 30;
const native = Platform.OS !== 'web';

if (native)
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });

export type Access = 'ok' | 'ask' | 'denied' | 'inexact';

async function channels(lang: State['lang']) {
  if (Platform.OS !== 'android') return;
  const ar = lang === 'ar';
  await Notifications.setNotificationChannelAsync(SOUND_CHANNEL, {
    name: ar ? 'الصلاة بصوت' : 'Bön med ljud',
    importance: Notifications.AndroidImportance.HIGH,
    sound: ADHAN_SOUND ?? 'default',
  });
  await Notifications.setNotificationChannelAsync(SILENT_CHANNEL, {
    name: ar ? 'الصلاة بصمت' : 'Bön utan ljud',
    importance: Notifications.AndroidImportance.LOW,
    sound: null,
  });
}

export async function access(): Promise<Access> {
  if (!native) return 'ok';
  const p = await Notifications.getPermissionsAsync();
  if (!p.granted) return p.canAskAgain ? 'ask' : 'denied';
  if (Platform.OS === 'android' && !(await Notifications.getExactAlarmPermissionsAsync()).granted) return 'inexact';
  return 'ok';
}
export async function askAccess(lang: State['lang']): Promise<Access> {
  await channels(lang); // Android 13+ only shows its dialog once a channel exists.
  const now = await access();
  if (now === 'ask') await Notifications.requestPermissionsAsync();
  if (now === 'inexact') await Notifications.requestExactAlarmPermissionsAsync();
  return access();
}

let running: Promise<void> = Promise.resolve();
let latest = 0;
/** Replaces every scheduled notification. Runs one at a time; only the newest request does the work. */
export function syncAlerts(s: State) {
  if (!native) return running;
  const id = ++latest;
  running = running.then(async () => {
    if (id !== latest || !(await Notifications.getPermissionsAsync()).granted) return;
    await channels(s.lang);
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const p of planAlerts(new Date(), { ...calc(s), alerts: s.alerts, lang: s.lang }, place(s).name, DAYS)) {
      if (id !== latest) return;
      await Notifications.scheduleNotificationAsync({
        content: { title: p.title, body: p.body, sound: p.silent ? false : (ADHAN_SOUND ?? true) },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: p.at,
          channelId: p.silent ? SILENT_CHANNEL : SOUND_CHANNEL,
        },
      });
    }
  }).catch((e) => console.warn('Could not schedule prayer alerts', e));
  return running;
}
