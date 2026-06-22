// Import Dependencies
import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import { useState, useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

// Local Imports
import { Department } from "./departmentTypes";
import { createDepartmentColumns } from "./columns";
import { Table, Card, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { useLockScrollbar, useLocalStorage, useDidUpdate } from "@/hooks";
import { fuzzyFilter } from "@/utils/react-table/fuzzyFilter";
import { useSkipper } from "@/utils/react-table/useSkipper";
import { PaginationSection } from "@/components/shared/table/PaginationSection";
import { TableSettings } from "@/components/shared/table/TableSettings";
import { SelectedRowsActions } from "@/components/shared/table/SelectedRowsActions";
import {
  isActionsColumn,
  stickyActions,
} from "@/components/shared/table/stickyActions";
import type { ConfirmMessages } from "@/components/shared/ConfirmModal";

// ----------------------------------------------------------------------

interface DepartmentsDatatableProps {
  departmentsData: Department[];
  lecturersData?: any[];
  toolbar?: ReactNode;
  onEditDepartment?: (department: Department) => void;
  onDeleteDepartment?: (department: Department) => Promise<boolean>;
  onDeleteDepartments?: (departments: Department[]) => Promise<boolean>;
}

export default function DepartmentsDatatable({
  departmentsData,
  lecturersData = [],
  toolbar,
  onEditDepartment,
  onDeleteDepartment,
  onDeleteDepartments,
}: DepartmentsDatatableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const memoizedDepartments = useMemo(
    () => departmentsData || [],
    [departmentsData],
  );

  const [tableSettings, setTableSettings] = useState<TableSettings>({
    enableFullScreen: false,
    enableRowDense: false,
  });

  const [toolbarFilters, setToolbarFilters] = useState<string[] | undefined>([
    "is_active",
  ]);

  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  const [columnVisibility, setColumnVisibility] = useLocalStorage(
    "column-visibility-departments",
    {},
  );

  const [columnPinning, setColumnPinning] = useLocalStorage(
    "column-pinning-departments",
    {},
  );

  const [autoResetPageIndex] = useSkipper();

  const columns = useMemo(() => createDepartmentColumns(t), [t]);

  const bulkDeleteMessages: ConfirmMessages = {
    pending: {
      title: t("departments_page.selected_rows.confirm.title"),
      description: t("departments_page.selected_rows.confirm.message"),
      actionText: t("departments_page.selected_rows.confirm.confirm"),
    },
    success: {
      title: t("departments_page.selected_rows.confirm.success_title"),
      description: "",
      actionText: t("departments_page.selected_rows.confirm.confirm"),
    },
    error: {
      title: t("departments_page.selected_rows.confirm.error_title"),
      description: "",
      actionText: t("departments_page.selected_rows.confirm.confirm"),
    },
    cancelText: t("departments_page.selected_rows.confirm.cancel"),
  };

  const table = useReactTable({
    data: memoizedDepartments,
    columns: columns,
    state: {
      globalFilter,
      sorting,
      columnVisibility,
      columnPinning,
      tableSettings,
      toolbarFilters,
    },
    meta: {
      deleteRow: async (row) =>
        (await onDeleteDepartment?.(row.original)) ?? false,
      deleteRows: (rows) =>
        onDeleteDepartments?.(rows.map((row) => row.original)),
      editRow: (row) => onEditDepartment?.(row.original),
      viewRow: (row) => {
        const idNum = Number(row.original.id);
        if (!Number.isInteger(idNum) || idNum <= 0) return;
        navigate(`/organization/subjects/${idNum}`);
      },
      setTableSettings,
      setToolbarFilters,
      lecturers: lecturersData,
    },
    filterFns: { fuzzy: fuzzyFilter },
    enableSorting: tableSettings.enableSorting,
    enableColumnFilters: tableSettings.enableColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    globalFilterFn: fuzzyFilter,
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    autoResetPageIndex,
  });

  useDidUpdate(() => table.resetRowSelection(), [memoizedDepartments]);
  useLockScrollbar(tableSettings.enableFullScreen);

  return (
    <div className="transition-content w-full pb-5">
      <div
        className={clsx(
          "flex h-full w-full flex-col",
          tableSettings.enableFullScreen &&
            "dark:bg-dark-900 fixed inset-0 z-61 bg-white pt-3",
        )}
      >
        <div
          className={clsx(
            "transition-content flex grow flex-col pt-3",
            tableSettings.enableFullScreen ? "overflow-hidden" : "",
          )}
        >
          <Card
            className={clsx(
              "dark:border-dark-600 dark:bg-dark-800 relative flex grow flex-col rounded-lg border border-gray-200 bg-white shadow-sm",
              tableSettings.enableFullScreen && "overflow-hidden",
            )}
          >
            {toolbar && (
              <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
                {toolbar}
              </div>
            )}
            <div className="table-wrapper min-w-full grow overflow-x-auto overflow-y-visible">
              <Table
                hoverable
                dense={tableSettings.enableRowDense}
                sticky={tableSettings.enableFullScreen}
                className="relative w-full text-left rtl:text-right"
              >
                <THead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <Tr key={headerGroup.id}>
                      {headerGroup.headers
                        .filter(
                          (header) => !header.column.columnDef.isHiddenColumn,
                        )
                        .map((header) => (
                          <Th
                            key={header.id}
                            className={clsx(
                              "text-primary-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-200 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium",
                              header.column.getCanPin() && [
                                header.column.getIsPinned() === "left" &&
                                  "sticky z-2 ltr:left-0 rtl:right-0",
                                header.column.getIsPinned() === "right" &&
                                  "sticky z-2 ltr:right-0 rtl:left-0",
                              ],
                              isActionsColumn(header.column.id) &&
                                stickyActions.head,
                            )}
                          >
                            {header.column.getCanSort() ? (
                              <div
                                className="flex cursor-pointer items-center space-x-3 select-none"
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                <span className="flex-1">
                                  {header.isPlaceholder
                                    ? null
                                    : flexRender(
                                        header.column.columnDef.header,
                                        header.getContext(),
                                      )}
                                </span>
                              </div>
                            ) : header.isPlaceholder ? null : (
                              flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )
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
                        <EmptyState text="Không có dữ liệu để hiển thị" />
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
                          .filter(
                            (cell) => !cell.column.columnDef.isHiddenColumn,
                          )
                          .map((cell) => (
                            <Td
                              key={cell.id}
                              className={clsx(
                                "dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900",
                                cell.column.getCanPin() && [
                                  cell.column.getIsPinned() === "left" &&
                                    "sticky z-2 ltr:left-0 rtl:right-0",
                                  cell.column.getIsPinned() === "right" &&
                                    "sticky z-2 ltr:right-0 rtl:left-0",
                                ],
                                isActionsColumn(cell.column.id) &&
                                  stickyActions.cell,
                              )}
                            >
                              {cell.column.getIsPinned() && (
                                <div
                                  className={clsx(
                                    "dark:border-dark-700 pointer-events-none absolute inset-0 border-gray-200",
                                    cell.column.getIsPinned() === "left"
                                      ? "ltr:border-r rtl:border-l"
                                      : "ltr:border-l rtl:border-r",
                                  )}
                                />
                              )}
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </Td>
                          ))}
                      </Tr>
                    ))
                  )}
                </TBody>
              </Table>
            </div>
            {!!table.getCoreRowModel().rows.length && (
              <div
                className={clsx(
                  "px-4 pb-4 sm:px-5 sm:pt-4",
                  tableSettings.enableFullScreen && "dark:bg-dark-800 bg-gray-50",
                  !(
                    table.getIsSomeRowsSelected() ||
                    table.getIsAllRowsSelected()
                  ) && "pt-4",
                )}
              >
                <PaginationSection table={table} />
              </div>
            )}
          </Card>
        </div>
      </div>

      <SelectedRowsActions
        table={table}
        onDeleteMultiple={(rows) => onDeleteDepartments?.(rows)}
        messages={bulkDeleteMessages}
      />
    </div>
  );
}
