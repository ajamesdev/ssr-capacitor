declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
  }

  interface ImportMetaEnv {
    /** true when building the static bundle for Capacitor (see vite.config.ts) */
    readonly CAPACITOR_BUILD: boolean;
  }
}

export {};
