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
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { ProgramSubject } from "@/apis/modules/program_subjects";
import { createProgramSubjectColumns } from "./columns";
import { Table, Card, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { useLocalStorage, useDidUpdate, useLockScrollbar } from "@/hooks";
import { fuzzyFilter } from "@/utils/react-table/fuzzyFilter";
import { useSkipper } from "@/utils/react-table/useSkipper";
import { PaginationSection } from "@/components/shared/table/PaginationSection";
import {
  isActionsColumn,
  stickyActions,
} from "@/components/shared/table/stickyActions";

interface ProgramSubjectsDatatableProps {
  data: ProgramSubject[];
  onEdit?: (item: ProgramSubject) => void;
  onDelete?: (item: ProgramSubject) => Promise<boolean>;
}

export default function ProgramSubjectsDatatable({
  data,
  onEdit,
  onDelete,
}: ProgramSubjectsDatatableProps) {
  const { t, i18n } = useTranslation();
  const memoData = useMemo(() => data ?? [], [data]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [tableSettings] = useState({ enableFullScreen: false, enableRowDense: false });

  const [columnVisibility, setColumnVisibility] = useLocalStorage(
    "column-visibility-program-subjects",
    {},
  );
  const [columnPinning, setColumnPinning] = useLocalStorage(
    "column-pinning-program-subjects",
    {},
  );

  const [autoResetPageIndex, skipAutoResetPageIndex] = useSkipper();
  const columns = useMemo(() => createProgramSubjectColumns(t), [t, i18n.language]);

  const table = useReactTable({
    data: memoData,
    columns,
    state: { globalFilter, sorting, columnVisibility, columnPinning },
    meta: {
      editRow: (row) => onEdit?.(row.original),
      deleteRow: async (row) => {
        if (!onDelete) return false;
        return (await onDelete(row.original)) ?? false;
      },
    },
    filterFns: { fuzzy: fuzzyFilter },
    globalFilterFn: fuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    autoResetPageIndex,
  });

  useDidUpdate(() => table.resetRowSelection(), [memoData]);
  useLockScrollbar(tableSettings.enableFullScreen);

  return (
    <div className="transition-content w-full pb-5">
      <div className="flex h-full w-full flex-col">
        <div className="transition-content flex grow flex-col pt-3">
          <Card className="dark:border-dark-600 dark:bg-dark-800 relative flex grow flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="table-wrapper min-w-full grow overflow-x-auto overflow-y-visible">
              <Table
                hoverable
                dense={tableSettings.enableRowDense}
                className="relative w-full text-left rtl:text-right"
              >
                <THead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <Tr key={headerGroup.id}>
                      {headerGroup.headers
                        .filter((h) => !h.column.columnDef.isHiddenColumn)
                        .map((header) => (
                          <Th
                            key={header.id}
                            className={clsx(
                              "text-gray-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-300 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium",
                              isActionsColumn(header.column.id) &&
                                stickyActions.head,
                            )}
                          >
                            {header.column.getCanSort() ? (
                              <div
                                className="flex cursor-pointer items-center justify-center space-x-1 select-none"
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                {header.isPlaceholder
                                  ? null
                                  : flexRender(header.column.columnDef.header, header.getContext())}
                              </div>
                            ) : header.isPlaceholder ? null : (
                              flexRender(header.column.columnDef.header, header.getContext())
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
                        <EmptyState text={t("academic_ops.program_subjects.empty", "Chưa có học phần nào trong chương trình")} />
                      </Td>
                    </Tr>
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <Tr
                        key={row.id}
                        className={clsx(
                          "dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50",
                          row.getIsSelected() && "bg-primary-50 border-primary-200 dark:bg-dark-750 dark:border-dark-600",
                        )}
                      >
                        {row
                          .getVisibleCells()
                          .filter((cell) => !cell.column.columnDef.isHiddenColumn)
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
    </div>
  );
}
