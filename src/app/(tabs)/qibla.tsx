import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import MiqatWidget from '../../../modules/miqat-widget';
import { disturbed, ease, headingOf } from '../../lib/compass';
import { kmToMecca, qiblaBearing, turnBy } from '../../lib/prayer';
import { place, useStore } from '../../lib/store';
import { Page, T, useColors, useLang, Wide } from '../../ui/kit';

type Status = 'checking' | 'ask' | 'blocked' | 'waiting' | 'on' | 'none';

export default function QiblaScreen() {
  const { s } = useStore();
  const c = useColors();
  const { L, lang } = useLang();
  const focused = useIsFocused();
  const p = place(s);
  const bearing = qiblaBearing(p.lat, p.lon);
  const [status, setStatus] = useState<Status>('checking');
  const [heading, setHeading] = useState(0);
  const [weak, setWeak] = useState(false);
  const [metal, setMetal] = useState(false);
  const [tries, setTries] = useState(0);
  const { lat, lon } = p;

  useEffect(() => {
    if (!focused) return;
    if (Platform.OS === 'web') return setStatus('none');
    let alive = true, target: number | null = null, shown: number | null = null, upright = false;
    const subs: { remove(): void }[] = [];
    const got = (deg: number, weakNow: boolean, metalNow: boolean) => {
      if (!alive) return;
      target = deg;
      setWeak(weakNow);
      setMetal(metalNow);
      setStatus('on');
    };
    // The dial glides to the newest reading and always gets there, also when no more readings come.
    let frame = 0, before = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - before < 30) return;
      if (target !== null && target !== shown) setHeading((shown = shown === null ? target : ease(shown, target, Math.min(now - before, 100))));
      before = now;
    };
    frame = requestAnimationFrame(draw);
    const timer = setTimeout(() => { if (alive && target === null) setStatus((x) => (x === 'waiting' ? 'none' : x)); }, 4000);
    (async () => {
      if (MiqatWidget?.startCompass) {
        subs.push(MiqatWidget.addListener('onCompass', (r) => {
          const h = headingOf(r, upright);
          upright = h.upright;
          got(h.deg, r.accuracy >= 0 && r.accuracy < 2, disturbed(r));
        }));
        if (MiqatWidget.startCompass(lat, lon)) { subs.push({ remove: () => MiqatWidget?.stopCompass() }); return setStatus('waiting'); }
      }
      const perm = await Location.getForegroundPermissionsAsync();
      if (!alive) return;
      if (!perm.granted) return setStatus(perm.canAskAgain ? 'ask' : 'blocked');
      setStatus('waiting');
      const w = await Location.watchHeadingAsync((h) => got(h.trueHeading >= 0 ? h.trueHeading : h.magHeading, h.accuracy < 2, false));
      if (alive) subs.push(w); else w.remove();
    })().catch(() => alive && setStatus('none'));
    return () => { alive = false; clearTimeout(timer); cancelAnimationFrame(frame); subs.forEach((x) => x.remove()); };
  }, [focused, tries, lat, lon]);

  const live = status === 'on';
  const turn = Math.round(turnBy(bearing, heading));
  const facing = live && !metal && Math.abs(turn) <= 3;
  const was = useRef(false);
  useEffect(() => {
    if (facing && !was.current && focused) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    was.current = facing;
  }, [facing, focused]);
  const allow = async () => {
    if (status === 'blocked') await Linking.openSettings(); else await Location.requestForegroundPermissionsAsync();
    setTries((x) => x + 1);
  };
  const a = live ? heading : 0;
  return (
    <Page>
      <View><T center size={26} w={600}>{L.qibla}</T><T center size={14} color={c.mut}>{`${p.name} · ${L.qiblaInfo(Math.round(bearing), kmToMecca(p.lat, p.lon))}`}</T></View>
      <View style={{ alignSelf: 'center', width: '84%', maxWidth: 320, aspectRatio: 1, direction: 'ltr' }}>
        <Svg width="100%" height="100%" viewBox="0 0 300 300">
          <Path d="M150 2l10 18h-20z" fill={facing ? c.sea : c.hot} />
          <G transform={`rotate(${-a} 150 150)`}>
            <Circle cx="150" cy="150" r="122" fill={c.soft} stroke={facing ? c.sea : c.line} strokeWidth={facing ? 5 : 2} />
            {Array.from({ length: 72 }, (_, i) => <Line key={i} x1="150" x2="150" y1={i % 18 ? 37 : 34} y2={i % 6 ? 43 : 48} stroke={c.mut} strokeWidth={i % 6 ? 1 : 2} transform={`rotate(${i * 5} 150 150)`} />)}
            <SvgText x="150" y="72" textAnchor="middle" fontSize="20" fontWeight="600" fill={c.ink}>{L.north}</SvgText>
            <G transform={`rotate(${bearing} 150 150)`}>
              <Path d="M150 150V84" stroke={c.sea} strokeWidth={5} strokeLinecap="round" />
              <Path d="M150 52l17 9v19l-17 9-17-9V61z" fill="#17242b" stroke={c.bg} strokeWidth={1.5} />
              <Path d="M133 66l17 9 17-9v5l-17 9-17-9z" fill="#e2b84a" />
            </G>
            <Circle cx="150" cy="150" r="9" fill={c.sea} />
          </G>
        </Svg>
      </View>
      {live && <T center size={19} w={600} color={facing ? c.sea : c.ink}>{facing ? L.facing : turn > 0 ? L.right(turn) : L.l(-turn)}</T>}
      {live && (metal || weak) && <T center size={14} color={c.hot}>{metal ? L.metal : L.calibrate}</T>}
      {live && !metal && !weak && <T center size={14} color={c.mut}>{L.holdFlat}</T>}
      {(status === 'ask' || status === 'blocked') && <><T center size={15} color={c.mut}>{L.compassWhy}</T><Wide label={L.compassAllow} onPress={allow} /></>}
      {status === 'none' && <T center size={15} color={c.mut}>{L.compassNone}</T>}
    </Page>
  );
}
