import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter, Routes, Route } from "react-router";
import Sideblock from "./index";

const meta = {
  title: "App Layouts/Sideblock",
  component: Sideblock,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Sideblock>;

export default meta;
type Story = StoryObj<typeof meta>;

function DemoPage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Sideblock Layout Preview</h1>
      <p className="mt-2 text-gray-500">This is a demo content area.</p>
    </div>
  );
}

export const Default: Story = {
  render: () => (
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route element={<Sideblock />}>
          <Route index element={<DemoPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  ),
};
