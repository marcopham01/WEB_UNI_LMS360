import type { Meta, StoryObj } from "@storybook/react";
import { CheckIcon } from "@heroicons/react/24/outline";
import {
  UniTable,
  UniTableHeader,
  UniTableBody,
  UniTableRow,
  UniTableHeaderCell,
  UniTableCell,
} from "./UniTable";

const meta = {
  title: "Shared/UniTable",
  component: UniTable,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: "Custom table component với styling theo design system.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof UniTable>;

export default meta;
type Story = StoryObj<typeof meta>;

// Sample data
const sampleData = [
  {
    id: 1,
    code: "CNTT",
    name: "Khoa Công nghệ thông tin",
    status: "active",
    dean: "Nguyễn Văn A",
    departments: 5,
    subjects: 12,
    lecturers: 50,
    students: 300,
    note: "---",
    createdDate: "01/01/2001",
    updatedDate: "01/01/2001",
    createdBy: "Nguyễn Văn A",
  },
  {
    id: 2,
    code: "DTVT",
    name: "Khoa Điện tử viễn thông",
    status: "active",
    dean: "Nguyễn Văn B",
    departments: 4,
    subjects: 11,
    lecturers: 50,
    students: 110,
    note: "---",
    createdDate: "01/01/2001",
    updatedDate: "01/01/2001",
    createdBy: "Nguyễn Văn A",
  },
  {
    id: 3,
    code: "DDT",
    name: "Khoa Điện - Điện tử",
    status: "active",
    dean: "Nguyễn Văn C",
    departments: 6,
    subjects: 10,
    lecturers: 50,
    students: 130,
    note: "---",
    createdDate: "01/01/2001",
    updatedDate: "01/01/2001",
    createdBy: "Nguyễn Văn A",
  },
];

export const Default: Story = {
  args: {
    children: <></>,
  },
  render: () => (
    <UniTable>
      <UniTableHeader>
        <UniTableRow>
          <UniTableHeaderCell>
            <input type="checkbox" className="rounded border-gray-300" />
          </UniTableHeaderCell>
          <UniTableHeaderCell>STT</UniTableHeaderCell>
          <UniTableHeaderCell>Mã khoa</UniTableHeaderCell>
          <UniTableHeaderCell>Tên khoa</UniTableHeaderCell>
          <UniTableHeaderCell>Trạng thái</UniTableHeaderCell>
          <UniTableHeaderCell>Trưởng khoa</UniTableHeaderCell>
          <UniTableHeaderCell>Số ngành</UniTableHeaderCell>
          <UniTableHeaderCell>Số bộ môn</UniTableHeaderCell>
          <UniTableHeaderCell>Số giảng viên</UniTableHeaderCell>
          <UniTableHeaderCell>Số sinh viên</UniTableHeaderCell>
          <UniTableHeaderCell>Ghi chú</UniTableHeaderCell>
          <UniTableHeaderCell>Ngày tạo</UniTableHeaderCell>
          <UniTableHeaderCell>Ngày cập nhật</UniTableHeaderCell>
          <UniTableHeaderCell>Người tạo</UniTableHeaderCell>
          <UniTableHeaderCell>Chi tiết</UniTableHeaderCell>
          <UniTableHeaderCell>Chỉnh sửa</UniTableHeaderCell>
          <UniTableHeaderCell>Xóa</UniTableHeaderCell>
        </UniTableRow>
      </UniTableHeader>
      <UniTableBody>
        {sampleData.map((item, index) => (
          <UniTableRow key={item.id} selected={item.id === 1 || item.id === 2}>
            <UniTableCell>
              <input
                type="checkbox"
                className="rounded border-gray-300"
                checked={item.id === 1 || item.id === 2}
                readOnly
              />
            </UniTableCell>
            <UniTableCell className="font-medium">{index + 1}</UniTableCell>
            <UniTableCell className="font-medium text-blue-600">
              {item.code}
            </UniTableCell>
            <UniTableCell className="font-medium">{item.name}</UniTableCell>
            <UniTableCell>
              <span className="inline-flex items-center space-x-2">
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                <span className="text-green-600">Hoạt động</span>
              </span>
            </UniTableCell>
            <UniTableCell>{item.dean}</UniTableCell>
            <UniTableCell>{item.departments}</UniTableCell>
            <UniTableCell>{item.subjects}</UniTableCell>
            <UniTableCell>{item.lecturers}</UniTableCell>
            <UniTableCell>{item.students}</UniTableCell>
            <UniTableCell className="text-gray-500">{item.note}</UniTableCell>
            <UniTableCell className="text-gray-500">
              {item.createdDate}
            </UniTableCell>
            <UniTableCell className="text-gray-500">
              {item.updatedDate}
            </UniTableCell>
            <UniTableCell>{item.createdBy}</UniTableCell>
            <UniTableCell>
              <button className="text-blue-600 hover:text-blue-900">Xem</button>
            </UniTableCell>
            <UniTableCell>
              <button className="text-green-600 hover:text-green-900">
                <CheckIcon className="h-4 w-4" />
              </button>
            </UniTableCell>
            <UniTableCell>
              <button className="text-red-600 hover:text-red-900">Xóa</button>
            </UniTableCell>
          </UniTableRow>
        ))}
      </UniTableBody>
    </UniTable>
  ),
};

export const WithSorting: Story = {
  args: {
    children: <></>,
  },
  render: () => (
    <UniTable>
      <UniTableHeader>
        <UniTableRow>
          <UniTableHeaderCell
            sortable
            onSort={() => console.log("Sort by STT")}
          >
            STT ↕
          </UniTableHeaderCell>
          <UniTableHeaderCell
            sortable
            onSort={() => console.log("Sort by Code")}
          >
            Mã khoa ↕
          </UniTableHeaderCell>
          <UniTableHeaderCell
            sortable
            onSort={() => console.log("Sort by Name")}
          >
            Tên khoa ↕
          </UniTableHeaderCell>
          <UniTableHeaderCell>Trạng thái</UniTableHeaderCell>
          <UniTableHeaderCell>Thao tác</UniTableHeaderCell>
        </UniTableRow>
      </UniTableHeader>
      <UniTableBody>
        {sampleData.map((item, index) => (
          <UniTableRow key={item.id}>
            <UniTableCell className="font-medium">{index + 1}</UniTableCell>
            <UniTableCell className="font-medium text-blue-600">
              {item.code}
            </UniTableCell>
            <UniTableCell className="font-medium">{item.name}</UniTableCell>
            <UniTableCell>
              <span className="inline-flex items-center space-x-2">
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                <span className="text-green-600">Hoạt động</span>
              </span>
            </UniTableCell>
            <UniTableCell>
              <div className="flex items-center gap-2">
                <button className="text-blue-600 hover:text-blue-900">
                  Xem
                </button>
                <button className="text-green-600 hover:text-green-900">
                  Sửa
                </button>
                <button className="text-red-600 hover:text-red-900">Xóa</button>
              </div>
            </UniTableCell>
          </UniTableRow>
        ))}
      </UniTableBody>
    </UniTable>
  ),
};

export const Empty: Story = {
  args: {
    children: <></>,
  },
  render: () => (
    <UniTable>
      <UniTableHeader>
        <UniTableRow>
          <UniTableHeaderCell>STT</UniTableHeaderCell>
          <UniTableHeaderCell>Mã khoa</UniTableHeaderCell>
          <UniTableHeaderCell>Tên khoa</UniTableHeaderCell>
          <UniTableHeaderCell>Trạng thái</UniTableHeaderCell>
          <UniTableHeaderCell>Thao tác</UniTableHeaderCell>
        </UniTableRow>
      </UniTableHeader>
      <UniTableBody>
        <UniTableRow>
          <UniTableCell colSpan={5} className="py-8 text-center text-gray-500">
            Không có dữ liệu
          </UniTableCell>
        </UniTableRow>
      </UniTableBody>
    </UniTable>
  ),
};
