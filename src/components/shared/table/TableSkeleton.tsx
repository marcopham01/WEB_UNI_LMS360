import React from "react";
import { Skeleton } from "@/components/ui";
import { Card, Table, THead, Tr, Th, TBody, Td } from "@/components/ui";
import clsx from "clsx";

export interface TableSkeletonProps {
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
}

/**
 * Component skeleton loading cho table có thể tái sử dụng
 * Hỗ trợ nhiều loại table khác nhau với các tùy chọn cấu hình linh hoạt
 */
export function TableSkeleton({
  columns,
  rows = 5,
  showSelection = false,
  showActions = false,
  showPagination = true,
  className,
  rowClassName,
  cellClassName,
}: TableSkeletonProps) {
  return (
    <Card className="dark:border-dark-600 dark:bg-dark-800 relative flex grow flex-col rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="table-wrapper min-w-full grow overflow-x-auto overflow-y-visible">
        <Table
          hoverable
          className={clsx(
            "relative w-full text-left rtl:text-right",
            className,
          )}
        >
          {/* Header Skeleton */}
          <THead>
            <Tr>
              {showSelection && (
                <Th className="text-primary-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-200 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium">
                  <Skeleton className="mx-auto h-4 w-4" />
                </Th>
              )}
              {Array.from({ length: columns }).map((_, index) => (
                <Th
                  key={index}
                  className="text-primary-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-200 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium"
                >
                  <Skeleton className="mx-auto h-4 w-20" />
                </Th>
              ))}
              {showActions && (
                <Th className="text-primary-500 dark:border-dark-500 dark:bg-dark-800 dark:text-dark-200 border-b border-gray-200 bg-pink-50 px-4 py-3 text-center text-sm font-medium">
                  <Skeleton className="mx-auto h-4 w-16" />
                </Th>
              )}
            </Tr>
          </THead>

          {/* Body Skeleton */}
          <TBody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <Tr
                key={rowIndex}
                className={clsx(
                  "dark:border-dark-700 border-b border-gray-100 transition-colors",
                  rowClassName,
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
                      className={clsx(
                        "mx-auto h-4",
                        // Tạo độ rộng khác nhau cho các cột để trông tự nhiên hơn
                        colIndex % 3 === 0
                          ? "w-24"
                          : colIndex % 3 === 1
                            ? "w-32"
                            : "w-20",
                      )}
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
            ))}
          </TBody>
        </Table>
      </div>

      {/* Pagination Skeleton */}
      {showPagination && (
        <div className="px-4 pb-4 sm:px-5 sm:pt-4">
          <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
            <div className="text-xs-plus flex items-center space-x-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-7 w-16 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex items-center space-x-2">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
            <div className="text-xs-plus truncate">
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

export default TableSkeleton;
