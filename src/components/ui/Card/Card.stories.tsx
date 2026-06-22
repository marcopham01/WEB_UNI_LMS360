import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "@/components/ui";

const meta = {
  title: "UI/Card",
  component: Card,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    skin: { control: "radio", options: ["none", "bordered", "shadow"] },
  },
  args: {
    skin: "bordered",
  },
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: (args) => (
    <Card {...args} className="w-[320px] p-6">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Card Title</h3>
        <p className="dark:text-dark-200 text-sm text-gray-600">
          This is a simple card using current theme skin.
        </p>
      </div>
    </Card>
  ),
};
