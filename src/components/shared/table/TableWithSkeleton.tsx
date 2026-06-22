import React from "react";
import { TableSkeleton } from "./TableSkeleton";

export interface TableWithSkeletonProps {
  /** Trạng thái loading */
  isLoading: boolean;
  /** Số lượng cột trong table */
  columns: number;
  /** Số lượng dòng skeleton hiển thị */
  rows?: number;
  /** Có hiển thị checkbox selection không */
  showSelection?: boolean;
  /** Có hiển thị action column không */
  showActions?: boolean;
  /** Có hiển thị pagination không */
  showPagination?: boolean;
  /** Custom className cho table */
  className?: string;
  /** Custom className cho skeleton rows */
  rowClassName?: string;
  /** Custom className cho skeleton cells */
  cellClassName?: string;
  /** Children component sẽ hiển thị khi không loading */
  children: React.ReactNode;
}

/**
 * Component wrapper tổng quát để hiển thị skeleton loading cho table
 * Tự động chuyển đổi giữa skeleton và content dựa trên loading state
 *
 * @example
 * ```tsx
 * <TableWithSkeleton
 *   isLoading={isLoading}
 *   columns={6}
 *   rows={10}
 *   showSelection={true}
 *   showActions={true}
 *   showPagination={true}
 * >
 *   <YourTableComponent />
 * </TableWithSkeleton>
 * ```
 */
export function TableWithSkeleton({
  isLoading,
  columns,
  rows = 5,
  showSelection = false,
  showActions = false,
  showPagination = true,
  className,
  rowClassName,
  cellClassName,
  children,
}: TableWithSkeletonProps) {
  if (isLoading) {
    return (
      <TableSkeleton
        columns={columns}
        rows={rows}
        showSelection={showSelection}
        showActions={showActions}
        showPagination={showPagination}
        className={className}
        rowClassName={rowClassName}
        cellClassName={cellClassName}
      />
    );
  }

  return <>{children}</>;
}

export default TableWithSkeleton;
