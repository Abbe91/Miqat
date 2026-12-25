import { NativeModule, requireOptionalNativeModule } from 'expo';
import type { Reading } from '../../src/lib/compass';

/** The Android home screen widget and compass. Null on iPhone and web, where it does not exist yet. */
declare class MiqatWidget extends NativeModule<{ onCompass(r: Reading): void }> {
  /** Hands the widget its times, as the JSON built by src/lib/widget.ts, and redraws it. */
  update(json: string): void;
  /** Asks the launcher to add the widget. False when the launcher cannot. */
  pin(): boolean;
  /** Starts sending `onCompass`, for true north at this place. False when the phone has no such sensor. */
  startCompass(lat: number, lon: number): boolean;
  stopCompass(): void;
}
export default requireOptionalNativeModule<MiqatWidget>('MiqatWidget');
