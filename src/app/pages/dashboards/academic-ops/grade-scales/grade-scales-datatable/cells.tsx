import { Row, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { GradeScale } from "@/apis/modules/grade_scales";
import { ConfirmMessages } from "@/components/shared/ConfirmModal";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";
import clsx from "clsx";

const buildDeleteMessages = (t: ReturnType<typeof useTranslation>["t"]): ConfirmMessages => ({
  pending: {
    title: t("academic_ops.grade_scales.delete_confirm.title", "Xóa thang điểm"),
    description: t("academic_ops.grade_scales.delete_confirm.description", "Bạn có chắc muốn xóa thang điểm này?"),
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

export function SttCell({ row }: { row: Row<GradeScale> }) {
  return <span>{row.index + 1}</span>;
}

export function BoolCell({
  getValue,
  trueLabel,
  falseLabel,
}: {
  getValue: () => unknown;
  trueLabel?: string;
  falseLabel?: string;
}) {
  const { t } = useTranslation();
  const val = getValue() as boolean;
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        val ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500",
      )}
    >
      {val
        ? (trueLabel ?? t("academic_ops.common.yes", "Co"))
        : (falseLabel ?? t("academic_ops.common.no", "Khong"))}
    </span>
  );
}

export function IsPassCell({ getValue }: { getValue: () => unknown }) {
  const { t } = useTranslation();
  return (
    <BoolCell
      getValue={getValue}
      trueLabel={t("academic_ops.grade_scales.pass", "Dat")}
      falseLabel={t("academic_ops.grade_scales.fail", "Truot")}
    />
  );
}

export function CountsGpaCell({ getValue }: { getValue: () => unknown }) {
  const { t } = useTranslation();
  return (
    <BoolCell
      getValue={getValue}
      trueLabel={t("academic_ops.common.yes", "Co")}
      falseLabel={t("academic_ops.common.no", "Khong")}
    />
  );
}

export function ActionsCell({
  row,
  table,
}: {
  row: Row<GradeScale>;
  table: Table<GradeScale>;
}) {
  const { t } = useTranslation();
  return <RowActionsCell row={row} table={table} deleteMessages={buildDeleteMessages(t)} />;
}
