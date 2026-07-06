<script lang="ts">
  import { onMount } from 'svelte';
  import { getPlatform, isNative, type Platform } from '$lib/platform';

  let platform: Platform | 'server' = $state('server');
  let native = $state(false);

  onMount(() => {
    platform = getPlatform();
    native = isNative();
  });
</script>

<svelte:head>
  <title>{{name}}</title>
</svelte:head>

<main>
  <p class="chip" class:native>
    {#if native}
      running natively on {platform}
    {:else}
      running on the {platform === 'server' ? 'web' : platform}, server-rendered
    {/if}
  </p>

  <h1>{{name}}</h1>
  <p class="tagline">
    One SvelteKit codebase. SSR on the web, a native app through Capacitor.
  </p>

  <section class="cards">
    <div class="card">
      <h2>Web</h2>
      <code>npm run build</code>
      <p>Server-side rendered via <code>adapter-auto</code>.</p>
    </div>
    <div class="card">
      <h2>Mobile</h2>
      <code>npm run android</code>
      <p>Static shell via <code>adapter-static</code>, bundled by Capacitor.</p>
    </div>
  </section>

  <p class="hint">Edit <code>src/routes/+page.svelte</code> to get started.</p>
</main>

<style>
  :global(body) {
    margin: 0;
    font-family: ui-sans-serif, system-ui, sans-serif;
    background: #0b1020;
    color: #e7ecf5;
    min-height: 100vh;
  }

  main {
    max-width: 40rem;
    margin: 0 auto;
    padding: 4rem 1.5rem calc(2rem + env(safe-area-inset-bottom));
    text-align: center;
  }

  h1 {
    font-size: 2.75rem;
    margin: 1rem 0 0.5rem;
    background: linear-gradient(90deg, #4cc9f0, #b388ff);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .tagline {
    color: #9aa7bd;
  }

  .chip {
    display: inline-block;
    padding: 0.35rem 0.9rem;
    border-radius: 999px;
    border: 1px solid #2b3a5e;
    background: #131a30;
    color: #4cc9f0;
    font-size: 0.85rem;
  }

  .chip.native {
    color: #b388ff;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 1rem;
    margin-top: 2.5rem;
    text-align: left;
  }

  .card {
    border: 1px solid #22304f;
    border-radius: 12px;
    padding: 1.25rem;
    background: #101830;
  }

  .card h2 {
    margin: 0 0 0.5rem;
    font-size: 1.1rem;
  }

  .card p {
    color: #9aa7bd;
    font-size: 0.9rem;
    margin-bottom: 0;
  }

  code {
    background: #1a2440;
    padding: 0.15rem 0.4rem;
    border-radius: 6px;
    font-size: 0.85em;
  }

  .hint {
    margin-top: 3rem;
    color: #6b7890;
    font-size: 0.9rem;
  }
</style>
