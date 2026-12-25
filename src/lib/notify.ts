import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { planAlerts } from './schedule';
import { calc, place, type State } from './store';

/** Recordings in assets/sounds, listed under expo-notifications in app.json. An iPhone plays at most 30 seconds. */
const VOICES = ['adhan_1', 'adhan_2'];
const soundFile = (name: string) => (Platform.OS === 'ios' ? `${name}_short.wav` : `${name}.mp3`);
const soundName = (s: State, fajr: boolean) => (fajr ? 'adhan_fajr' : VOICES[s.voice]);
/** Android fixes a channel's sound when it is created, so each sound and volume has a channel of its own. */
const soundChannel = (s: State, fajr: boolean) => `${soundName(s, fajr)}-${s.loud ? 'alarm' : 'ring'}-1`;
const SILENT_CHANNEL = 'prayer-silent-1';

/** iOS keeps at most 64 pending notifications: 12 days of 5 prayers, plus the reminder. */
const DAYS = Platform.OS === 'ios' ? 12 : 30;
const native = Platform.OS !== 'web';

if (native)
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });

export type Access = 'ok' | 'ask' | 'denied' | 'inexact';

async function channels(s: State) {
  if (Platform.OS !== 'android') return;
  const ar = s.lang === 'ar';
  const wanted = [true, false].map((fajr) => ({ id: soundChannel(s, fajr), fajr }));
  // Clear out channels for voices no longer chosen, so the phone's settings list stays short.
  for (const c of await Notifications.getNotificationChannelsAsync())
    if (/^(adhan_|prayer-sound)/.test(c.id) && !wanted.some((w) => w.id === c.id)) await Notifications.deleteNotificationChannelAsync(c.id);
  for (const { id, fajr } of wanted)
    await Notifications.setNotificationChannelAsync(id, {
      name: fajr ? (ar ? 'أذان الفجر' : 'Adhan för fajr') : ar ? 'الأذان' : 'Adhan',
      importance: Notifications.AndroidImportance.HIGH,
      sound: soundFile(soundName(s, fajr)),
      audioAttributes: {
        usage: s.loud ? Notifications.AndroidAudioUsage.ALARM : Notifications.AndroidAudioUsage.NOTIFICATION,
        contentType: Notifications.AndroidAudioContentType.SONIFICATION,
      },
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
export async function askAccess(s: State): Promise<Access> {
  await channels(s); // Android 13+ only shows its dialog once a channel exists.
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
    await channels(s);
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const p of planAlerts(new Date(), { ...calc(s), alerts: s.alerts, lang: s.lang }, place(s).name, DAYS)) {
      if (id !== latest) return;
      await Notifications.scheduleNotificationAsync({
        content: { title: p.title, body: p.body, sound: p.silent ? false : soundFile(soundName(s, p.fajr)) },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: p.at,
          channelId: p.silent ? SILENT_CHANNEL : soundChannel(s, p.fajr),
        },
      });
    }
  }).catch((e) => console.warn('Could not schedule prayer alerts', e));
  return running;
}

/** Plays the chosen adhan as a real notification in 10 seconds, to check sound and lock screen. */
export async function testAlert(s: State, title: string, body: string): Promise<Access> {
  const a = await askAccess(s);
  if (!native || a === 'denied' || a === 'ask') return a;
  await running; // A sync cancels everything pending, this test included.
  await channels(s);
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: soundFile(soundName(s, false)) },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + 10000), channelId: soundChannel(s, false) },
  });
  return a;
}
