import { useState } from "react";
import { Student } from "@/apis/modules/students";
import { Button } from "@/components/ui";
import {
  EyeIcon,
  PencilIcon,
  TrashIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";

// ================================
// TYPES & INTERFACES
// ================================
interface StudentTableProps {
  students: Student[];
  error?: string | null;
  pagination:
    | {
        current_page: number;
        per_page: number;
        total: number;
        total_pages: number;
      }
    | {
        page_id: number;
        per_page: number;
        total: number;
      };
  onPageChange: (page: number) => void;
  selectedStudents: number[];
  onSelectAll: (checked: boolean) => void;
  onSelectStudent: (studentId: number, checked: boolean) => void;
  showCheckboxes?: boolean;
  showTopPagination?: boolean;
  showBottomPagination?: boolean;
  onView?: (student: Student) => void;
  onEdit?: (student: Student) => void;
  onDelete?: (student: Student) => void;
  onGrantAccount?: (student: Student) => void;
}

// ================================
// COMPONENT
// ================================
export default function StudentTable({
  students,
  error,
  pagination,
  onPageChange,
  selectedStudents,
  onSelectAll,
  onSelectStudent,
  showCheckboxes = true,
  showTopPagination = false,
  showBottomPagination = true,
  onView,
  onEdit,
  onDelete,
  onGrantAccount,
}: StudentTableProps) {
  const [currentPage, setCurrentPage] = useState(
    "current_page" in pagination ? pagination.current_page : pagination.page_id,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    onPageChange(page);
  };

  const renderPagination = () => (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-700">
          Kết quả: {pagination.total}
        </span>
        <span className="text-sm text-gray-700">
          Đã chọn: {selectedStudents.length}
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <Button
          variant="outlined"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          &lt;
        </Button>
        {Array.from(
          {
            length: Math.min(
              5,
              "total_pages" in pagination
                ? pagination.total_pages
                : Math.ceil(pagination.total / pagination.per_page),
            ),
          },
          (_, i) => {
            const page = i + 1;
            return (
              <Button
                key={page}
                variant={currentPage === page ? "filled" : "outlined"}
                size="sm"
                onClick={() => handlePageChange(page)}
                className={currentPage === page ? "bg-red-500 text-white" : ""}
              >
                {page}
              </Button>
            );
          },
        )}
        {("total_pages" in pagination
          ? pagination.total_pages
          : Math.ceil(pagination.total / pagination.per_page)) > 5 && (
          <>
            <span className="text-gray-500">...</span>
            <Button
              variant="outlined"
              size="sm"
              onClick={() =>
                handlePageChange(
                  "total_pages" in pagination
                    ? pagination.total_pages
                    : Math.ceil(pagination.total / pagination.per_page),
                )
              }
            >
              {"total_pages" in pagination
                ? pagination.total_pages
                : Math.ceil(pagination.total / pagination.per_page)}
            </Button>
          </>
        )}
        <Button
          variant="outlined"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={
            currentPage >=
            ("total_pages" in pagination
              ? pagination.total_pages
              : Math.ceil(pagination.total / pagination.per_page))
          }
        >
          &gt;
        </Button>
        <select
          className="rounded border border-gray-300 px-2 py-1 text-sm"
          value={pagination.per_page}
          onChange={(e) => {
            // Handle per page change if needed
          }}
        >
          <option value={10}>10/trang</option>
          <option value={20}>20/trang</option>
          <option value={50}>50/trang</option>
        </select>
      </div>
    </div>
  );

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      studying: { label: "Đang học", className: "bg-green-100 text-green-800" },
      graduated: {
        label: "Đã tốt nghiệp",
        className: "bg-blue-100 text-blue-800",
      },
      suspended: {
        label: "Tạm nghỉ",
        className: "bg-yellow-100 text-yellow-800",
      },
      dropped_out: { label: "Thôi học", className: "bg-red-100 text-red-800" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || {
      label: status,
      className: "bg-gray-100 text-gray-800",
    };

    return (
      <span
        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${config.className}`}
      >
        {config.label}
      </span>
    );
  };

  const getAccountStatusBadge = (student: Student) => {
    // This would need to be determined based on actual account status
    // For now, we'll simulate it
    const hasAccount = Math.random() > 0.3; // 70% chance of having account

    if (hasAccount) {
      return (
        <span className="inline-flex rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
          Đã cấp tài khoản
        </span>
      );
    } else {
      return (
        <div className="flex items-center space-x-2">
          <span className="inline-flex rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
            Chưa cấp tài khoản!
          </span>
          <Button
            size="sm"
            className="bg-red-500 text-white hover:bg-red-600"
            onClick={() => onGrantAccount?.(student)}
          >
            Cấp tài khoản ngay
          </Button>
        </div>
      );
    }
  };

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Pagination */}
      {showTopPagination && renderPagination()}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {showCheckboxes && (
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300"
                    checked={
                      selectedStudents.length === students.length &&
                      students.length > 0
                    }
                    onChange={(e) => onSelectAll(e.target.checked)}
                  />
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                STT
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Họ và tên
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Cấp tài khoản
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Ngày sinh
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Giới tính
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                CCCD
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Số điện thoại
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Mã sinh viên
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Mã định danh BGD&ĐT
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Lớp danh nghĩa
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Trạng thái
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {students.map((student, index) => (
              <tr key={student.id} className="hover:bg-gray-50">
                {showCheckboxes && (
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300"
                      checked={selectedStudents.includes(student.id)}
                      onChange={(e) =>
                        onSelectStudent(student.id, e.target.checked)
                      }
                    />
                  </td>
                )}
                <td className="px-6 py-4 text-sm text-gray-900">
                  {(currentPage - 1) * pagination.per_page + index + 1}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {student.fullname}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {getAccountStatusBadge(student)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.date_of_birth
                    ? new Date(student.date_of_birth).toLocaleDateString(
                        "vi-VN",
                      )
                    : "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.gender === "male"
                    ? "Nam"
                    : student.gender === "female"
                      ? "Nữ"
                      : "Khác"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.identity_card || "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.phone || "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.email || "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.code}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.ministry_id || "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {student.nominal_class_name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {getStatusBadge(student.status)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div className="flex space-x-2">
                    {onView && (
                      <Button
                        size="sm"
                        variant="outlined"
                        onClick={() => onView(student)}
                        className="p-1"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </Button>
                    )}
                    {onEdit && (
                      <Button
                        size="sm"
                        variant="outlined"
                        onClick={() => onEdit(student)}
                        className="p-1"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        size="sm"
                        variant="outlined"
                        onClick={() => onDelete(student)}
                        className="p-1 text-red-600 hover:bg-red-50"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Pagination */}
      {showBottomPagination && renderPagination()}
    </div>
  );
}
