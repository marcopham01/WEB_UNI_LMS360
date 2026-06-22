import { useMemo, type ReactNode } from "react";
import { ColumnDef, Row, PaginationState, OnChangeFn } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { NominalClassType } from "../../type";
import { createNominalClassColumns } from "./columns";
import { DataTableView } from "@/components/shared/table/DataTable";
import { useDataTable } from "@/components/shared/table/useDataTable";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

type NominalClassTableProps = {
  data: NominalClassType[];
  toolbar?: ReactNode;
  onViewRow?: (row: Row<NominalClassType>) => void;
  onEditRow?: (row: Row<NominalClassType>) => void;
  onDeleteRow?: (item: NominalClassType) => Promise<boolean>;
  onDeleteRows?: (rows: Row<NominalClassType>[]) => Promise<boolean>;
  loading?: boolean;
  // Server-side pagination
  total?: number;
  pageCount?: number;
  pagination?: PaginationState;
  onPaginationChange?: OnChangeFn<PaginationState>;
};

const NominalClassTable = ({
  data,
  toolbar,
  onViewRow,
  onEditRow,
  onDeleteRow,
  onDeleteRows,
  loading = false,
  total,
  pageCount,
  pagination,
  onPaginationChange,
}: NominalClassTableProps) => {
  const { t } = useTranslation();

  const columns = useMemo<ColumnDef<NominalClassType>[]>(
    () => createNominalClassColumns(t),
    [t],
  );

  const bulkDeleteMessages: ConfirmMessages = {
    pending: {
      title: t("train_ops.nominal_class.selected_rows.confirm.title"),
      description: t("train_ops.nominal_class.selected_rows.confirm.message"),
      actionText: t("train_ops.nominal_class.selected_rows.confirm.confirm"),
    },
    success: {
      title: t("train_ops.nominal_class.selected_rows.confirm.success_title"),
      description: "",
      actionText: t("train_ops.nominal_class.selected_rows.confirm.confirm"),
    },
    error: {
      title: t("train_ops.nominal_class.selected_rows.confirm.error_title"),
      description: "",
      actionText: t("train_ops.nominal_class.selected_rows.confirm.confirm"),
    },
    cancelText: t("train_ops.nominal_class.selected_rows.confirm.cancel"),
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
    ...(pagination && {
      manualPagination: true,
      pageCount,
      rowCount: total,
      pagination,
      onPaginationChange,
    }),
  });

  return (
    <>
      <DataTableView
        table={table}
        columns={columns}
        toolbar={toolbar}
        isLoading={loading}
        onDeleteMultiple={(items) => {
          const rows = table
            .getSelectedRowModel()
            .rows.filter((r) => items.includes(r.original));
          return onDeleteRows?.(rows);
        }}
        deleteMessages={bulkDeleteMessages}
        emptyText={t("common.no_data")}
        manualPagination={!!pagination}
        pageCount={pageCount}
        rowCount={total}
        pagination={pagination}
        onPaginationChange={onPaginationChange}
      />
    </>
  );
};

export default NominalClassTable;
