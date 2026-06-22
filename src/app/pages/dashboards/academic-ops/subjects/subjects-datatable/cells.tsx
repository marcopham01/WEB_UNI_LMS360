import { Row, Getter, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { UniSubject } from "@/apis/modules/uni_subjects";
import { ConfirmMessages } from "@/components/shared/ConfirmModal";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";
import clsx from "clsx";

const buildDeleteMessages = (t: ReturnType<typeof useTranslation>["t"]): ConfirmMessages => ({
  pending: {
    title: t("academic_ops.subjects.delete_confirm.title", "Xóa học phần"),
    description: t("academic_ops.subjects.delete_confirm.description", "Bạn có chắc muốn xóa học phần này?"),
    actionText: t("academic_ops.common.confirm", "Xác nhận"),
  },
  success: { title: t("academic_ops.common.delete_success", "Xóa thành công"), description: "", actionText: t("academic_ops.common.close", "Đóng") },
  error: { title: t("academic_ops.common.delete_error", "Xóa thất bại"), description: "", actionText: t("academic_ops.common.close", "Đóng") },
  cancelText: t("academic_ops.common.cancel", "Hủy"),
});

export function SttCell({ row }: { row: Row<UniSubject> }) {
  return <span>{row.index + 1}</span>;
}

export function SubjectTypeCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const val = getValue<string>();
  const map: Record<string, string> = {
    required: t("academic_ops.subjects.subject_type.required", "Bắt buộc"),
    elective: t("academic_ops.subjects.subject_type.elective", "Tự chọn"),
    general: t("academic_ops.subjects.subject_type.general", "Đại cương"),
  };
  return <span>{map[val] ?? val}</span>;
}

export function GradeKindCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const val = getValue<string>();
  const map: Record<string, string> = {
    numeric: t("academic_ops.subjects.grade_kind.numeric", "Điểm số"),
    pass_fail: t("academic_ops.subjects.grade_kind.pass_fail", "Đạt/Không đạt"),
    exempt: t("academic_ops.subjects.grade_kind.exempt", "Miễn"),
  };
  return <span>{map[val] ?? val}</span>;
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
  row: Row<UniSubject>;
  table: Table<UniSubject>;
}) {
  const { t } = useTranslation();
  return <RowActionsCell row={row} table={table} deleteMessages={buildDeleteMessages(t)} />;
}
