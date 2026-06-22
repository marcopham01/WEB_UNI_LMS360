import type { Meta, StoryObj } from "@storybook/react";
import { Timeline, TimelineItem } from "@/components/ui/Timeline";

const meta = {
  title: "UI/Timeline",
  component: Timeline,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => (
    <Timeline>
      <TimelineItem title="Order placed" time="10:00" />
      <TimelineItem title="Processing" time="10:30" />
      <TimelineItem title="Shipped" time="12:00" />
    </Timeline>
  ),
};
