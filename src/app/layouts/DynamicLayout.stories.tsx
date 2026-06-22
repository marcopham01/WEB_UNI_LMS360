import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter } from "react-router";
import { DynamicLayout } from "./DynamicLayout";

const meta = {
  title: "App Layouts/DynamicLayout",
  component: DynamicLayout,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof DynamicLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <MemoryRouter>
      <DynamicLayout />
    </MemoryRouter>
  ),
};
