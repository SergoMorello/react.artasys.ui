import type { Meta, StoryFn } from '@storybook/react-vite';
import { Progress, type ProgressProps } from '../src';

export default {
  title: 'UI/Progress',
  component: Progress,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

const Template: StoryFn<ProgressProps> = (args) => <Progress {...args} />;

export const Primary = Template.bind({});
Primary.args = {
};

export const Secondary = Template.bind({});
Secondary.args = {
};
