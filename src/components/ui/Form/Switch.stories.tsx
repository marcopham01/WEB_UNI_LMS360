import type { Meta, StoryObj } from "@storybook/react";
import { Switch } from "@/components/ui";

const meta = {
  title: "UI/Form/Switch",
  component: Switch,
  parameters: { layout: "centered" },
  args: {
    role: "switch",
    label: "Enable setting",
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
