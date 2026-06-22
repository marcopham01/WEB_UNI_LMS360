import type { Meta, StoryObj } from "@storybook/react";
import { Circlebar } from "@/components/ui/Circlebar";

const meta = {
  title: "UI/Circlebar",
  component: Circlebar,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100, step: 1 } },
    isIndeterminate: { control: "boolean" },
    variant: { control: "radio", options: ["default", "soft", "gradient"] },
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
      ],
    },
    isActive: { control: "boolean" },
    size: { control: { type: "range", min: 12, max: 80, step: 4 } },
  },
  args: {
    value: 66,
    isIndeterminate: false,
    variant: "default",
    color: "primary",
    size: 40,
  },
} satisfies Meta<typeof Circlebar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Determinate: Story = {};

export const Gradient: Story = {
  args: {
    variant: "gradient",
    gradient: { start: "#22d3ee", end: "#a78bfa" },
  },
};
