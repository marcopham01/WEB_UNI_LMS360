import { Row, Getter, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { useFormatDate, EMPTY_DATE_PLACEHOLDER } from "@/utils/formatDate";
import { AcademicYear } from "@/apis/modules/academic_years";
import { ConfirmMessages } from "@/components/shared/ConfirmModal";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";
import clsx from "clsx";

const buildDeleteMessages = (t: ReturnType<typeof useTranslation>["t"]): ConfirmMessages => ({
  pending: {
    title: t("academic_ops.academic_years.delete_confirm.title", "Xóa niên khóa"),
    description: t("academic_ops.academic_years.delete_confirm.description", "Bạn có chắc muốn xóa niên khóa này?"),
    actionText: t("academic_ops.common.confirm", "Xác nhận"),
  },
  success: {
    title: t("academic_ops.common.delete_success", "Xóa thành công"),
    description: "",
    actionText: t("academic_ops.common.close", "Đóng"),
  },
  error: {
    title: t("academic_ops.common.delete_error", "Xóa thất bại"),
    description: "",
    actionText: t("academic_ops.common.close", "Đóng"),
  },
  cancelText: t("academic_ops.common.cancel", "Hủy"),
});

export function SttCell({ row }: { row: Row<AcademicYear> }) {
  return <span>{row.index + 1}</span>;
}

export function DateCell({ getValue }: { getValue: Getter<any> }) {
  const formatDate = useFormatDate();
  const formatted = formatDate(getValue());
  const isEmpty = formatted === EMPTY_DATE_PLACEHOLDER;
  return (
    <span className={isEmpty ? "text-gray-400 dark:text-dark-400" : undefined}>
      {formatted}
    </span>
  );
}

export function StatusCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const val = getValue<string>();
  const isActive = val === "active";
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500",
      )}
    >
      {isActive
        ? t("academic_ops.common.status_active", "Hoạt động")
        : t("academic_ops.common.status_inactive", "Ngừng")}
    </span>
  );
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<AcademicYear>;
  table: Table<AcademicYear>;
}) {
  const { t } = useTranslation();
  return <RowActionsCell row={row} table={table} deleteMessages={buildDeleteMessages(t)} />;
}
