import type { StorybookConfig } from '@storybook/react-vite';
import type { PluginOption } from 'vite';

/** Plugins that shape the npm package (type declarations, per-module CSS imports) have no place in Storybook. */
const LIBRARY_ONLY = ['vite:dts', 'arta-ui:module-headers'];
const withoutLibraryPlugins = (plugins: PluginOption[] = []): PluginOption[] => plugins.flat(Infinity as 1)
	.filter((plugin) => !(plugin && typeof plugin === 'object' && 'name' in plugin && LIBRARY_ONLY.includes(plugin.name)));

const config: StorybookConfig = {
	stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
	addons: ['@storybook/addon-docs'],
	framework: {
		name: '@storybook/react-vite',
		options: {},
	},
	viteFinal: (config) => ({ ...config, plugins: withoutLibraryPlugins(config.plugins) }),
};

export default config;
