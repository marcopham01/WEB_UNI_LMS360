import type { Meta, StoryObj } from "@storybook/react";
import {
  Pagination,
  PaginationItems,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/Pagination";

const meta = {
  title: "UI/Pagination",
  component: Pagination,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    // children is required by the component type but provided via render below
  } as any,
  render: () => (
    <Pagination total={10} defaultValue={3}>
      <PaginationPrevious />
      <PaginationItems />
      <PaginationNext />
    </Pagination>
  ),
};
