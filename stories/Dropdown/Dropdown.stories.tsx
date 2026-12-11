import type { Meta, StoryFn } from '@storybook/react-vite';
import { Dropdown, DropdownItem, type DropdownProps } from '../../src';

export default {
	title: 'UI/Dropdown',
	component: Dropdown,
	argTypes: {
		onShow: { action: 'show' },
		onHide: { action: 'hide' },
	},
} as Meta<DropdownProps>;

const Template: StoryFn<DropdownProps> = (args) => <Dropdown {...args} />;

export const Primary = Template.bind({});
Primary.args = {
	children: 'Click me',
	items: [
		<DropdownItem key="1">Option 1</DropdownItem>,
		<DropdownItem key="2">Option 2</DropdownItem>,
		<DropdownItem key="3"><a href="#option-3">Option 3</a></DropdownItem>,
	],
	direction: 'down',
	position: 'right',
	arrow: true,
	split: false,
	hover: false,
	disabled: false,
	enableRerenderItems: true,
};

export const Hover = Template.bind({});
Hover.args = {
	children: <a href="#catalog">Каталог</a>,
	items: [
		<DropdownItem key="4"><a href="#phones">Телефоны</a></DropdownItem>,
		<DropdownItem key="5"><a href="#laptops">Ноутбуки</a></DropdownItem>,
	],
	arrow: false,
	hover: true,
	enableRerenderItems: false,
};

export const Split = Template.bind({});
Split.args = {
	children: <button type="button">Действие</button>,
	items: [
		<DropdownItem key="6">Option 6</DropdownItem>,
		<DropdownItem key="7">Option 7</DropdownItem>,
	],
	split: true,
};
