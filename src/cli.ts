import fs from 'node:fs';
import path from 'node:path';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import { banner } from './banner.js';
import { FRAMEWORKS, getFramework, type Framework } from './frameworks.js';
import { PLUGINS, getPlugin } from './plugins.js';
import { scaffold } from './scaffold.js';
import {
	detectPackageManager,
	isDirEmpty,
	isValidPackageName,
	toAppId,
	toValidPackageName
} from './utils.js';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const HELP = `
create-ssr-capacitor v${pkg.version}

Scaffold an SSR web app with Capacitor mobile support baked in.

Usage:
  create-ssr-capacitor [directory] [options]

Options:
  -f, --framework <id>   sveltekit | nextjs | tanstack
  -p, --plugins <ids>    comma-separated Capacitor plugins, or "none"
                         (${PLUGINS.map((pl) => pl.id).join(', ')})
      --platforms <ids>  android,ios (default: android,ios)
      --app-id <id>      reverse-DNS app id, e.g. com.acme.app
      --no-install       skip installing dependencies
      --no-git           skip git init
  -y, --yes              use defaults for anything not passed as a flag
  -h, --help             show this help
  -v, --version          show version
`;

export interface Argv {
	_: string[];
	help?: boolean;
	version?: boolean;
	yes?: boolean;
	install: boolean;
	git: boolean;
	framework?: string;
	plugins?: string;
	platforms?: string;
	'app-id'?: string;
}

function bail(message: string): never {
	p.cancel(message);
	process.exit(1);
}

function exitOnCancel<T>(value: T | symbol): T {
	if (p.isCancel(value)) bail('Cancelled.');
	return value as T;
}

/**
 * Prompts silently die when stdin isn't a TTY (CI, piped input) -- the process
 * would exit 0 having done nothing. Fail loudly instead and name the flag.
 */
function ensureInteractive(flag: string): void {
	if (!process.stdin.isTTY) {
		bail(`stdin is not interactive — pass ${flag} (or --yes) to run without prompts.`);
	}
}

function parseList(input: string): string[] {
	return input
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
}

export async function run(argv: Argv): Promise<void> {
	if (argv.help) {
		console.log(HELP);
		return;
	}
	if (argv.version) {
		console.log(pkg.version);
		return;
	}

	console.log(banner(pkg.version));
	p.intro(pc.inverse(' create-ssr-capacitor '));

	// --- project directory -------------------------------------------------
	let dirArg = argv._[0];
	if (!dirArg && !argv.yes) {
		ensureInteractive('a directory argument');
		dirArg = exitOnCancel(
			await p.text({
				message: 'Where should the project live?',
				placeholder: 'my-app',
				defaultValue: 'my-app'
			})
		);
	}
	dirArg ||= 'my-app';

	const targetDir = path.resolve(process.cwd(), dirArg);
	const name = dirArg === '.' ? path.basename(targetDir) : path.basename(dirArg);
	const pkgName = isValidPackageName(name) ? name : toValidPackageName(name);
	if (!pkgName) bail(`Can't derive a package name from "${name}".`);

	if (!isDirEmpty(targetDir)) {
		if (argv.yes) {
			bail(`Directory ${pc.bold(dirArg)} is not empty.`);
		}
		ensureInteractive('an empty directory');
		const proceed = exitOnCancel(
			await p.confirm({
				message: `Directory ${pc.bold(dirArg)} is not empty. Continue anyway?`,
				initialValue: false
			})
		);
		if (!proceed) bail('Cancelled.');
	}

	// --- framework ----------------------------------------------------------
	let framework: Framework | undefined;
	if (argv.framework) {
		framework = getFramework(argv.framework);
		if (!framework) {
			bail(
				`Unknown framework "${argv.framework}". Expected one of: ` +
					FRAMEWORKS.map((f) => f.id).join(', ')
			);
		}
	} else if (argv.yes) {
		framework = FRAMEWORKS[0];
	} else {
		ensureInteractive('--framework');
		framework = exitOnCancel(
			await p.select({
				message: 'Which framework?',
				options: FRAMEWORKS.map((f) => ({
					value: f,
					label: f.label,
					hint: f.hint
				}))
			})
		);
	}
	if (!framework) bail('No framework selected.');

	// --- capacitor plugins ---------------------------------------------------
	let pluginIds: string[];
	if (argv.plugins !== undefined) {
		pluginIds = argv.plugins === 'none' ? [] : parseList(argv.plugins);
		for (const id of pluginIds) {
			if (!getPlugin(id)) {
				bail(
					`Unknown plugin "${id}". Expected any of: ` +
						PLUGINS.map((pl) => pl.id).join(', ')
				);
			}
		}
	} else if (argv.yes) {
		pluginIds = [];
	} else {
		ensureInteractive('--plugins');
		pluginIds = exitOnCancel(
			await p.multiselect({
				message: 'Capacitor plugins? (space to toggle, enter to confirm)',
				options: PLUGINS.map((pl) => ({
					value: pl.id,
					label: pl.label,
					hint: pl.hint
				})),
				required: false
			})
		);
	}

	// --- native platforms ----------------------------------------------------
	let platforms: ('android' | 'ios')[];
	if (argv.platforms !== undefined) {
		const parsed = parseList(argv.platforms);
		for (const pf of parsed) {
			if (pf !== 'android' && pf !== 'ios') {
				bail(`Unknown platform "${pf}". Expected android and/or ios.`);
			}
		}
		platforms = parsed as ('android' | 'ios')[];
	} else if (argv.yes) {
		platforms = ['android', 'ios'];
	} else {
		ensureInteractive('--platforms');
		platforms = exitOnCancel(
			await p.multiselect({
				message: 'Native platforms?',
				options: [
					{ value: 'android' as const, label: 'Android' },
					{ value: 'ios' as const, label: 'iOS' }
				],
				initialValues: ['android' as const, 'ios' as const],
				required: false
			})
		);
	}

	const appId = argv['app-id'] ?? toAppId(name);
	const pm = detectPackageManager();

	// --- scaffold --------------------------------------------------------------
	const s = p.spinner();
	s.start('Scaffolding project');
	const result = scaffold(
		{
			targetDir,
			name,
			pkgName,
			appId,
			framework,
			plugins: pluginIds,
			platforms,
			git: argv.git,
			install: argv.install,
			pm
		},
		(step) => s.message(step)
	);
	s.stop(`Scaffolded ${pc.bold(framework.label)} project in ${pc.bold(dirArg)}`);

	for (const warning of result.warnings) {
		p.log.warn(warning);
	}

	// --- next steps --------------------------------------------------------------
	const steps: string[] = [];
	if (dirArg !== '.') steps.push(`cd ${dirArg}`);
	if (!argv.install) steps.push(`${pm} install`);
	steps.push(`${pm} run dev`);
	steps.push('');
	steps.push(pc.dim('# when you want it on a phone'));
	steps.push(`${pm} run build:mobile`);
	for (const platform of platforms) {
		steps.push(`npx cap add ${platform}`);
	}
	const first = platforms[0] ?? 'android';
	steps.push(`${pm} run ${first}`);

	p.note(steps.join('\n'), 'Next steps');
	p.outro(`Docs: ${pc.underline('https://github.com/ajamesdev/ssr-capacitor')}`);
}
