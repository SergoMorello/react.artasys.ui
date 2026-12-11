import { readFileSync } from 'node:fs';
import { dirname, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import autoprefixer from 'autoprefixer';

const pkg = JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8'));

/** Dependencies stay imports: the app installs them once and bundles only what it uses. */
const dependencies = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})];
const external = (id: string) => dependencies.some((name) => id === name || id.startsWith(`${name}/`));

/**
 * Compiled CSS must not keep the `.module.css` name: the app's bundler would treat it as a CSS module
 * again, rename the classes and drop the import.
 */
const assetFileNames = (asset: { names?: string[] }) => {
	const name = asset.names?.[0] ?? '';
	return name.endsWith('.css') ? name.replace(/\.module\.css$/, '.css') : '[name][extname]';
};

/**
 * Next.js App Router: modules that touch React (components, hooks, contexts) are client modules.
 * The `index` re-exports and plain helpers (`formatPhone`, `normalizeAmount`) stay without the
 * directive, so a server component that imports one component pulls only that component.
 */
const USE_CLIENT = '"use client";';
const isClientModule = (imports: string[]) => imports.some((id) => id === 'react' || id.startsWith('react/') || id === 'react-hoc-modal');

/**
 * Adds the client directive where it is needed, and makes each ES module import the CSS of its
 * own components: an app that imports only `Input` gets only the styles of `Input` (plus the
 * shared tokens). The CommonJS build stays without CSS imports — Node cannot `require` CSS —
 * and `dist/styles.css` keeps every style in one file.
 */
const moduleHeaders = (): Plugin => ({
	name: 'arta-ui:module-headers',
	apply: 'build',
	enforce: 'post',
	generateBundle(options, bundle) {
		const css = Object.values(bundle).filter((file) => file.type === 'asset' && file.fileName.endsWith('.css'));

		for (const chunk of Object.values(bundle)) {
			if (chunk.type !== 'chunk') continue;
			const imported = options.format === 'es' ? [...(chunk.viteMetadata?.importedCss ?? [])] : [];
			const from = dirname(chunk.fileName);
			const lines = [
				...(isClientModule(chunk.imports) ? [USE_CLIENT] : []),
				...imported.map((file) => {
					const path = relative(from, file).split('\\').join(posix.sep);
					return `import "${path.startsWith('.') ? path : `./${path}`}";`;
				}),
			];
			if (lines.length) chunk.code = `${lines.join('\n')}\n${chunk.code}`;
		}

		// Shared tokens first: every component reads them
		const ordered = [...css].sort((a, b) => Number(!a.fileName.startsWith('brands/')) - Number(!b.fileName.startsWith('brands/')));
		const all = ordered.map((file) => file.type === 'asset' ? String(file.source) : '').join('\n');

		if (options.format === 'cjs') {
			// The ES build already wrote the per-module files
			for (const file of css) delete bundle[file.fileName];
			return;
		}

		this.emitFile({ type: 'asset', fileName: 'styles.css', source: all });
	},
});

export default defineConfig({
	plugins: [
		react(),
		dts({
			entryRoot: 'src',
			include: ['src', 'types.d.ts'],
			insertTypesEntry: true,
		}),
		moduleHeaders(),
	],

	css: {
		modules: {
			generateScopedName: '[name]__[local]__[hash:base64:5]',
		},
		postcss: {
			plugins: [autoprefixer()],
		},
	},

	build: {
		lib: {
			entry: fileURLToPath(new URL('src/index.ts', import.meta.url)),
			formats: ['es', 'cjs'],
		},
		cssCodeSplit: true,
		minify: false,
		rollupOptions: {
			external,
			output: [
				{
					format: 'es',
					preserveModules: true,
					preserveModulesRoot: 'src',
					entryFileNames: '[name].js',
					assetFileNames,
				},
				{
					format: 'cjs',
					preserveModules: true,
					preserveModulesRoot: 'src',
					entryFileNames: '[name].cjs',
					assetFileNames,
					exports: 'named',
				},
			],
		},
	},
});
