import type { Meta, StoryObj } from "@storybook/react";
import { PageHeader } from "./PageHeader";
import DepartmentIcon from "@/assets/icons/DepartmentIcon";
import { HomeIcon, UserIcon, CogIcon } from "@heroicons/react/24/outline";

const meta = {
  title: "Shared/PageHeader",
  component: PageHeader,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    title: {
      control: "text",
      description: "Tiêu đề trang",
    },
    subtitle: {
      control: "text",
      description: "Mô tả phụ (optional)",
    },
    className: {
      control: "text",
      description: "CSS class tùy chỉnh",
    },
    iconClassName: {
      control: "text",
      description: "CSS class cho icon",
    },
    titleClassName: {
      control: "text",
      description: "CSS class cho title",
    },
  },
  args: {
    title: "Tiêu đề trang",
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    icon: DepartmentIcon,
    title: "Quản lý khoa",
  },
};

export const WithSubtitle: Story = {
  args: {
    icon: DepartmentIcon,
    title: "Quản lý khoa",
    subtitle: "Quản lý thông tin các khoa trong trường đại học",
  },
};

export const WithHomeIcon: Story = {
  args: {
    icon: HomeIcon,
    title: "Trang chủ",
    subtitle: "Chào mừng bạn đến với hệ thống quản lý",
  },
};

export const WithUserIcon: Story = {
  args: {
    icon: UserIcon,
    title: "Quản lý người dùng",
    subtitle: "Thêm, sửa, xóa thông tin người dùng",
  },
};

export const WithSettingsIcon: Story = {
  args: {
    icon: CogIcon,
    title: "Cài đặt hệ thống",
  },
};
