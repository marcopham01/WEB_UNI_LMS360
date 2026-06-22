import { Row, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { ProgramSubject } from "@/apis/modules/program_subjects";
import { ConfirmMessages } from "@/components/shared/ConfirmModal";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";
import clsx from "clsx";

const buildDeleteMessages = (t: ReturnType<typeof useTranslation>["t"]): ConfirmMessages => ({
  pending: {
    title: t("academic_ops.program_subjects.delete_confirm.title", "Xóa học phần khỏi CTĐT"),
    description: t("academic_ops.program_subjects.delete_confirm.description", "Bạn có chắc muốn xóa học phần này khỏi chương trình đào tạo?"),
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

export function SttCell({ row }: { row: Row<ProgramSubject> }) {
  return <span>{row.index + 1}</span>;
}

export function IsRequiredCell({ getValue }: { getValue: () => unknown }) {
  const { t } = useTranslation();
  const val = getValue() as boolean;
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        val ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-500",
      )}
    >
      {val
        ? t("academic_ops.program_subjects.required", "Bắt buộc")
        : t("academic_ops.program_subjects.elective", "Tự chọn")}
    </span>
  );
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<ProgramSubject>;
  table: Table<ProgramSubject>;
}) {
  const { t } = useTranslation();
  return <RowActionsCell row={row} table={table} deleteMessages={buildDeleteMessages(t)} />;
}
