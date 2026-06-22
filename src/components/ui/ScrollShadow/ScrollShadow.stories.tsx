import type { Meta, StoryObj } from "@storybook/react";
import { ScrollShadow } from "@/components/ui/ScrollShadow";

const meta = {
  title: "UI/ScrollShadow",
  component: ScrollShadow,
  parameters: { layout: "centered" },
} satisfies Meta<typeof ScrollShadow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  render: () => (
    <div className="h-40 w-80">
      <ScrollShadow>
        <div className="space-y-2">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="rounded bg-gray-100 p-2">
              Item {i + 1}
            </div>
          ))}
        </div>
      </ScrollShadow>
    </div>
  ),
};
