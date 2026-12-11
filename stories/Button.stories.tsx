import type { Meta, StoryFn } from '@storybook/react-vite';
import { Button, type ButtonProps } from '../src';

export default {
  title: 'UI/Button',
  component: Button,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

const Template: StoryFn<ButtonProps> = (args) => <Button {...args} />;

export const Primary = Template.bind({});
Primary.args = {
	children: 'Button',
};

export const Secondary = Template.bind({});
Secondary.args = {
};
