import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter, Routes, Route } from "react-router";
import { AppLayout } from "./AppLayout";

const meta = {
  title: "App Layouts/AppLayout",
  component: AppLayout,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AppLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

function DemoPage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">AppLayout Preview</h1>
      <p className="mt-2 text-gray-500">This renders the outlet content.</p>
    </div>
  );
}

export const Default: Story = {
  render: () => (
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DemoPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  ),
};
