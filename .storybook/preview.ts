import type { Preview } from '@storybook/react-vite';
import '../src/brands/brands.css';
import '../src/brands/shared.css';

const preview: Preview = {
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
	},
};

export default preview;
