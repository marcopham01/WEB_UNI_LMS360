import type { Meta, StoryObj } from "@storybook/react";
import { Box } from "@/components/ui";

const meta = {
  title: "UI/Box",
  component: Box,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Box>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => <Box className="rounded bg-gray-100 p-4">Box content</Box>,
};
