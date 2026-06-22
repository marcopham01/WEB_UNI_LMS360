import type { Meta, StoryObj } from "@storybook/react";
import { Tag } from "@/components/ui";
import type { ColorType } from "@/constants/app";

const meta = {
  title: "UI/Tag",
  component: Tag,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    color: {
      control: "select",
      options: [
        "neutral",
        "primary",
        "secondary",
        "info",
        "success",
        "warning",
        "error",
      ] satisfies ColorType[],
    },
    variant: { control: "radio", options: ["filled", "outlined", "soft"] },
    children: { control: "text" },
    isGlow: { control: "boolean" },
    href: { control: "text" },
  },
  args: {
    children: "Link Tag",
    color: "primary",
    href: "#",
  },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

export const Colors: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      {(
        [
          "neutral",
          "primary",
          "secondary",
          "info",
          "success",
          "warning",
          "error",
        ] as ColorType[]
      ).map((c) => (
        <Tag key={c} {...args} color={c}>
          {c}
        </Tag>
      ))}
    </div>
  ),
};
