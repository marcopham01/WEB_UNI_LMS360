import type { Meta, StoryObj } from "@storybook/react";
import { Radio } from "@/components/ui";

const meta = {
  title: "UI/Form/Radio",
  component: Radio,
  parameters: { layout: "centered" },
  args: {
    name: "group",
    label: "Option",
  },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
