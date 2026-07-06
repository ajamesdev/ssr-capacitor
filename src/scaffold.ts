import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Framework } from './frameworks.js';
import { CAP_VERSION, getPlugin, pluginDependencies } from './plugins.js';
import {
  copyTemplate,
  readJson,
  sortKeys,
  writeJson,
  type PackageManager
} from './utils.js';

export interface ScaffoldOptions {
  /** Absolute path the project is created in. */
  targetDir: string;
  /** Display name, used as the Capacitor appName. */
  name: string;
  pkgName: string;
  appId: string;
  framework: Framework;
  /** Plugin ids from the catalog in plugins.ts. */
  plugins: string[];
  platforms: ('android' | 'ios')[];
  git: boolean;
  install: boolean;
  pm: PackageManager;
}

export interface ScaffoldResult {
  warnings: string[];
}

// dist/scaffold.js -> ../templates; also works from src/ during tests
const TEMPLATES_ROOT = fileURLToPath(new URL('../templates', import.meta.url));

export function scaffold(
  opts: ScaffoldOptions,
  onStep: (step: string) => void = () => {}
): ScaffoldResult {
  const warnings: string[] = [];
  const templateDir = path.join(TEMPLATES_ROOT, opts.framework.id);
  if (!fs.existsSync(templateDir)) {
    throw new Error(`Template for "${opts.framework.id}" is missing (${templateDir}).`);
  }

  onStep('Copying template files');
  copyTemplate(templateDir, opts.targetDir, {
    name: opts.name,
    pkgName: opts.pkgName,
    appId: opts.appId
  });

  onStep('Wiring up Capacitor');
  patchPackageJson(opts);
  writeCapacitorConfig(opts);
  appendPluginDocs(opts);

  if (opts.git) {
    onStep('Initialising git repository');
    const gitWarning = initGit(opts.targetDir);
    if (gitWarning) warnings.push(gitWarning);
  }

  if (opts.install) {
    onStep(`Installing dependencies with ${opts.pm} (this can take a minute)`);
    const installWarning = installDeps(opts.targetDir, opts.pm);
    if (installWarning) warnings.push(installWarning);
  }

  return { warnings };
}

function patchPackageJson(opts: ScaffoldOptions): void {
  const pkgPath = path.join(opts.targetDir, 'package.json');
  const pkg = readJson(pkgPath);

  pkg.name = opts.pkgName;

  pkg.dependencies = pkg.dependencies ?? {};
  pkg.dependencies['@capacitor/core'] = CAP_VERSION;
  for (const platform of opts.platforms) {
    pkg.dependencies[`@capacitor/${platform}`] = CAP_VERSION;
  }
  Object.assign(pkg.dependencies, pluginDependencies(opts.plugins));
  pkg.dependencies = sortKeys(pkg.dependencies);

  pkg.devDependencies = pkg.devDependencies ?? {};
  pkg.devDependencies['@capacitor/cli'] = CAP_VERSION;
  pkg.devDependencies = sortKeys(pkg.devDependencies);

  writeJson(pkgPath, pkg);
}

function writeCapacitorConfig(opts: ScaffoldOptions): void {
  const config = `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: '${opts.appId}',
  appName: '${opts.name}',
  webDir: '${opts.framework.webDir}'
  // For live reload during development, point the native shell at your dev
  // server instead of the bundled assets:
  // server: { url: 'http://<your-lan-ip>:5173', cleartext: true }
};

export default config;
`;
  fs.writeFileSync(path.join(opts.targetDir, 'capacitor.config.ts'), config);
}

/**
 * The generated README documents exactly what was picked, including any
 * manual native setup a plugin needs (permissions, FCM config, ...).
 */
function appendPluginDocs(opts: ScaffoldOptions): void {
  if (opts.plugins.length === 0) return;
  const readmePath = path.join(opts.targetDir, 'README.md');
  if (!fs.existsSync(readmePath)) return;

  const lines = ['', '## Capacitor plugins', ''];
  for (const id of opts.plugins) {
    const plugin = getPlugin(id);
    if (!plugin) continue;
    lines.push(`- **${plugin.label}** (\`${plugin.pkg}\`) — ${plugin.hint}`);
    if (plugin.setupNote) {
      lines.push(`  - ⚠ ${plugin.setupNote}`);
    }
  }
  lines.push('');
  fs.appendFileSync(readmePath, lines.join('\n'));
}

function initGit(cwd: string): string | undefined {
  const init = spawnSync('git', ['init', '-b', 'main'], { cwd, stdio: 'ignore' });
  if (init.status !== 0) {
    return 'Could not initialise a git repository (is git installed?).';
  }
  spawnSync('git', ['add', '-A'], { cwd, stdio: 'ignore' });
  const commit = spawnSync('git', ['commit', '-m', 'initial scaffold'], {
    cwd,
    stdio: 'ignore'
  });
  if (commit.status !== 0) {
    return 'Created a git repo but the initial commit failed (missing git user config?). Commit manually when ready.';
  }
  return undefined;
}

function installDeps(cwd: string, pm: PackageManager): string | undefined {
  const result = spawnSync(pm, ['install'], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    shell: process.platform === 'win32'
  });
  if (result.status !== 0) {
    const tail = (result.stderr ?? '').trim().split('\n').slice(-4).join('\n');
    return `Dependency install failed — run "${pm} install" yourself.\n${tail}`;
  }
  return undefined;
}
