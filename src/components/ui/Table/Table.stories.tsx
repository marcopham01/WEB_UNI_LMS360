import type { Meta, StoryObj } from "@storybook/react";
import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/Table";

const meta = {
  title: "UI/Table",
  component: Table,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => (
    <Table className="min-w-[480px]">
      <THead>
        <Tr>
          <Th>Name</Th>
          <Th>Age</Th>
          <Th>Role</Th>
        </Tr>
      </THead>
      <TBody>
        <Tr>
          <Td>Alice</Td>
          <Td>28</Td>
          <Td>Engineer</Td>
        </Tr>
        <Tr>
          <Td>Bob</Td>
          <Td>34</Td>
          <Td>Designer</Td>
        </Tr>
      </TBody>
    </Table>
  ),
};
