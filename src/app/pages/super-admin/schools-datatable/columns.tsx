// Import Dependencies
import { ColumnDef, Row, Getter, Table } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import clsx from "clsx";

// Local Imports
import { School, SchoolStatus } from "@/apis/modules/schools";
import { useFormatDate } from "@/utils/formatDate";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";

// ----------------------------------------------------------------------

const statusBadgeClass: Record<SchoolStatus, string> = {
  active:
    "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400",
  trial:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400",
  suspended: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
};

function StatusBadge({ getValue }: { getValue: Getter<unknown> }) {
  const value = (getValue() as SchoolStatus) || "active";
  const label =
    value === "active"
      ? "Đang hoạt động"
      : value === "trial"
        ? "Dùng thử"
        : "Tạm khoá";

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusBadgeClass[value] ?? statusBadgeClass.active,
      )}
    >
      {label}
    </span>
  );
}

function DateCell({ getValue }: { getValue: Getter<unknown> }) {
  const formatDate = useFormatDate();
  return <span>{formatDate(getValue() as string)}</span>;
}

function SttCell({ row }: { row: Row<School> }) {
  return <span>{row.index + 1}</span>;
}

function ActionsCell({
  row,
  table,
}: {
  row: Row<School>;
  table: Table<School>;
}) {
  return <RowActionsCell row={row} table={table} />;
}

// ----------------------------------------------------------------------

export function createSchoolColumns(t: TFunction): ColumnDef<School>[] {
  return [
    {
      id: "stt",
      label: t("super_admin_page.columns.stt"),
      header: t("super_admin_page.columns.stt"),
      cell: SttCell,
      size: 50,
    },
    {
      id: "name",
      accessorKey: "name",
      header: t("super_admin_page.columns.name"),
      label: t("super_admin_page.columns.name"),
      cell: ({ getValue }: { getValue: Getter<unknown> }) => (
        <span className="font-medium">{getValue() as string}</span>
      ),
      size: 220,
    },
    {
      id: "code",
      accessorKey: "code",
      header: t("super_admin_page.columns.code"),
      label: t("super_admin_page.columns.code"),
      size: 120,
    },
    {
      id: "status",
      accessorKey: "status",
      header: t("super_admin_page.columns.status"),
      label: t("super_admin_page.columns.status"),
      cell: StatusBadge,
      size: 130,
    },
    {
      id: "subscription_plan",
      accessorKey: "subscription_plan",
      header: t("super_admin_page.columns.subscription_plan"),
      label: t("super_admin_page.columns.subscription_plan"),
      size: 140,
    },
    {
      id: "max_users",
      accessorKey: "max_users",
      header: t("super_admin_page.columns.max_users"),
      label: t("super_admin_page.columns.max_users"),
      size: 110,
    },
    {
      id: "trial_ends_at",
      accessorKey: "trial_ends_at",
      header: t("super_admin_page.columns.trial_ends_at"),
      label: t("super_admin_page.columns.trial_ends_at"),
      cell: DateCell,
      size: 140,
    },
    {
      id: "created_at",
      accessorKey: "created_at",
      header: t("super_admin_page.columns.created_at"),
      label: t("super_admin_page.columns.created_at"),
      cell: DateCell,
      size: 140,
    },
    {
      id: "actions",
      header: t("super_admin_page.columns.actions"),
      label: t("super_admin_page.columns.actions"),
      cell: ActionsCell,
      enableSorting: false,
      size: 80,
    },
  ];
}
