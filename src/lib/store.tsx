import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CITIES } from './cities';
import type { CalcSettings } from './prayer';
import type { Alert } from './schedule';
import { STR, type Lang } from './i18n';
import type { Fasts } from './ramadan';
import type { Prayed } from './track';

export type State = {
  lang: Lang;
  /** Index in CITIES, or -1 for the phone's own location. */
  city: number;
  /** `name` is empty when the phone could not name the place. */
  gps: { lat: number; lon: number; name: string } | null;
  method: number;
  rule: number;
  hanafi: boolean;
  adjust: number[];
  alerts: Alert[];
  /** Which adhan recording plays. Fajr always has its own. */
  voice: 0 | 1;
  /** Play at alarm volume, so a phone on silent still calls. Android only. */
  loud: boolean;
  /** Minutes before each prayer to remind, or 0. */
  before: number;
  hijriShift: number;
  prayed: Prayed;
  /** Minutes before fajr to wake for suhoor, in Ramadan only, or 0. */
  suhoor: number;
  /** By Hijri year. */
  fasts: Fasts;
  /** Juz read in the current round, and rounds finished. */
  khatma: { juz: number[]; done: number };
  /** Today's morning and evening adhkar: how many times each has been said. */
  said: { day: string; n: Record<string, number> };
  count: number;
  rounds: number;
  dhikr: number;
  lastRead: { sura: number; verse: number } | null;
  /** Show the translated meaning under each verse, once it has been downloaded. */
  meaning: boolean;
};
const KEY = 'miqat.v1';
const initial = (): State => ({
  lang: getLocales()[0]?.languageCode === 'sv' ? 'sv' : getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en',
  city: 0, gps: null, method: 0, rule: 0, hanafi: false,
  adjust: [0, 0, 0, 0, 0, 0], alerts: [0, 2, 0, 0, 0, 0], voice: 0, loud: false, before: 0, hijriShift: 0, prayed: {}, suhoor: 0, fasts: {}, khatma: { juz: [], done: 0 }, said: { day: '', n: {} },
  count: 0, rounds: 0, dhikr: 0, lastRead: null, meaning: true,
});

type Store = { s: State; set: (patch: Partial<State>) => void };
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children, onReady }: { children: ReactNode; onReady: () => void }) {
  const [s, setS] = useState<State | null>(null);
  const loaded = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setS({ ...initial(), ...(raw ? JSON.parse(raw) : {}) }))
      .catch(() => setS(initial()))
      .finally(onReady);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!s) return;
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
    loaded.current = true;
  }, [s]);
  const set = useCallback((patch: Partial<State>) => setS((old) => (old ? { ...old, ...patch } : old)), []);
  return s ? <Ctx.Provider value={{ s, set }}>{children}</Ctx.Provider> : null;
}
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore needs StoreProvider');
  return v;
}

export function place(s: State) {
  if (s.city < 0 && s.gps) {
    // Earlier versions saved the words "my location" as the name, in the language of that moment.
    const named = s.gps.name && !Object.values(STR).some((x) => x.gpsOn === s.gps!.name);
    return { ...s.gps, name: named ? s.gps.name : STR[s.lang].gpsOn };
  }
  const c = CITIES[s.city] ?? CITIES[0];
  return { lat: c.lat, lon: c.lon, name: s.lang === 'ar' ? c.ar : c.sv };
}
export function calc(s: State): CalcSettings {
  const { lat, lon } = place(s);
  return { lat, lon, method: s.method, rule: s.rule, hanafi: s.hanafi, adjust: s.adjust, hijriShift: s.hijriShift };
}
