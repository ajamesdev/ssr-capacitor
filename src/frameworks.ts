export interface Framework {
  id: 'sveltekit' | 'nextjs' | 'tanstack';
  label: string;
  hint: string;
  /** Directory Capacitor bundles into the native app (capacitor.config webDir). */
  webDir: string;
  devCommand: string;
  /** How the mobile (static) build is produced, for docs and the outro message. */
  mobileBuildNote: string;
}

export const FRAMEWORKS: Framework[] = [
  {
    id: 'sveltekit',
    label: 'SvelteKit',
    hint: 'adapter-auto on the web, adapter-static for the app shell',
    webDir: 'build',
    devCommand: 'dev',
    mobileBuildNote: 'swaps to @sveltejs/adapter-static with an index.html fallback'
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    hint: 'SSR on the web, output: "export" for the app shell',
    webDir: 'out',
    devCommand: 'dev',
    mobileBuildNote: 'sets output: "export" and unoptimized images'
  },
  {
    id: 'tanstack',
    label: 'TanStack Start',
    hint: 'SSR on the web, SPA mode for the app shell',
    webDir: 'dist/client',
    devCommand: 'dev',
    mobileBuildNote: 'enables SPA mode in the Start vite plugin'
  }
];

export function getFramework(id: string): Framework | undefined {
  return FRAMEWORKS.find((f) => f.id === id);
}
