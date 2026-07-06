import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// One codebase, two builds:
//  - web:    `npm run build`        -> SSR server + client assets
//  - mobile: `npm run build:mobile` -> SPA-mode client bundle for Capacitor
const forCapacitor = Boolean(process.env.CAPACITOR_BUILD);

export default defineConfig({
  plugins: [
    tanstackStart({
      spa: { enabled: forCapacitor }
    }),
    viteReact()
  ],
  define: {
    'import.meta.env.CAPACITOR_BUILD': JSON.stringify(forCapacitor)
  }
});
