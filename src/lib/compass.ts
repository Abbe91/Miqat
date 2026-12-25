import { turnBy } from './prayer';

/** What the Android module sends: device-to-earth rotation (rows east, north, up), and the magnet's condition. */
export type Reading = { matrix: number[]; declination: number; accuracy: number; field: number; expected: number };

/**
 * Where the phone points, in degrees from true north. Lying flat or tilted, that is its top edge; held up like a
 * camera, the top edge points at the sky, so it is the direction its back faces. `upright` is handed back in, so the
 * change between the two does not flicker.
 */
export function headingOf({ matrix: m, declination }: Pick<Reading, 'matrix' | 'declination'>, upright: boolean) {
  const up = Math.abs(m[7]) > (upright ? 0.64 : 0.77);
  const east = up ? -m[2] : m[1], north = up ? -m[5] : m[4];
  return { deg: (((Math.atan2(east, north) * 180) / Math.PI + declination) % 360 + 360) % 360, upright: up };
}
/** Something magnetic is close: a case, a car, a speaker. The compass cannot be trusted there. */
export const disturbed = (r: Pick<Reading, 'field' | 'expected'>) => r.field > 0 && Math.abs(r.field - r.expected) > r.expected * 0.35;
/** One step of `ms` towards the target by the short way round. Always arrives, unlike damping each reading. */
export function ease(from: number, to: number, ms: number) {
  const left = turnBy(to, from);
  return Math.abs(left) < 0.2 ? to : (from + left * (1 - Math.exp(-ms / 110)) + 360) % 360;
}
