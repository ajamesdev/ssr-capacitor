import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  define: {
    // Lets app code (and +layout.ts) know which target is being built.
    'import.meta.env.CAPACITOR_BUILD': JSON.stringify(
      Boolean(process.env.CAPACITOR_BUILD)
    )
  }
});
