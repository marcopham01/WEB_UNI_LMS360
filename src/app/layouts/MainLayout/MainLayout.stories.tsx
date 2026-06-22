import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter, Routes, Route } from "react-router";
import MainLayout from "./index";

const meta = {
  title: "App Layouts/MainLayout",
  component: MainLayout,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof MainLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

function DemoPage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Main Layout Preview</h1>
      <p className="mt-2 text-gray-500">This is a demo content area.</p>
    </div>
  );
}

export const Default: Story = {
  render: () => (
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<DemoPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  ),
};
