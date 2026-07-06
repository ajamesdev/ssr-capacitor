// One codebase, two builds:
//  - web:    `npm run build`        -> full SSR
//  - mobile: `npm run build:mobile` -> static export for Capacitor (out/)
const forCapacitor = Boolean(process.env.CAPACITOR_BUILD);

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: forCapacitor ? 'export' : undefined,
  // next/image optimisation needs a server, which the native shell doesn't have
  images: forCapacitor ? { unoptimized: true } : {}
};

export default nextConfig;
