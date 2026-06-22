import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "@/components/ui";
import type { ColorType } from "@/constants/app";

const meta = {
  title: "UI/Badge",
  component: Badge,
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
    isGlow: { control: "boolean" },
    children: { control: "text" },
  },
  args: {
    children: "Badge",
    color: "primary",
    variant: "filled",
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex gap-3">
      <Badge {...args} variant="filled">
        Filled
      </Badge>
      <Badge {...args} variant="soft">
        Soft
      </Badge>
      <Badge {...args} variant="outlined">
        Outlined
      </Badge>
    </div>
  ),
};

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
        <Badge key={c} {...args} color={c}>
          {c}
        </Badge>
      ))}
    </div>
  ),
};
