import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "@/components/ui";

const meta = {
  title: "UI/Form/Input",
  component: Input,
  parameters: { layout: "centered" },
  args: {
    placeholder: "Type here...",
    label: "Label",
    description: "Helper text",
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
