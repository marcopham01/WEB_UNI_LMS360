import type { Meta, StoryObj } from "@storybook/react";
import { Textarea } from "@/components/ui/Form/Textarea";

const meta = {
  title: "UI/Form/Textarea",
  component: Textarea,
  parameters: { layout: "centered" },
  args: {
    label: "Message",
    placeholder: "Type your message...",
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
