import adapterAuto from '@sveltejs/adapter-auto';
import adapterStatic from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

// One codebase, two builds:
//  - web:    `npm run build`        -> SSR via adapter-auto
//  - mobile: `npm run build:mobile` -> static SPA shell for Capacitor
const forCapacitor = Boolean(process.env.CAPACITOR_BUILD);

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: forCapacitor
      ? adapterStatic({ fallback: 'index.html' })
      : adapterAuto()
  }
};

export default config;
