import clsx from "clsx";
import { forwardRef, ReactNode } from "react";
import { Table as BaseTable, THead, TBody, Th, Tr, Td } from "@/components/ui";

// ----------------------------------------------------------------------

interface UniTableProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}

interface UniTableHeaderProps {
  children: ReactNode;
  className?: string;
}

interface UniTableBodyProps {
  children: ReactNode;
  className?: string;
}

interface UniTableRowProps {
  children: ReactNode;
  className?: string;
  selected?: boolean;
}

interface UniTableHeaderCellProps {
  children: ReactNode;
  className?: string;
  sortable?: boolean;
  onSort?: (event?: unknown) => void;
}

interface UniTableCellProps {
  children: ReactNode;
  className?: string;
  colSpan?: number;
}

// Main Table Component
const UniTable = forwardRef<HTMLTableElement, UniTableProps>(
  ({ children, className = "", ...props }, ref) => {
    return (
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <BaseTable
            ref={ref}
            className={clsx("min-w-full divide-y divide-gray-200", className)}
            {...props}
          >
            {children}
          </BaseTable>
        </div>
      </div>
    );
  },
);

// Table Header Component
const UniTableHeader = forwardRef<HTMLTableSectionElement, UniTableHeaderProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <THead
        ref={ref}
        className={clsx(
          "border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50",
          className,
        )}
        {...props}
      >
        {children}
      </THead>
    );
  },
);

// Table Body Component
const UniTableBody = forwardRef<HTMLTableSectionElement, UniTableBodyProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <TBody
        ref={ref}
        className={clsx("divide-y divide-gray-100 bg-white", className)}
        {...props}
      >
        {children}
      </TBody>
    );
  },
);

// Table Row Component
const UniTableRow = forwardRef<HTMLTableRowElement, UniTableRowProps>(
  ({ children, className, selected = false, ...props }, ref) => {
    return (
      <Tr
        ref={ref}
        className={clsx(
          "transition-all duration-200 hover:bg-blue-50/50",
          selected && "border-l-4 border-l-red-500 bg-red-50 shadow-sm",
          "border-b border-gray-100",
          className,
        )}
        {...props}
      >
        {children}
      </Tr>
    );
  },
);

// Table Header Cell Component
const UniTableHeaderCell = forwardRef<
  HTMLTableCellElement,
  UniTableHeaderCellProps
>(({ children, className, sortable = false, onSort, ...props }, ref) => {
  return (
    <Th
      ref={ref}
      className={clsx(
        "px-4 py-3 text-left text-xs font-semibold tracking-wider text-gray-700",
        "bg-gradient-to-r from-blue-50 to-indigo-50",
        "border-r border-gray-200 last:border-r-0",
        sortable &&
          "cursor-pointer transition-colors select-none hover:bg-blue-100",
        className,
      )}
      onClick={
        sortable && onSort ? (event: unknown) => onSort(event) : undefined
      }
      {...props}
    >
      <div className="flex items-center justify-between">
        <span>{children}</span>
        {null}
      </div>
    </Th>
  );
});

// Table Cell Component
const UniTableCell = forwardRef<HTMLTableCellElement, UniTableCellProps>(
  ({ children, className, colSpan, ...props }, ref) => {
    return (
      <Td
        ref={ref}
        className={clsx(
          "px-4 py-3 text-sm text-gray-900",
          "border-r border-gray-100 last:border-r-0",
          "whitespace-nowrap",
          className,
        )}
        colSpan={colSpan}
        {...props}
      >
        {children}
      </Td>
    );
  },
);

// Set display names
UniTable.displayName = "UniTable";
UniTableHeader.displayName = "UniTableHeader";
UniTableBody.displayName = "UniTableBody";
UniTableRow.displayName = "UniTableRow";
UniTableHeaderCell.displayName = "UniTableHeaderCell";
UniTableCell.displayName = "UniTableCell";

export {
  UniTable,
  UniTableHeader,
  UniTableBody,
  UniTableRow,
  UniTableHeaderCell,
  UniTableCell,
};

export type {
  UniTableProps,
  UniTableHeaderProps,
  UniTableBodyProps,
  UniTableRowProps,
  UniTableHeaderCellProps,
  UniTableCellProps,
};
