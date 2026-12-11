import type { Meta, StoryFn } from '@storybook/react-vite';
import { Element, type ElementProps } from '../../../src';

export default {
  title: 'UI/Form/Element',
  component: Element,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

const Template: StoryFn<ElementProps> = (args) => <Element {...args} />;

export const Primary = Template.bind({});
Primary.args = {
};

export const Secondary = Template.bind({});
Secondary.args = {
};
