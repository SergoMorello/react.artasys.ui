import type { Meta, StoryFn } from '@storybook/react-vite';
import { File, type FileProps } from '../src';

export default {
  title: 'UI/File',
  component: File,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

const Template: StoryFn<FileProps> = (args) => <File {...args} />;

export const Primary = Template.bind({});
Primary.args = {
    children: 'Загрузить файл'
};

export const Secondary = Template.bind({});
Secondary.args = {
};
