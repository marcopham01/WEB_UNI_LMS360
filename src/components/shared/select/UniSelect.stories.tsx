import type { Meta, StoryObj } from "@storybook/react";
import { UniSelect } from "./UniSelect";

const statusOptions = [
  {
    value: "active",
    label: "Đang hoạt động",
    disabled: false,
  },
  {
    value: "inactive",
    label: "Ngừng hoạt động",
    disabled: false,
  },
  {
    value: "pending",
    label: "Chờ duyệt",
    disabled: false,
  },
  {
    value: "archived",
    label: "Đã lưu trữ",
    disabled: true,
  },
];

const meta = {
  title: "Shared/UniSelect",
  component: UniSelect,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    placeholder: {
      control: "text",
      description: "Placeholder text",
    },
    disabled: {
      control: "boolean",
      description: "Trạng thái disabled",
    },
    className: {
      control: "text",
      description: "CSS class tùy chỉnh",
    },
    options: {
      description: "Danh sách các option",
    },
    onChange: {
      description: "Callback khi thay đổi giá trị",
    },
  },
  args: {
    placeholder: "Chọn trạng thái",
    options: statusOptions,
  },
} satisfies Meta<typeof UniSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Chọn trạng thái",
    options: statusOptions,
  },
};

export const WithDefaultValue: Story = {
  args: {
    placeholder: "Chọn trạng thái",
    options: statusOptions,
    value: "active",
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "Select bị disabled",
    options: statusOptions,
    disabled: true,
  },
};

export const CustomWidth: Story = {
  args: {
    placeholder: "Đang hoạt động",
    options: statusOptions,
    className: "w-64",
  },
};

export const WithCallback: Story = {
  args: {
    placeholder: "Chọn và xem console",
    options: statusOptions,
    onChange: (value) => console.log("Selected:", value),
  },
};
