import type { Meta, StoryObj } from "@storybook/react";
import { Select } from "@/components/ui/Form/Select";

const meta = {
  title: "UI/Form/Select",
  component: Select,
  parameters: { layout: "centered" },
  args: {
    label: "Select",
    data: [
      { label: "Apple", value: "apple" },
      { label: "Banana", value: "banana" },
      { label: "Orange", value: "orange" },
    ],
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
