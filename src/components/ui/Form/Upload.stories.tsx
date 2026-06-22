import type { Meta, StoryObj } from "@storybook/react";
import { Upload } from "@/components/ui/Form/Upload";

const meta = {
  title: "UI/Form/Upload",
  component: Upload,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Upload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    // children is required by the component type but provided via render below
  } as any,
  render: () => (
    <Upload onChange={(files) => console.log(files)}>
      {({ onClick }) => (
        <button className="rounded bg-gray-200 px-3 py-1" onClick={onClick}>
          Select File
        </button>
      )}
    </Upload>
  ),
};
