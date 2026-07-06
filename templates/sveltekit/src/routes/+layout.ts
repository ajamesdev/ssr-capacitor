// SSR on the web. The Capacitor build ships as a client-rendered shell, so
// there is no server to render on a device -- adapter-static's index.html
// fallback plus ssr=false gives us a proper SPA there.
export const ssr = !import.meta.env.CAPACITOR_BUILD;
export const prerender = false;
