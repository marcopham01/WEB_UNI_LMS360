import type { Meta, StoryObj } from "@storybook/react";
import { Avatar } from "@/components/ui";

const meta = {
  title: "UI/Avatar",
  component: Avatar,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    size: { control: { type: "range", min: 8, max: 64, step: 4 } },
    name: { control: "text" },
    initialColor: {
      control: "select",
      options: [
        "neutral",
        "primary",
        "secondary",
        "info",
        "success",
        "warning",
        "error",
        "auto",
      ],
    },
    initialVariant: { control: "radio", options: ["filled", "soft"] },
  },
  args: {
    size: 40,
    name: "Alex Johnson",
    initialColor: "auto",
  },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Initials: Story = {};

export const WithImage: Story = {
  args: {
    src: "https://i.pravatar.cc/300?img=5",
    alt: "Avatar image",
  },
};
