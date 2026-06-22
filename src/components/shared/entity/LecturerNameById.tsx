import React from "react";
import { useLecture } from "@/hooks/useLecturers";

interface LecturerNameByIdProps {
  id?: number | string;
  loadingText: React.ReactNode;
  retryText: React.ReactNode;
  noDataText: React.ReactNode;
}

export function LecturerNameById({
  id,
  loadingText,
  retryText,
  noDataText,
}: LecturerNameByIdProps) {
  const { data, isLoading, error, refetch } = useLecture(id, { enabled: !!id });

  if (!id) return <>{noDataText}</>;
  if (isLoading) return <>{loadingText}</>;
  if (error)
    return (
      <button
        onClick={() => refetch()}
        className="text-primary-600 hover:text-primary-700 dark:text-primary-400 text-xs"
      >
        {retryText}
      </button>
    );

  const lec: any = data?.data;
  if (
    lec &&
    (String(lec.id) === String(id) || String(lec.user_id) === String(id))
  ) {
    return <>{lec.user_fullname}</>;
  }

  return <>{noDataText}</>;
}
