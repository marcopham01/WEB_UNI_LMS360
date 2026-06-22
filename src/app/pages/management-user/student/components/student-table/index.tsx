import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Student } from "@/apis";
import { createStudentColumns } from "./columns";
import { DataTable } from "@/components/shared/table/DataTable";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

type ServerPagination = {
  /** 1-based current page. */
  page_id: number;
  per_page: number;
  total: number;
  total_pages?: number;
};

type StudentTableProps = {
  students: Student[];
  toolbar?: ReactNode;
  onEdit: (student: Student) => void;
  onView: (student: Student) => void;
  onSelectionChange?: (selectedStudents: Student[]) => void;
  onConfirmDelete: (student: Student) => void;
  onDelete?: (student: Student) => Promise<void> | void;
  onDeleteMultiple?: (students: Student[]) => void;
  isLoading?: boolean;
  /** Server-side pagination metadata; when provided the footer/pager use it. */
  pagination?: ServerPagination;
  /** Called with the new 1-based page when the user changes page. */
  onPageChange?: (page: number) => void;
  /** Called with the new page size when the user changes it. */
  onPageSizeChange?: (perPage: number) => void;
};

const StudentTable = ({
  students,
  toolbar,
  onEdit,
  onView,
  onSelectionChange,
  onConfirmDelete,
  onDelete,
  onDeleteMultiple,
  isLoading = false,
  pagination,
  onPageChange,
  onPageSizeChange,
}: StudentTableProps) => {
  const { t } = useTranslation();
  const columns = useMemo(() => createStudentColumns(t), [t]);

  const manualPagination = !!pagination;
  const perPage = pagination?.per_page ?? 10;
  const total = pagination?.total ?? 0;
  const pageCount =
    pagination?.total_pages ??
    (perPage > 0 ? Math.ceil(total / perPage) : 0);
  const paginationState = {
    pageIndex: pagination ? Math.max(0, pagination.page_id - 1) : 0,
    pageSize: perPage,
  };

  const handlePaginationChange = (updater: any) => {
    if (!pagination) return;
    const next =
      typeof updater === "function" ? updater(paginationState) : updater;
    if (next.pageSize !== paginationState.pageSize) {
      onPageSizeChange?.(next.pageSize);
    }
    if (next.pageIndex !== paginationState.pageIndex) {
      onPageChange?.(next.pageIndex + 1);
    }
  };

  const deleteMessages: ConfirmMessages = {
    pending: {
      title: t("management_user_page.student.selected_rows.confirm.title"),
      description: t(
        "management_user_page.student.selected_rows.confirm.message",
        { count: students.length },
      ),
      actionText: t(
        "management_user_page.student.selected_rows.confirm.confirm",
      ),
    },
    success: {
      title: t("management_user_page.student.toast.bulk_delete_success"),
      description: "",
      actionText: t(
        "management_user_page.student.selected_rows.confirm.confirm",
      ),
    },
    error: {
      title: t("management_user_page.student.toast.bulk_delete_error"),
      description: "",
      actionText: t(
        "management_user_page.student.selected_rows.confirm.confirm",
      ),
    },
    cancelText: t("management_user_page.student.selected_rows.confirm.cancel"),
  };

  return (
    <DataTable
      data={students}
      columns={columns}
      toolbar={toolbar}
      isLoading={isLoading}
      meta={{
        editRow: (row: any) => onEdit(row.original),
        viewRow: (row: any) => onView(row.original),
        deleteRow: async (row: any) => {
          if (onDelete) {
            await onDelete(row.original);
            return true;
          }
          onConfirmDelete(row.original);
          return false;
        },
        deleteRows: (rows: any[]) =>
          onDeleteMultiple?.(rows.map((r) => r.original)),
      }}
      onSelectionChange={onSelectionChange}
      onDeleteMultiple={onDeleteMultiple}
      deleteMessages={deleteMessages}
      emptyText={t("programs_page.empty.no_data")}
      manualPagination={manualPagination}
      pageCount={pageCount}
      rowCount={total}
      pagination={paginationState}
      onPaginationChange={handlePaginationChange}
    />
  );
};

export default StudentTable;
