import fs from 'node:fs';
import path from 'node:path';

/** npm package name rules, minus scopes (scoped project names get unscoped dirs anyway). */
export function isValidPackageName(name: string): boolean {
  return /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(name);
}

export function toValidPackageName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/^[._]/, '')
    .replace(/[^a-z0-9-~]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Derive a reverse-DNS app id from a project name, e.g. "my app" -> "com.myapp.app".
 * Segments of a Java package can't start with a digit, so we prefix those.
 */
export function toAppId(name: string): string {
  let segment = toValidPackageName(name).replace(/[^a-z0-9]/g, '');
  if (!segment) segment = 'app';
  if (/^[0-9]/.test(segment)) segment = 'x' + segment;
  return `com.${segment}.app`;
}

const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.svelte', '.json', '.html',
  '.css', '.md', '.txt', '.svg', '.gitignore', '.env'
]);

export function isTextFile(filePath: string): boolean {
  const base = path.basename(filePath);
  if (base === '_gitignore' || base.startsWith('.')) return true;
  return TEXT_EXTENSIONS.has(path.extname(base));
}

export function replaceTokens(content: string, tokens: Record<string, string>): string {
  return content.replace(/\{\{(\w+)\}\}/g, (match, key: string) => tokens[key] ?? match);
}

/**
 * Recursively copy a template directory, replacing {{tokens}} in text files.
 * Files named "_gitignore" are renamed to ".gitignore" (npm strips .gitignore
 * from published packages, so templates can't ship one directly).
 */
export function copyTemplate(src: string, dest: string, tokens: Record<string, string>): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destName = entry.name === '_gitignore' ? '.gitignore' : entry.name;
    const destPath = path.join(dest, destName);
    if (entry.isDirectory()) {
      copyTemplate(srcPath, destPath, tokens);
    } else if (isTextFile(srcPath)) {
      const content = fs.readFileSync(srcPath, 'utf8');
      fs.writeFileSync(destPath, replaceTokens(content, tokens));
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

export function detectPackageManager(): PackageManager {
  const userAgent = process.env.npm_config_user_agent ?? '';
  if (userAgent.startsWith('pnpm')) return 'pnpm';
  if (userAgent.startsWith('yarn')) return 'yarn';
  if (userAgent.startsWith('bun')) return 'bun';
  return 'npm';
}

export function isDirEmpty(dir: string): boolean {
  if (!fs.existsSync(dir)) return true;
  return fs.readdirSync(dir).filter((f) => f !== '.git').length === 0;
}

export function readJson(filePath: string): any {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function writeJson(filePath: string, data: unknown): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
}

/** Sort an object's keys alphabetically -- keeps package.json dependency blocks tidy. */
export function sortKeys<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).sort(([a], [b]) => a.localeCompare(b))
  ) as T;
}
