import type { Meta, StoryFn } from '@storybook/react-vite';
import { Checkbox, type CheckboxProps } from '../src';

export default {
  title: 'UI/Checkbox',
  component: Checkbox,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

const Template: StoryFn<CheckboxProps> = (args) => <Checkbox {...args} />;

export const Primary = Template.bind({});
Primary.args = {
  placeholder: "placeholder"
};

export const Secondary = Template.bind({});
Secondary.args = {
};
