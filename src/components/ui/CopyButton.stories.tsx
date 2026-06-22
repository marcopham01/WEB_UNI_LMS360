import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from "@/components/ui/CopyButton";

const meta = {
  title: "UI/CopyButton",
  component: CopyButton,
  parameters: { layout: "centered" },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    // children is required by the component type but provided via render below
  } as any,
  render: () => (
    <CopyButton value="Copy me!" timeout={1000}>
      {({ copy, copied }) => (
        <button className="rounded bg-gray-200 px-3 py-1" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      )}
    </CopyButton>
  ),
};
