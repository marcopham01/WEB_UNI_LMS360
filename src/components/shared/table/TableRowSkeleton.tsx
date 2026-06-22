import React from "react";
import { Skeleton } from "@/components/ui";
import { Tr, Td } from "@/components/ui";
import clsx from "clsx";

export interface TableRowSkeletonProps {
  /** Số lượng cột trong dòng */
  columns: number;
  /** Có hiển thị checkbox selection không */
  showSelection?: boolean;
  /** Có hiển thị action column không */
  showActions?: boolean;
  /** Custom className cho row */
  className?: string;
  /** Custom className cho skeleton cells */
  cellClassName?: string;
  /** Index của row để tạo variation trong skeleton */
  rowIndex?: number;
}

/**
 * Component skeleton loading cho một dòng trong table
 * Có thể sử dụng độc lập hoặc kết hợp với TableSkeleton
 */
export function TableRowSkeleton({
  columns,
  showSelection = false,
  showActions = false,
  className,
  cellClassName,
  rowIndex = 0,
}: TableRowSkeletonProps) {
  // Tạo variation cho skeleton dựa trên rowIndex để trông tự nhiên hơn
  const getSkeletonWidth = (colIndex: number) => {
    const variations = [
      // Pattern 1: Các cột có độ rộng khác nhau
      colIndex % 4 === 0
        ? "w-24"
        : colIndex % 4 === 1
          ? "w-32"
          : colIndex % 4 === 2
            ? "w-20"
            : "w-28",
      // Pattern 2: Các cột có độ rộng khác nhau
      colIndex % 3 === 0 ? "w-20" : colIndex % 3 === 1 ? "w-36" : "w-24",
      // Pattern 3: Các cột có độ rộng khác nhau
      colIndex % 5 === 0
        ? "w-16"
        : colIndex % 5 === 1
          ? "w-28"
          : colIndex % 5 === 2
            ? "w-32"
            : colIndex % 5 === 3
              ? "w-20"
              : "w-24",
    ];

    return variations[rowIndex % variations.length];
  };

  return (
    <Tr
      className={clsx(
        "dark:border-dark-700 border-b border-gray-100 transition-colors",
        className,
      )}
    >
      {showSelection && (
        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900">
          <Skeleton className="mx-auto h-4 w-4" />
        </Td>
      )}
      {Array.from({ length: columns }).map((_, colIndex) => (
        <Td
          key={colIndex}
          className={clsx(
            "dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900",
            cellClassName,
          )}
        >
          <Skeleton
            className={clsx("mx-auto h-4", getSkeletonWidth(colIndex))}
          />
        </Td>
      ))}
      {showActions && (
        <Td className="dark:text-dark-100 px-4 py-3 text-center text-sm text-gray-900">
          <div className="flex justify-center gap-2">
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
        </Td>
      )}
    </Tr>
  );
}

export default TableRowSkeleton;
