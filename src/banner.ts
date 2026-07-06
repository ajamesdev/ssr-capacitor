import pc from 'picocolors';

const LOGO = String.raw`
   ___ ___ ___     ___ __ _ _ __
  / __/ __| '__|  / __/ _' | '_ \
  \__ \__ \ |    | (_| (_| | |_) |
  |___/___/_|     \___\__,_| .__/
                           |_|
`;

export function banner(version: string): string {
  const lines = LOGO.split('\n');
  // simple two-tone split: web half cyan, native half magenta
  const colored = lines
    .map((line) => {
      const mid = 18;
      return pc.cyan(line.slice(0, mid)) + pc.magenta(line.slice(mid));
    })
    .join('\n');
  return (
    colored +
    '\n  ' +
    pc.bold('ssr-capacitor') +
    pc.dim(` v${version}`) +
    pc.dim('  ·  one codebase, web + native\n')
  );
}
