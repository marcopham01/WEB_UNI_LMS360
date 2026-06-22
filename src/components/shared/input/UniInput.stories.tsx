import type { Meta, StoryObj } from "@storybook/react";
import { UniInput } from "./UniInput";
import {
  MagnifyingGlassIcon,
  UserIcon,
  EnvelopeIcon,
} from "@heroicons/react/20/solid";

const meta = {
  title: "Shared/UniInput",
  component: UniInput,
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
    type: {
      control: "select",
      options: ["text", "email", "password", "number"],
      description: "Loại input",
    },
    className: {
      control: "text",
      description: "CSS class tùy chỉnh",
    },
  },
  args: {
    placeholder: "Nhập nội dung...",
    type: "text",
  },
} satisfies Meta<typeof UniInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Nhập nội dung...",
  },
};

export const WithSearchIcon: Story = {
  args: {
    placeholder: "Tìm kiếm theo tên khoa",
    prefix: <MagnifyingGlassIcon className="size-4.5" />,
  },
};

export const WithUserIcon: Story = {
  args: {
    placeholder: "Nhập tên người dùng",
    prefix: <UserIcon className="size-4.5" />,
  },
};

export const Email: Story = {
  args: {
    type: "email",
    placeholder: "Nhập email",
    prefix: <EnvelopeIcon className="size-4.5" />,
  },
};

export const Password: Story = {
  args: {
    type: "password",
    placeholder: "Nhập mật khẩu",
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "Input bị disabled",
    disabled: true,
    prefix: <UserIcon className="size-4.5" />,
  },
};

export const WithFixedSize: Story = {
  args: {
    placeholder: "Input với kích thước cố định",
    className: "w-80 h-12",
    prefix: <MagnifyingGlassIcon className="size-4.5" />,
  },
};
