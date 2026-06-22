import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Lecturer } from "@/apis";
import { createLecturerColumns } from "./columns";
import { DataTable } from "@/components/shared/table/DataTable";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

type ServerPagination = {
  /** 1-based current page. */
  page_id: number;
  per_page: number;
  total: number;
  total_pages?: number;
};

type LecturerTableProps = {
  lecturers: Lecturer[];
  toolbar?: ReactNode;
  onEdit: (lecturer: Lecturer) => void;
  onDelete: (lecturer: Lecturer) => void;
  onDeleteMultiple: (lecturers: Lecturer[]) => void;
  onView: (lecturer: Lecturer) => void;
  onSelectionChange?: (selectedLecturers: Lecturer[]) => void;
  onConfirmDelete: (lecturer: Lecturer) => void;
  isLoading?: boolean;
  /** Server-side pagination metadata; when provided the footer/pager use it. */
  pagination?: ServerPagination;
  /** Called with the new 1-based page when the user changes page. */
  onPageChange?: (page: number) => void;
  /** Called with the new page size when the user changes it. */
  onPageSizeChange?: (perPage: number) => void;
};

const LecturerTable = ({
  lecturers,
  toolbar,
  onEdit,
  onDelete,
  onDeleteMultiple,
  onView,
  onSelectionChange,
  onConfirmDelete,
  isLoading = false,
  pagination,
  onPageChange,
  onPageSizeChange,
}: LecturerTableProps) => {
  const { t } = useTranslation();
  const columns = useMemo(() => createLecturerColumns(t), [t]);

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
      title: t("management_user_page.lecturer.selected_rows.confirm.title"),
      description: t(
        "management_user_page.lecturer.selected_rows.confirm.message",
        { count: lecturers.length },
      ),
      actionText: t(
        "management_user_page.lecturer.selected_rows.confirm.confirm",
      ),
    },
    success: {
      title: t("management_user_page.lecturer.toast.bulk_delete_success"),
      description: "",
      actionText: t(
        "management_user_page.lecturer.selected_rows.confirm.confirm",
      ),
    },
    error: {
      title: t("management_user_page.lecturer.toast.bulk_delete_error"),
      description: "",
      actionText: t(
        "management_user_page.lecturer.selected_rows.confirm.confirm",
      ),
    },
    cancelText: t(
      "management_user_page.lecturer.selected_rows.confirm.cancel",
    ),
  };

  return (
    <DataTable
      data={lecturers}
      columns={columns}
      toolbar={toolbar}
      isLoading={isLoading}
      meta={{
        editRow: (row: any) => onEdit(row.original),
        deleteRow: async (row: any) => {
          await onDelete(row.original);
          return true;
        },
        deleteRows: (rows: any[]) =>
          onDeleteMultiple(rows.map((r) => r.original)),
        viewRow: (row: any) => onView(row.original),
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

export default LecturerTable;
