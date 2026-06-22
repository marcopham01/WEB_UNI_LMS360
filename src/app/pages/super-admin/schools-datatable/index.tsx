// Import Dependencies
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
import { useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

// Local Imports
import { createSchoolColumns } from "./columns";
import { School } from "@/apis/modules/schools";
import { Table, Card, THead, TBody, Th, Tr, Td } from "@/components/ui";
import { EmptyState } from "@/components/shared/entity/EmptyState";
import { fuzzyFilter } from "@/utils/react-table/fuzzyFilter";
import { PaginationSection } from "@/components/shared/table/PaginationSection";

// ----------------------------------------------------------------------

interface SchoolsDatatableProps {
  schoolsData: School[];
  toolbar?: ReactNode;
  onEditSchool?: (school: School) => void;
  onDeleteSchool?: (school: School) => Promise<boolean>;
}

export default function SchoolsDatatable({
  schoolsData,
  toolbar,
  onEditSchool,
  onDeleteSchool,
}: SchoolsDatatableProps) {
  const { t, i18n } = useTranslation();
  const memoizedSchools = useMemo(() => schoolsData || [], [schoolsData]);

  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo(() => createSchoolColumns(t), [t, i18n.language]);

  const table = useReactTable({
    data: memoizedSchools,
    columns,
    state: { globalFilter, sorting },
    meta: {
      deleteRow: (row) => onDeleteSchool?.(row.original),
      editRow: (row) => onEditSchool?.(row.original),
    },
    filterFns: { fuzzy: fuzzyFilter },
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: fuzzyFilter,
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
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
                  {table.getHeaderGroups().map((headerGroup) => (
                    <Tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <Th
                          key={header.id}
                          className="text-primary-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-200 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium"
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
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
                          text={t("super_admin_page.empty.no_items")}
                        />
                      </Td>
                    </Tr>
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <Tr
                        key={row.id}
                        className="dark:border-dark-700 dark:hover:bg-dark-700 border-b border-gray-100 transition-colors hover:bg-gray-50"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <Td
                            key={cell.id}
                            className="dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900"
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
              </Table>
            </div>
            {!!table.getCoreRowModel().rows.length && (
              <div className={clsx("px-4 pt-4 pb-4 sm:px-5")}>
                <PaginationSection table={table} />
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
