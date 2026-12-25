import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { QURAN } from './content';
import type { Lang } from './i18n';
import { parseTranslation, type Meaning } from './quranenc';

/**
 * Translations of the meanings come straight from QuranEnc.com: downloaded once when the reader asks, kept on the
 * phone, and replaced when a new version is out, as their terms ask.
 */
const API = 'https://quranenc.com/api/v1', WEEK = 7 * 86400e3;
const KEYS: Partial<Record<Lang, string>> = { sv: 'swedish_rwwad', en: 'english_rwwad' };
export type Info = { version: string; title: string; checked: number };
const infoKey = (k: string) => `miqat.tr.${k}`;
// One entry per sura: Android cannot read back an entry of more than about 2 MB.
const suraKey = (k: string, version: string, n: number) => `miqat.tr.${k}.${version}.${n}`;

async function get(url: string, ms: number) {
  if (!url.startsWith('https://quranenc.com/')) throw new Error('translation: unexpected address');
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), ms);
  try {
    const r = await fetch(url, { signal: stop.signal });
    if (!r.ok) throw new Error(`translation: ${r.status}`);
    return await r.text();
  } finally { clearTimeout(t); }
}
const readInfo = async (k: string): Promise<Info | null> => JSON.parse((await AsyncStorage.getItem(infoKey(k))) ?? 'null');

async function download(lang: Lang, k: string): Promise<Info> {
  const entry = (JSON.parse(await get(`${API}/translations/list/${lang}`, 20e3)).translations as { key: string; version: string; title: string; csv_url: string }[]).find((x) => x.key === k);
  if (!entry) throw new Error('translation: not listed');
  const suras = parseTranslation(await get(entry.csv_url, 120e3), QURAN.map((s) => s.v.length));
  const old = await readInfo(k);
  await AsyncStorage.multiSet(suras.map((s, i) => [suraKey(k, entry.version, i + 1), JSON.stringify(s)]));
  // Written last: until then the old copy is the one in use.
  const info = { version: entry.version, title: entry.title, checked: Date.now() };
  await AsyncStorage.setItem(infoKey(k), JSON.stringify(info));
  if (old && old.version !== info.version) await AsyncStorage.multiRemove(QURAN.map((s) => suraKey(k, old.version, s.n)));
  return info;
}
/** Once a week, asks whether the saved copy is still the newest. Fails quietly: the saved copy keeps working. */
async function refresh(lang: Lang, k: string, info: Info): Promise<Info> {
  if (Math.abs(Date.now() - info.checked) < WEEK) return info;
  const { version } = JSON.parse(await get(`${API}/translations/updates?key=${k}`, 20e3)) as { version: string };
  if (version !== info.version) return download(lang, k);
  const fresh = { ...info, checked: Date.now() };
  await AsyncStorage.setItem(infoKey(k), JSON.stringify(fresh));
  return fresh;
}

export type TrState = 'none' | 'loading' | 'missing' | 'busy' | 'failed' | 'ready';
/** The meaning of one sura in the app's language. `none` when the language has no translation (Arabic). */
export function useMeaning(lang: Lang, sura: number) {
  const k = KEYS[lang];
  const [st, setSt] = useState<{ state: TrState; info?: Info; v?: Meaning[] }>({ state: k ? 'loading' : 'none' });
  const show = useCallback(async (info: Info) => {
    const raw = await AsyncStorage.getItem(suraKey(k!, info.version, sura));
    setSt(raw ? { state: 'ready', info, v: JSON.parse(raw) } : { state: 'missing' });
  }, [k, sura]);
  useEffect(() => {
    if (!k) return;
    let on = true;
    (async () => {
      const info = await readInfo(k).catch(() => null);
      if (!on) return;
      if (!info) return setSt({ state: 'missing' });
      await show(info);
      const now = await refresh(lang, k, info).catch(() => info);
      if (on && now.version !== info.version) await show(now);
    })().catch(() => { if (on) setSt({ state: 'missing' }); });
    return () => { on = false; };
  }, [k, lang, show]);
  const fetchIt = useCallback(() => {
    if (!k) return;
    setSt({ state: 'busy' });
    download(lang, k).then(show).catch(() => setSt({ state: 'failed' }));
  }, [k, lang, show]);
  return { ...st, fetchIt };
}
