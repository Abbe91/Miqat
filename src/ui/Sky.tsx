import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { DayTimes } from '../lib/prayer';

const MIN = 6e4, DAY = 864e5;
const COLORS = {
  day: ['#5fb4d6', '#cfeaf0', '#7fa9b4', '#3f7f8f', '#2b5f6c'],
  dawn: ['#3c5f8f', '#f7b79a', '#8a86a0', '#4a6a86', '#33485e'],
  dusk: ['#4b3f78', '#ff9169', '#85577a', '#5a4a78', '#3a2f50'],
  night: ['#071d2c', '#1f5568', '#174252', '#0f3443', '#0a2733'],
};
export type Phase = keyof typeof COLORS;

export function phaseAt(now: number, t: DayTimes): Phase {
  const rise = +t.sunrise, set = +t.maghrib;
  if (now > rise + 50 * MIN && now < set - 50 * MIN) return 'day';
  if (now >= +t.fajr && now <= rise + 50 * MIN) return 'dawn';
  if (now >= set - 50 * MIN && now <= set + 45 * MIN) return 'dusk';
  return 'night';
}

/** A west-coast lighthouse under the sky as it is now, with the sun or moon where the day has got to. */
export function Sky({ now, times, rtl }: { now: number; times: DayTimes; rtl: boolean }) {
  const ph = phaseAt(now, times), C = COLORS[ph];
  const rise = +times.sunrise, set = +times.maghrib, up = now > rise && now < set;
  let f = up ? (now - rise) / (set - rise) : now > set ? (now - set) / (rise + DAY - set) : (now - (set - DAY)) / (rise - (set - DAY));
  f = Math.min(0.94, Math.max(0.06, f));
  // The sun crosses the whole sky, low over the water. The moon keeps to the side without the countdown, above the lighthouse.
  const along = up ? 30 + f * 340 : 236 + f * 130, x = rtl ? 400 - along : along;
  const y = up ? 248 - Math.sin(f * Math.PI) * 62 : 172 - Math.sin(f * Math.PI) * 32;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 372" preserveAspectRatio="xMidYMax slice">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C[0]} /><Stop offset="0.75" stopColor={C[1]} /></LinearGradient>
        <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C[1]} /><Stop offset="1" stopColor={C[3]} /></LinearGradient>
      </Defs>
      <Rect width="400" height="372" fill="url(#sky)" />
      {ph === 'night' && Array.from({ length: 34 }, (_, i) => <Circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 190} r={i % 5 ? 0.8 : 1.5} fill="#dff3f5" opacity={0.35 + (i % 4) * 0.18} />)}
      {up ? (
        <G><Circle cx={x} cy={y} r="34" fill="#fff" opacity={0.22} /><Circle cx={x} cy={y} r="19" fill={ph === 'day' ? '#fffbe6' : '#ffe2c2'} /></G>
      ) : (
        <Path d={`M${x + 6} ${y - 16}a17 17 0 1 0 10 22a14 14 0 1 1 -10 -22z`} fill="#f2f4e6" />
      )}
      <Path d="M0 272q40-26 92-15t86-3 96 3 126-9v40H0z" fill={C[2]} />
      <Rect y="281" width="400" height="91" fill="url(#sea)" />
      <Path d={`M${x - 22} 290h44M${x - 14} 299h30M${x - 26} 309h36M${x - 7} 319h24`} stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.4} />
      <Path d="M236 318q14-22 44-24 16-14 44-9 36-5 76 14v30H236z" fill={C[3]} />
      <Path d="M280 294q16-14 44-9 12 0 20 4-24 4-30 28l-40 4z" fill="#fff" opacity={0.12} />
      <Path d="M309 287l4-62h16l4 62z" fill="#f6f1ea" />
      <Path d="M321 225h8l4 62h-10z" fill="#17242b" opacity={0.18} />
      <Path d="M311.6 247h18.8l1 15h-20.800z" fill="#c8402a" />
      <Rect x="309" y="221" width="24" height="4" fill="#17242b" />
      <Rect x="314" y="208" width="14" height="13" fill={ph === 'day' ? '#dfeff0' : '#ffe9a8'} />
      <Path d="M312 208q9-13 18 0z" fill="#c8402a" />
      <Path d="M0 334q50-34 118-22 34 4 52 22 70-14 122 0 60-16 108-6v44H0z" fill={C[4]} />
      <Path d="M28 322q42-18 88-10 18 3 30 10-50-6-70 14z" fill="#fff" opacity={0.1} />
    </Svg>
  );
}
