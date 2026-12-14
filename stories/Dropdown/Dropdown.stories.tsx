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

export const CustomArrow = Template.bind({});
CustomArrow.args = {
	children: <a href="#equipment">Оборудование</a>,
	items: [
		<DropdownItem key="6"><a href="#edm">Электроэрозионные станки</a></DropdownItem>,
		<DropdownItem key="7"><a href="#copy">Копировально-прошивные станки</a></DropdownItem>,
	],
	arrowIcon: (
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
			<path d="M2.5 6 8.5 12l6-6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
		</svg>
	),
	hover: true,
	enableRerenderItems: false,
};

export const Inline = Template.bind({});
Inline.args = {
	children: <a href="#company">Компания</a>,
	items: [
		<DropdownItem key="8"><a href="#about">О компании</a></DropdownItem>,
		<DropdownItem key="9"><a href="#delivery">Условия и доставка</a></DropdownItem>,
	],
	inline: true,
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
