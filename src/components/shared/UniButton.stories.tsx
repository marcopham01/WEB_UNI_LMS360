import type { Meta, StoryObj } from "@storybook/react";
import { UniButton } from "./UniButton";
import PlusIcon from "@/assets/icons/PlusIcon";
import AddFileIcon from "@/assets/icons/AddFileIcon";
import DownloadIcon from "@/assets/icons/DownloadIcon";
import ExcelIcon from "@/assets/icons/ExcelIcon";
import PdfIcon from "@/assets/icons/PdfIcon";
import DeleteIcon from "@/assets/icons/DeleteIcon";

const meta = {
  title: "Shared/UniButton",
  component: UniButton,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["orange", "purple", "navy", "green", "blue", "red"],
      description: "Variant màu sắc của button",
    },
    children: {
      control: "text",
      description: "Nội dung text hiển thị",
    },
    disabled: {
      control: "boolean",
      description: "Trạng thái disabled",
    },
    className: {
      control: "text",
      description: "CSS class tùy chỉnh",
    },
  },
  args: {
    children: "Button Text",
    variant: "orange",
  },
} satisfies Meta<typeof UniButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// Basic stories cho từng variant
export const Orange: Story = {
  args: {
    variant: "orange",
    children: "Thêm khoa mới",
    icon: <PlusIcon />,
  },
};

export const Purple: Story = {
  args: {
    variant: "purple",
    children: "Thêm mới bằng file",
    icon: <AddFileIcon />,
  },
};

export const Navy: Story = {
  args: {
    variant: "navy",
    children: "Tải xuống file mẫu",
    icon: <DownloadIcon />,
  },
};

export const Green: Story = {
  args: {
    variant: "green",
    children: "Xuất Excel",
    icon: <ExcelIcon />,
  },
};

export const Blue: Story = {
  args: {
    variant: "blue",
    children: "Xuất PDF",
    icon: <PdfIcon />,
  },
};

export const Red: Story = {
  args: {
    variant: "red",
    children: "Xóa",
    icon: <DeleteIcon />,
  },
};

// Các trạng thái khác
export const WithoutIcon: Story = {
  args: {
    variant: "orange",
    children: "Button không có icon",
  },
};

export const Disabled: Story = {
  args: {
    variant: "orange",
    children: "Button disabled",
    icon: <PlusIcon />,
    disabled: true,
  },
};

// Showcase tất cả variants
export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <UniButton variant="orange" icon={<PlusIcon />}>
        Orange
      </UniButton>
      <UniButton variant="purple" icon={<AddFileIcon />}>
        Purple
      </UniButton>
      <UniButton variant="navy" icon={<DownloadIcon />}>
        Navy
      </UniButton>
      <UniButton variant="green" icon={<ExcelIcon />}>
        Green
      </UniButton>
      <UniButton variant="blue" icon={<PdfIcon />}>
        Blue
      </UniButton>
      <UniButton variant="red" icon={<DeleteIcon />}>
        Red
      </UniButton>
    </div>
  ),
  parameters: {
    controls: { disable: true },
  },
};
