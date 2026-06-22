import { type Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import {
  Pagination,
  PaginationItems,
  PaginationNext,
  PaginationPrevious,
  Select,
} from "@/components/ui";
import { useBreakpointsContext } from "@/app/contexts/breakpoint/context";

export function PaginationSection({
  table,
  manualPagination = false,
}: {
  table: Table<any>;
  manualPagination?: boolean;
}) {
  const { t } = useTranslation();
  const paginationState = table.getState().pagination;
  const { isXl, is2xl } = useBreakpointsContext();

  // With manual (server-side) pagination the table only holds the current
  // page's rows, so the grand total comes from `getRowCount()` (rowCount prop)
  // and the visible count is the number of rows currently rendered.
  const totalRecords = manualPagination
    ? table.getRowCount()
    : table.getCoreRowModel().rows.length;
  const visibleCount = table.getRowModel().rows.length;
  const showingEnd =
    paginationState.pageIndex * paginationState.pageSize + visibleCount;

  return (
    <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
      <div className="text-xs-plus flex items-center space-x-2">
        <span>{t("pagination.records")}</span>
        <Select
          data={[10, 20, 30, 40, 50, 100]}
          value={paginationState.pageSize}
          onChange={(e) => {
            table.setPageSize(Number(e.target.value));
          }}
          classNames={{
            root: "w-fit",
            select: "h-7 rounded-full py-1 text-xs ltr:pr-7! rtl:pl-7!",
          }}
        />
        <span>{t("pagination.per_page")}</span>
      </div>
      <div>
        <Pagination
          total={table.getPageCount()}
          value={paginationState.pageIndex + 1}
          onChange={(page) => table.setPageIndex(page - 1)}
          siblings={isXl ? 2 : is2xl ? 3 : 1}
          boundaries={isXl ? 2 : 1}
        >
          <PaginationPrevious />
          <PaginationItems />
          <PaginationNext />
        </Pagination>
      </div>
      <div className="text-xs-plus truncate">
        {t("pagination.showing_records", {
          start:
            totalRecords === 0
              ? 0
              : paginationState.pageIndex * paginationState.pageSize + 1,
          end: showingEnd,
          total: totalRecords,
        })}
      </div>
    </div>
  );
}
