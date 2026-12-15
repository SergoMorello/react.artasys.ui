import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../src/Input/Input';

const meta = { title: 'UI/Input', component: Input } satisfies Meta<typeof Input>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Text: Story = {
	args: { label: 'Название', placeholder: 'Название проекта' },
};

export const Phone: Story = {
	args: { label: 'Телефон', type: 'tel', phoneRegion: 'RU', defaultValue: '+79001234567' },
};

export const Money: Story = {
	args: { label: 'Сумма', type: 'money', defaultValue: '1234567,50' },
};

export const Multiline: Story = {
	args: { label: 'Описание', textarea: true, rows: 3, maxRows: 8 },
};

export const WithIcon: Story = {
	args: {
		'aria-label': 'Поиск',
		type: 'search',
		placeholder: 'Поиск по названию...',
		icon: <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="7" cy="7" r="5" /><path d="m11 11 3.5 3.5" /></svg>,
	},
};

export const SearchWithoutClear: Story = {
	args: { ...WithIcon.args, clearable: false, defaultValue: 'Крестика нет' },
};
