import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import { useState, useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { AcademicYear } from "@/apis/modules/academic_years";
import { createAcademicYearColumns } from "./columns";
import { Table, Card, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { useLocalStorage } from "@/hooks";
import { fuzzyFilter } from "@/utils/react-table/fuzzyFilter";
import { useSkipper } from "@/utils/react-table/useSkipper";
import { PaginationSection } from "@/components/shared/table/PaginationSection";
import { SelectedRowsActions } from "@/components/shared/table/SelectedRowsActions";
import {
  isActionsColumn,
  stickyActions,
} from "@/components/shared/table/stickyActions";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

interface Props {
  data: AcademicYear[];
  toolbar?: ReactNode;
  onEdit: (item: AcademicYear) => void;
  onDelete: (item: AcademicYear) => Promise<boolean>;
  onDeleteMultiple: (items: AcademicYear[]) => Promise<boolean>;
}

export default function AcademicYearsDatatable({
  data,
  toolbar,
  onEdit,
  onDelete,
  onDeleteMultiple,
}: Props) {
  const { t, i18n } = useTranslation();
  const memoData = useMemo(() => data || [], [data]);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnVisibility, setColumnVisibility] = useLocalStorage(
    "col-vis-academic-years",
    {},
  );
  const [columnPinning, setColumnPinning] = useLocalStorage(
    "col-pin-academic-years",
    {},
  );
  const [autoResetPageIndex, skipAutoResetPageIndex] = useSkipper();
  void skipAutoResetPageIndex;

  const columns = useMemo(
    () => createAcademicYearColumns(t),
    [t, i18n.language],
  );

  const bulkMessages: ConfirmMessages = {
    pending: {
      title: t("academic_ops.academic_years.bulk_delete.title", "Xóa các niên khóa đã chọn"),
      description: t("academic_ops.academic_years.bulk_delete.description", "Bạn có chắc muốn xóa các niên khóa đã chọn?"),
      actionText: t("academic_ops.common.confirm", "Xác nhận"),
    },
    success: {
      title: t("academic_ops.common.delete_success", "Xóa thành công"),
      description: "",
      actionText: t("academic_ops.common.close", "Đóng"),
    },
    error: {
      title: t("academic_ops.common.delete_error", "Xóa thất bại"),
      description: "",
      actionText: t("academic_ops.common.close", "Đóng"),
    },
    cancelText: t("academic_ops.common.cancel", "Hủy"),
  };

  const table = useReactTable({
    data: memoData,
    columns,
    state: { globalFilter, sorting, columnVisibility, columnPinning },
    meta: {
      deleteRow: (row) => onDelete(row.original),
      deleteRows: (rows) => onDeleteMultiple(rows.map((r) => r.original)),
      editRow: (row) => onEdit(row.original),
    },
    filterFns: { fuzzy: fuzzyFilter },
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: fuzzyFilter,
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    autoResetPageIndex,
  });

  return (
    <div className="transition-content w-full pb-5">
      <div className="flex h-full w-full flex-col">
        <div className="transition-content flex grow flex-col pt-3">
          <Card className="dark:border-dark-600 dark:bg-dark-800 relative flex grow flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
            {toolbar && (
              <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
                {toolbar}
              </div>
            )}
            <div className="table-wrapper min-w-full grow overflow-x-auto overflow-y-visible">
              <Table
                hoverable
                className="relative w-full text-left rtl:text-right"
              >
                <THead>
                  {table.getHeaderGroups().map((hg) => (
                    <Tr key={hg.id}>
                      {hg.headers
                        .filter((h) => !h.column.columnDef.isHiddenColumn)
                        .map((h) => (
                          <Th
                            key={h.id}
                            className={clsx(
                              "text-gray-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium",
                              isActionsColumn(h.column.id) && stickyActions.head,
                            )}
                          >
                            {h.column.getCanSort() ? (
                              <div
                                className="flex cursor-pointer items-center space-x-3 select-none"
                                onClick={h.column.getToggleSortingHandler()}
                              >
                                <span className="flex-1">
                                  {h.isPlaceholder
                                    ? null
                                    : flexRender(h.column.columnDef.header, h.getContext())}
                                </span>
                              </div>
                            ) : h.isPlaceholder ? null : (
                              flexRender(h.column.columnDef.header, h.getContext())
                            )}
                          </Th>
                        ))}
                    </Tr>
                  ))}
                </THead>
                <TBody>
                  {table.getRowModel().rows.length === 0 ? (
                    <Tr>
                      <Td
                        colSpan={columns.length}
                        className="dark:text-dark-300 px-4 py-12 text-center text-sm text-gray-500"
                      >
                        <EmptyState text={t("academic_ops.common.no_data", "Không có dữ liệu để hiển thị")} />
                      </Td>
                    </Tr>
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <Tr
                        key={row.id}
                        className={clsx(
                          "dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50",
                          row.getIsSelected() &&
                            "bg-primary-50 border-primary-200 dark:bg-dark-750 dark:border-dark-600",
                        )}
                      >
                        {row
                          .getVisibleCells()
                          .filter((c) => !c.column.columnDef.isHiddenColumn)
                          .map((cell) => (
                            <Td
                              key={cell.id}
                              className={clsx(
                                "dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900",
                                isActionsColumn(cell.column.id) &&
                                  stickyActions.cell,
                              )}
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </Td>
                          ))}
                      </Tr>
                    ))
                  )}
                </TBody>
              </Table>
            </div>
            {!!table.getCoreRowModel().rows.length && (
              <div className="px-4 pb-4 pt-4 sm:px-5">
                <PaginationSection table={table} />
              </div>
            )}
          </Card>
        </div>
      </div>
      <SelectedRowsActions
        table={table}
        onDeleteMultiple={(rows) => onDeleteMultiple(rows)}
        messages={bulkMessages}
      />
    </div>
  );
}
