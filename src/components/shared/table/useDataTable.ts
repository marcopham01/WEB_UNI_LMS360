import { useEffect, useState } from "react";
import {
  ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  OnChangeFn,
  PaginationState,
  RowSelectionState,
  SortingState,
  TableMeta,
  useReactTable,
} from "@tanstack/react-table";

type UseDataTableOptions<T> = {
  data: T[];
  columns: ColumnDef<T>[];
  meta?: TableMeta<T>;
  onSelectionChange?: (selectedRows: T[]) => void;
  /** Enable server-driven (manual) pagination. */
  manualPagination?: boolean;
  /** Total number of pages from the server (used when manualPagination). */
  pageCount?: number;
  /** Total number of records from the server (used when manualPagination). */
  rowCount?: number;
  /** Controlled pagination state (used when manualPagination). */
  pagination?: PaginationState;
  /** Pagination change handler (used when manualPagination). */
  onPaginationChange?: OnChangeFn<PaginationState>;
};

/**
 * Hook dùng chung cho các bảng — bao gồm sorting, row selection và cấu hình useReactTable cơ bản.
 */
export function useDataTable<T>({
  data,
  columns,
  meta,
  onSelectionChange,
  manualPagination = false,
  pageCount,
  rowCount,
  pagination,
  onPaginationChange,
}: UseDataTableOptions<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // When pagination is driven by the server, skip the client-side
    // pagination row model so all returned rows are shown for the page.
    ...(manualPagination
      ? {}
      : { getPaginationRowModel: getPaginationRowModel() }),
    onSortingChange: setSorting,
    enableRowSelection: true,
    state: {
      sorting,
      rowSelection,
      ...(manualPagination && pagination ? { pagination } : {}),
    },
    onRowSelectionChange: setRowSelection,
    ...(manualPagination
      ? {
          manualPagination: true,
          pageCount,
          rowCount,
          onPaginationChange,
        }
      : {}),
    meta,
  });

  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(
        table.getSelectedRowModel().rows.map((r) => r.original),
      );
    }
  }, [rowSelection, onSelectionChange, table]);

  return { table, sorting, rowSelection };
}
