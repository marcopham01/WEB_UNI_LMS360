import { useMemo } from "react";
import { ColumnDef, Row } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Lecturer } from "@/apis";
import { createAccountLecturerColumns } from "./columns";
import { DataTable } from "@/components/shared/table/DataTable";

// Extended Lecturer interface for account management
export interface AccountLecturer extends Lecturer {
  username?: string;
  role?: string;
  cccd?: string;
  is_locked?: boolean;
}

type AccountLecturerTableProps = {
  data: AccountLecturer[];
  onViewRow?: (row: Row<AccountLecturer>) => void;
  onEditRow?: (row: Row<AccountLecturer>) => void;
  onLockToggle?: (row: Row<AccountLecturer>, isLocked: boolean) => void;
  onResetPassword?: (row: Row<AccountLecturer>) => void;
  loading?: boolean;
};

const AccountLecturerTable = ({
  data,
  onViewRow,
  onEditRow,
  onLockToggle,
  onResetPassword,
  loading = false,
}: AccountLecturerTableProps) => {
  const { t } = useTranslation();

  const columns = useMemo<ColumnDef<AccountLecturer>[]>(
    () => createAccountLecturerColumns(t),
    [t],
  );

  return (
    <DataTable
      data={data}
      columns={columns}
      isLoading={loading}
      meta={{
        viewRow: onViewRow,
        editRow: onEditRow,
        lockToggle: onLockToggle,
        resetPassword: onResetPassword,
      }}
      emptyText="Không có dữ liệu"
    />
  );
};

export default AccountLecturerTable;
