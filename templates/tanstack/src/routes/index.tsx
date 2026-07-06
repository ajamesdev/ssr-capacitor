import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { getPlatform, isNative, type Platform } from '~/lib/platform';

export const Route = createFileRoute('/')({
  component: Home
});

function Home() {
  const [platform, setPlatform] = useState<Platform | 'server'>('server');
  const [native, setNative] = useState(false);

  useEffect(() => {
    setPlatform(getPlatform());
    setNative(isNative());
  }, []);

  return (
    <main>
      <p className={`chip${native ? ' native' : ''}`}>
        {native
          ? `running natively on ${platform}`
          : `running on the ${platform === 'server' ? 'web' : platform}, server-rendered`}
      </p>

      <h1>{'{{name}}'}</h1>
      <p className="tagline">
        One TanStack Start codebase. SSR on the web, a native app through
        Capacitor.
      </p>

      <section className="cards">
        <div className="card">
          <h2>Web</h2>
          <code>npm run build</code>
          <p>Server-side rendered by the Start server.</p>
        </div>
        <div className="card">
          <h2>Mobile</h2>
          <code>npm run android</code>
          <p>SPA-mode client bundle, packaged by Capacitor.</p>
        </div>
      </section>

      <p className="hint">
        Edit <code>src/routes/index.tsx</code> to get started.
      </p>
    </main>
  );
}
