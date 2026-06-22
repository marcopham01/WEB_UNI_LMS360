import { useMemo } from "react";
import { ColumnDef, Row } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Student } from "@/apis";
import { createStudentColumns } from "./columns";
import { DataTableView } from "@/components/shared/table/DataTable";
import { useDataTable } from "@/components/shared/table/useDataTable";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

type StudentTableProps = {
  data: Student[];
  onViewRow?: (row: Row<Student>) => void;
  onEditRow?: (row: Row<Student>) => void;
  onDeleteRow?: (item: Student) => Promise<boolean>;
  onDeleteRows?: (rows: Row<Student>[]) => Promise<boolean>;
  loading?: boolean;
};

const StudentTable = ({
  data,
  onViewRow,
  onEditRow,
  onDeleteRow,
  onDeleteRows,
  loading = false,
}: StudentTableProps) => {
  const { t } = useTranslation();

  const columns = useMemo<ColumnDef<Student>[]>(
    () => createStudentColumns(t),
    [t],
  );

  const bulkDeleteMessages: ConfirmMessages = {
    pending: {
      title: "Xác nhận xóa sinh viên",
      description: "Bạn có chắc chắn muốn xóa các sinh viên đã chọn?",
      actionText: "Xóa",
    },
    success: {
      title: "Xóa thành công",
      description: "",
      actionText: "Đóng",
    },
    error: {
      title: "Lỗi khi xóa",
      description: "",
      actionText: "Đóng",
    },
    cancelText: "Hủy",
  };

  const { table } = useDataTable({
    data,
    columns,
    meta: {
      viewRow: onViewRow,
      editRow: onEditRow,
      deleteRow: async (row) => (await onDeleteRow?.(row.original)) ?? false,
      deleteRows: (rows) => onDeleteRows?.(rows),
    },
  });

  return (
    <>
      <DataTableView
        table={table}
        columns={columns}
        isLoading={loading}
        onDeleteMultiple={(items) => {
          const rows = table
            .getSelectedRowModel()
            .rows.filter((r) => items.includes(r.original));
          return onDeleteRows?.(rows);
        }}
        deleteMessages={bulkDeleteMessages}
        emptyText={t("common.no_data")}
      />
    </>
  );
};

export default StudentTable;
