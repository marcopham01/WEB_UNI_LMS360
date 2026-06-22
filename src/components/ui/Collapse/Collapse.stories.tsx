import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Collapse } from "@/components/ui/Collapse";

const meta = {
  title: "UI/Collapse",
  component: Collapse,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Collapse>;

export default meta;
type Story = StoryObj<typeof meta>;

function CollapseDemo(props: React.ComponentProps<typeof Collapse>) {
  const [open, setOpen] = useState(true);
  const { in: rest } = props as any;
  return (
    <div className="w-[360px] space-y-2">
      <button
        className="rounded bg-gray-200 px-3 py-1"
        onClick={() => setOpen((v) => !v)}
      >
        Toggle
      </button>
      <Collapse in={open} {...rest}>
        <div className="rounded bg-gray-100 p-3">Hidden content</div>
      </Collapse>
    </div>
  );
}

export const Basic: Story = {
  args: {
    // children is required by the component type but provided via render below
  } as any,
  render: (args) => <CollapseDemo {...(args as any)} />,
};
