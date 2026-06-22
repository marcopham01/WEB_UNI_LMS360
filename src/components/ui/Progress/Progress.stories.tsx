import type { Meta, StoryObj } from "@storybook/react";
import { Progress } from "@/components/ui/Progress";

const meta = {
  title: "UI/Progress",
  component: Progress,
  parameters: { layout: "centered" },
  args: {
    value: 60,
    showRail: true,
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
