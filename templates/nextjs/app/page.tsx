'use client';

import { useEffect, useState } from 'react';
import { getPlatform, isNative, type Platform } from '@/lib/platform';

export default function Home() {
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
        One Next.js codebase. SSR on the web, a native app through Capacitor.
      </p>

      <section className="cards">
        <div className="card">
          <h2>Web</h2>
          <code>npm run build</code>
          <p>Full server-side rendering, deploy anywhere Next.js runs.</p>
        </div>
        <div className="card">
          <h2>Mobile</h2>
          <code>npm run android</code>
          <p>
            Static export (<code>output: &quot;export&quot;</code>), bundled by
            Capacitor.
          </p>
        </div>
      </section>

      <p className="hint">
        Edit <code>app/page.tsx</code> to get started.
      </p>
    </main>
  );
}
