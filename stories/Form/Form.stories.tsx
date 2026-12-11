import type { Meta, StoryFn } from '@storybook/react-vite';
import { Form, type FormProps } from '../../src';

export default {
  title: 'UI/Form',
  component: Form,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

const Template: StoryFn<FormProps> = (args) => <Form {...args} />;

export const Primary = Template.bind({});
Primary.args = {
};

export const Secondary = Template.bind({});
Secondary.args = {
};
