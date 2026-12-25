import { requireOptionalNativeModule } from 'expo';

/** The Android home screen widget. Null on iPhone and web, where it does not exist yet. */
type MiqatWidget = {
  /** Hands the widget its times, as the JSON built by src/lib/widget.ts, and redraws it. */
  update(json: string): void;
  /** Asks the launcher to add the widget. False when the launcher cannot. */
  pin(): boolean;
};
export default requireOptionalNativeModule<MiqatWidget>('MiqatWidget');
