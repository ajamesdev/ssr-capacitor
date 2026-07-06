#!/usr/bin/env node
import mri from 'mri';
import pc from 'picocolors';
import { run, type Argv } from './cli.js';

const argv = mri(process.argv.slice(2), {
  alias: {
    f: 'framework',
    p: 'plugins',
    h: 'help',
    v: 'version'
  },
  boolean: ['help', 'version', 'install', 'git', 'yes'],
  string: ['framework', 'plugins', 'platforms', 'app-id'],
  default: { install: true, git: true }
});

run(argv as unknown as Argv).catch((err: unknown) => {
  console.error(pc.red('✖') + ' ' + (err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
