import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "@/components/ui";

const meta = {
  title: "UI/Form/Checkbox",
  component: Checkbox,
  parameters: { layout: "centered" },
  args: {
    label: "Accept terms",
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
