import type { Meta, StoryObj } from "@storybook/react";
import { Spinner } from "@/components/ui";
import type { ColorType } from "@/constants/app";

const meta = {
  title: "UI/Spinner",
  component: Spinner,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    variant: { control: "radio", options: ["default", "soft", "innerDot"] },
    color: {
      control: "select",
      options: [
        "neutral",
        "primary",
        "secondary",
        "info",
        "success",
        "warning",
        "error",
      ] satisfies ColorType[],
    },
    isElastic: { control: "boolean" },
    animate: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  args: {
    variant: "default",
    color: "primary",
  },
} satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

export const AllVariants: Story = {
  render: (args) => (
    <div className="flex items-center gap-6">
      <Spinner {...args} variant="default" />
      <Spinner {...args} variant="soft" />
      <Spinner {...args} variant="innerDot" />
    </div>
  ),
};
