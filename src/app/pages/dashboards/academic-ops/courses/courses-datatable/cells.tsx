import { Row, Getter, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { UniCourse } from "@/apis/modules/uni_courses";
import { ConfirmMessages } from "@/components/shared/ConfirmModal";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";
import clsx from "clsx";

const buildDeleteMessages = (t: ReturnType<typeof useTranslation>["t"]): ConfirmMessages => ({
  pending: {
    title: t("academic_ops.courses.delete_confirm.title", "Xóa môn học"),
    description: t("academic_ops.courses.delete_confirm.description", "Bạn có chắc muốn xóa môn học này?"),
    actionText: t("academic_ops.common.confirm", "Xác nhận"),
  },
  success: { title: t("academic_ops.common.delete_success", "Xóa thành công"), description: "", actionText: t("academic_ops.common.close", "Đóng") },
  error: { title: t("academic_ops.common.delete_error", "Xóa thất bại"), description: "", actionText: t("academic_ops.common.close", "Đóng") },
  cancelText: t("academic_ops.common.cancel", "Hủy"),
});

export function SttCell({ row }: { row: Row<UniCourse> }) {
  return <span>{row.index + 1}</span>;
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
  row: Row<UniCourse>;
  table: Table<UniCourse>;
}) {
  const { t } = useTranslation();
  return <RowActionsCell row={row} table={table} deleteMessages={buildDeleteMessages(t)} />;
}
