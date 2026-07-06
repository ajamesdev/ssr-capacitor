import { Capacitor } from '@capacitor/core';

export type Platform = 'web' | 'ios' | 'android';

/** Only meaningful in the browser -- call from onMount or event handlers. */
export function getPlatform(): Platform {
  return Capacitor.getPlatform() as Platform;
}

export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}
