export interface CapacitorPlugin {
  /** Short id used in prompts and the --plugins flag. */
  id: string;
  pkg: string;
  label: string;
  hint: string;
  /** Extra setup the user has to do by hand, surfaced in the generated README. */
  setupNote?: string;
}

const CAP_VERSION = '^7.0.0';

export const PLUGINS: CapacitorPlugin[] = [
  {
    id: 'app',
    pkg: '@capacitor/app',
    label: 'App',
    hint: 'app state, deep links, back button'
  },
  {
    id: 'camera',
    pkg: '@capacitor/camera',
    label: 'Camera',
    hint: 'take photos / pick from gallery',
    setupNote: 'iOS requires NSCameraUsageDescription and NSPhotoLibraryUsageDescription in Info.plist.'
  },
  {
    id: 'geolocation',
    pkg: '@capacitor/geolocation',
    label: 'Geolocation',
    hint: 'GPS position and watching',
    setupNote: 'iOS requires NSLocationWhenInUseUsageDescription in Info.plist. Android needs the location permissions in AndroidManifest.xml.'
  },
  {
    id: 'filesystem',
    pkg: '@capacitor/filesystem',
    label: 'Filesystem',
    hint: 'read/write files on device'
  },
  {
    id: 'haptics',
    pkg: '@capacitor/haptics',
    label: 'Haptics',
    hint: 'vibration and haptic feedback'
  },
  {
    id: 'network',
    pkg: '@capacitor/network',
    label: 'Network',
    hint: 'connectivity status and change events'
  },
  {
    id: 'preferences',
    pkg: '@capacitor/preferences',
    label: 'Preferences',
    hint: 'simple key/value storage'
  },
  {
    id: 'push',
    pkg: '@capacitor/push-notifications',
    label: 'Push notifications',
    hint: 'APNs / FCM push',
    setupNote: 'Needs an FCM project on Android (google-services.json) and an APNs key + capability on iOS.'
  },
  {
    id: 'share',
    pkg: '@capacitor/share',
    label: 'Share',
    hint: 'native share sheet'
  },
  {
    id: 'splash-screen',
    pkg: '@capacitor/splash-screen',
    label: 'Splash screen',
    hint: 'control the launch screen'
  },
  {
    id: 'status-bar',
    pkg: '@capacitor/status-bar',
    label: 'Status bar',
    hint: 'style the native status bar'
  }
];

export function getPlugin(id: string): CapacitorPlugin | undefined {
  return PLUGINS.find((p) => p.id === id);
}

export function pluginDependencies(ids: string[]): Record<string, string> {
  const deps: Record<string, string> = {};
  for (const id of ids) {
    const plugin = getPlugin(id);
    if (plugin) deps[plugin.pkg] = CAP_VERSION;
  }
  return deps;
}

export { CAP_VERSION };
