import {
  flexRender,
  TableMeta,
  ColumnDef,
  Table,
  OnChangeFn,
  PaginationState,
} from "@tanstack/react-table";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { Card, Table as UITable, THead, Tr, Th, TBody, Td } from "@/components/ui";
import { PaginationSection } from "./PaginationSection";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { TableWithSkeleton } from "./TableWithSkeleton";
import { SelectedRowsActions } from "./SelectedRowsActions";
import { ConfirmMessages } from "@/components/shared/ConfirmModal";
import { useDataTable } from "./useDataTable";
import { isActionsColumn, stickyActions } from "./stickyActions";

// ----------------------------------------------------------------------

type DataTableProps<T> = {
  /** Array of data records to display */
  data: T[];
  /** TanStack column definitions */
  columns: ColumnDef<T>[];
  /** Header bar rendered inside the card, above the table (title + actions). */
  toolbar?: ReactNode;
  /** Show skeleton loading state */
  isLoading?: boolean;
  /** Message when table is empty */
  emptyText?: string;
  /** Table meta passed to cell renderers */
  meta?: TableMeta<T>;
  /** Called when row selection changes */
  onSelectionChange?: (selectedRows: T[]) => void;
  /** Bulk delete handler — renders SelectedRowsActions when provided */
  onDeleteMultiple?: (rows: T[]) => void;
  /** Custom messages for the bulk-delete ConfirmModal */
  deleteMessages?: ConfirmMessages;
  className?: string;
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
 * Generic table component — renders Card + Table + Pagination + optional bulk-delete bar.
 * Supply `onDeleteMultiple` to enable the sticky row-selection action bar.
 */
export function DataTable<T>({
  data,
  columns,
  toolbar,
  isLoading = false,
  emptyText,
  meta,
  onSelectionChange,
  onDeleteMultiple,
  deleteMessages,
  className,
  manualPagination = false,
  pageCount,
  rowCount,
  pagination,
  onPaginationChange,
}: DataTableProps<T>) {
  const { t } = useTranslation();
  const { table } = useDataTable({
    data,
    columns,
    meta,
    onSelectionChange,
    manualPagination,
    pageCount,
    rowCount,
    pagination,
    onPaginationChange,
  });

  return (
    <>
      <Card
        className={clsx(
          "dark:border-dark-600 dark:bg-dark-800 relative flex grow flex-col rounded-lg border border-gray-200 bg-white shadow-sm",
          className,
        )}
      >
        {toolbar && (
          <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
            {toolbar}
          </div>
        )}
        <TableWithSkeleton
          isLoading={isLoading}
          columns={columns.length}
          showSelection
          showActions
        >
          <div className="table-wrapper min-w-full grow overflow-x-auto overflow-y-visible">
            <UITable
              hoverable
              className="relative w-full text-left rtl:text-right"
            >
              <THead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <Tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <Th
                        key={header.id}
                        className={clsx(
                          "text-primary-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-200 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium",
                          isActionsColumn(header.column.id) &&
                            stickyActions.head,
                        )}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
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
                      <EmptyState
                        text={emptyText ?? t("common.table.empty")}
                      />
                    </Td>
                  </Tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <Tr
                      key={row.id}
                      className="dark:border-dark-700 border-b border-gray-100 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <Td
                          key={cell.id}
                          className={clsx(
                            "dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900",
                            isActionsColumn(cell.column.id) &&
                              stickyActions.cell,
                          )}
                        >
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
            </UITable>
          </div>
        </TableWithSkeleton>

        {!!table.getCoreRowModel().rows.length && (
          <div className="px-4 pb-4 sm:px-5 sm:pt-4">
            <PaginationSection
              table={table}
              manualPagination={manualPagination}
            />
          </div>
        )}
      </Card>

      {onDeleteMultiple && (
        <SelectedRowsActions
          table={table}
          onDeleteMultiple={onDeleteMultiple}
          messages={deleteMessages}
        />
      )}
    </>
  );
}

// ----------------------------------------------------------------------

/**
 * Variant that accepts a pre-configured table instance.
 * Use this when you need to configure useReactTable yourself (e.g. column visibility, pinning, fuzzy filter).
 */
type DataTableViewProps<T> = {
  table: Table<T>;
  columns: ColumnDef<T>[];
  toolbar?: ReactNode;
  isLoading?: boolean;
  emptyText?: string;
  onDeleteMultiple?: (rows: T[]) => void;
  deleteMessages?: ConfirmMessages;
  className?: string;
};

export function DataTableView<T>({
  table,
  columns,
  toolbar,
  isLoading = false,
  emptyText,
  onDeleteMultiple,
  deleteMessages,
  className,
}: DataTableViewProps<T>) {
  const { t } = useTranslation();

  return (
    <>
      <Card
        className={clsx(
          "dark:border-dark-600 dark:bg-dark-800 relative flex grow flex-col rounded-lg border border-gray-200 bg-white shadow-sm",
          className,
        )}
      >
        {toolbar && (
          <div className="dark:border-dark-600 flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5">
            {toolbar}
          </div>
        )}
        <TableWithSkeleton
          isLoading={isLoading}
          columns={columns.length}
          showSelection
          showActions
        >
          <div className="table-wrapper min-w-full grow overflow-x-auto overflow-y-visible">
            <UITable
              hoverable
              className="relative w-full text-left rtl:text-right"
            >
              <THead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <Tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <Th
                        key={header.id}
                        className={clsx(
                          "text-primary-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-200 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium",
                          isActionsColumn(header.column.id) &&
                            stickyActions.head,
                        )}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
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
                      <EmptyState
                        text={emptyText ?? t("common.table.empty")}
                      />
                    </Td>
                  </Tr>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <Tr
                      key={row.id}
                      className="dark:border-dark-700 border-b border-gray-100 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <Td
                          key={cell.id}
                          className={clsx(
                            "dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900",
                            isActionsColumn(cell.column.id) &&
                              stickyActions.cell,
                          )}
                        >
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
            </UITable>
          </div>
        </TableWithSkeleton>

        {!!table.getCoreRowModel().rows.length && (
          <div className="px-4 pb-4 sm:px-5 sm:pt-4">
            <PaginationSection table={table} />
          </div>
        )}
      </Card>

      {onDeleteMultiple && (
        <SelectedRowsActions
          table={table}
          onDeleteMultiple={onDeleteMultiple}
          messages={deleteMessages}
        />
      )}
    </>
  );
}
