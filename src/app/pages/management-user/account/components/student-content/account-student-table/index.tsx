import { useMemo } from "react";
import { ColumnDef, Row } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { createAccountStudentColumns } from "./columns";
import { DataTable } from "@/components/shared/table/DataTable";
import { Student } from "@/apis";

// Extended Student interface for account management
export interface AccountStudent extends Student {
  username?: string;
  role?: string;
  is_locked?: boolean;
}

type AccountStudentTableProps = {
  data: AccountStudent[];
  onViewRow?: (row: Row<AccountStudent>) => void;
  onEditRow?: (row: Row<AccountStudent>) => void;
  onLockToggle?: (row: Row<AccountStudent>, isLocked: boolean) => void;
  onResetPassword?: (row: Row<AccountStudent>) => void;
  loading?: boolean;
};

const AccountStudentTable = ({
  data,
  onViewRow,
  onEditRow,
  onLockToggle,
  onResetPassword,
  loading = false,
}: AccountStudentTableProps) => {
  const { t } = useTranslation();

  const columns = useMemo<ColumnDef<AccountStudent>[]>(
    () => createAccountStudentColumns(t),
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

export default AccountStudentTable;
