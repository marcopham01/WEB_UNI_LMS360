import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { Major } from "./majorTypes";
import { createMajorColumns } from "./columns";
import { DataTableView } from "@/components/shared/table/DataTable";
import { useDataTable } from "@/components/shared/table/useDataTable";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

interface MajorsDatatableProps {
  majorsData: Major[];
  toolbar?: ReactNode;
  onEditMajor?: (major: Major) => void;
  onDeleteMajor?: (major: Major) => Promise<boolean>;
  onDeleteMajors?: (majors: Major[]) => Promise<boolean>;
}

export default function MajorsDatatable({
  majorsData,
  toolbar,
  onEditMajor,
  onDeleteMajor,
  onDeleteMajors,
}: MajorsDatatableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const data = useMemo(() => majorsData || [], [majorsData]);
  const columns = useMemo(() => createMajorColumns(t), [t]);

  const bulkDeleteMessages: ConfirmMessages = {
    pending: {
      title: t("majors_page.selected_rows.confirm.title"),
      description: t("majors_page.selected_rows.confirm.message"),
      actionText: t("majors_page.selected_rows.confirm.confirm"),
    },
    success: {
      title: t("majors_page.selected_rows.confirm.success_title"),
      description: "",
      actionText: t("majors_page.selected_rows.confirm.confirm"),
    },
    error: {
      title: t("majors_page.selected_rows.confirm.error_title"),
      description: "",
      actionText: t("majors_page.selected_rows.confirm.confirm"),
    },
    cancelText: t("majors_page.selected_rows.confirm.cancel"),
  };

  const { table } = useDataTable({
    data,
    columns,
    meta: {
      editRow: (row) => onEditMajor?.(row.original),
      viewRow: (row) => {
        const idNum = Number(row.original.id);
        if (!Number.isInteger(idNum) || idNum <= 0) return;
        navigate(`/organization/majors/${idNum}`);
      },
      deleteRow: async (row) => (await onDeleteMajor?.(row.original)) ?? false,
      deleteRows: (rows) => onDeleteMajors?.(rows.map((r) => r.original)),
    },
  });

  return (
    <>
      <DataTableView
        table={table}
        columns={columns}
        toolbar={toolbar}
        onDeleteMultiple={(rows) => onDeleteMajors?.(rows)}
        deleteMessages={bulkDeleteMessages}
        emptyText="Không có dữ liệu để hiển thị"
      />
    </>
  );
}
