import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/components/ui";
import type { ColorType } from "@/constants/app";

const meta = {
  title: "UI/Button",
  component: Button,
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
    variant: {
      control: "radio",
      options: ["filled", "outlined", "soft", "flat"],
    },
    isIcon: { control: "boolean" },
    isGlow: { control: "boolean" },
    disabled: { control: "boolean" },
    children: { control: "text" },
  },
  args: {
    children: "Button",
    color: "primary",
    variant: "filled",
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex gap-3">
      <Button {...args} variant="filled">
        Filled
      </Button>
      <Button {...args} variant="soft">
        Soft
      </Button>
      <Button {...args} variant="outlined">
        Outlined
      </Button>
      <Button {...args} variant="flat">
        Flat
      </Button>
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
        <Button key={c} {...args} color={c}>
          {c}
        </Button>
      ))}
    </div>
  ),
};
