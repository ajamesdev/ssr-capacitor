import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../src/frameworks.js';
import { scaffold, type ScaffoldOptions } from '../src/scaffold.js';

const tmpDirs: string[] = [];

function makeTarget(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ssr-cap-test-'));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function options(overrides: Partial<ScaffoldOptions>): ScaffoldOptions {
  return {
    targetDir: makeTarget(),
    name: 'demo-app',
    pkgName: 'demo-app',
    appId: 'com.demoapp.app',
    framework: FRAMEWORKS[0]!,
    plugins: [],
    platforms: ['android'],
    git: false,
    install: false,
    pm: 'npm',
    ...overrides
  };
}

describe('scaffold', () => {
  for (const framework of FRAMEWORKS) {
    it(`produces a wired-up ${framework.id} project`, () => {
      const opts = options({ framework });
      scaffold(opts);

      const pkg = JSON.parse(
        fs.readFileSync(path.join(opts.targetDir, 'package.json'), 'utf8')
      );
      expect(pkg.name).toBe('demo-app');
      expect(pkg.dependencies['@capacitor/core']).toBeDefined();
      expect(pkg.dependencies['@capacitor/android']).toBeDefined();
      expect(pkg.dependencies['@capacitor/ios']).toBeUndefined();
      expect(pkg.devDependencies['@capacitor/cli']).toBeDefined();
      expect(pkg.scripts['build:mobile']).toBeDefined();

      const capConfig = fs.readFileSync(
        path.join(opts.targetDir, 'capacitor.config.ts'),
        'utf8'
      );
      expect(capConfig).toContain("appId: 'com.demoapp.app'");
      expect(capConfig).toContain(`webDir: '${framework.webDir}'`);

      // _gitignore is renamed on copy
      expect(fs.existsSync(path.join(opts.targetDir, '.gitignore'))).toBe(true);
      expect(fs.existsSync(path.join(opts.targetDir, '_gitignore'))).toBe(false);

      // no template tokens left behind
      const readme = fs.readFileSync(
        path.join(opts.targetDir, 'README.md'),
        'utf8'
      );
      expect(readme).not.toContain('{{');
      expect(readme).toContain('demo-app');
    });
  }

  it('adds selected plugins to dependencies and documents them', () => {
    const opts = options({ plugins: ['camera', 'push'] });
    scaffold(opts);

    const pkg = JSON.parse(
      fs.readFileSync(path.join(opts.targetDir, 'package.json'), 'utf8')
    );
    expect(pkg.dependencies['@capacitor/camera']).toBeDefined();
    expect(pkg.dependencies['@capacitor/push-notifications']).toBeDefined();

    const readme = fs.readFileSync(path.join(opts.targetDir, 'README.md'), 'utf8');
    expect(readme).toContain('## Capacitor plugins');
    expect(readme).toContain('@capacitor/camera');
    // camera has a manual setup note
    expect(readme).toContain('NSCameraUsageDescription');
  });

  it('adds both platforms when asked', () => {
    const opts = options({ platforms: ['android', 'ios'] });
    scaffold(opts);
    const pkg = JSON.parse(
      fs.readFileSync(path.join(opts.targetDir, 'package.json'), 'utf8')
    );
    expect(pkg.dependencies['@capacitor/android']).toBeDefined();
    expect(pkg.dependencies['@capacitor/ios']).toBeDefined();
  });

  it('throws on a missing template', () => {
    const opts = options({
      framework: { ...FRAMEWORKS[0]!, id: 'nope' as never }
    });
    expect(() => scaffold(opts)).toThrow(/missing/i);
  });
});
