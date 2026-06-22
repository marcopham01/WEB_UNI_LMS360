import { Row, Getter, Table } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Semester } from "@/apis/modules/semesters";
import { ConfirmMessages } from "@/components/shared/ConfirmModal";
import { RowActionsCell } from "@/components/shared/table/RowActionsCell";
import clsx from "clsx";

const buildDeleteMessages = (t: ReturnType<typeof useTranslation>["t"]): ConfirmMessages => ({
  pending: {
    title: t("academic_ops.semesters.delete_confirm.title", "Xóa học kỳ"),
    description: t("academic_ops.semesters.delete_confirm.description", "Bạn có chắc muốn xóa học kỳ này?"),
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

const termTypeLabels: Record<string, string> = {
  main: "Kỳ chính",
  summer: "Kỳ hè",
  supplementary: "Kỳ bổ sung",
};

export function SttCell({ row }: { row: Row<Semester> }) {
  return <span>{row.index + 1}</span>;
}

export function TermTypeCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const val = getValue<string>();
  const labelMap: Record<string, string> = {
    main: t("academic_ops.semesters.term_type.main", "Kỳ chính"),
    summer: t("academic_ops.semesters.term_type.summer", "Kỳ hè"),
    supplementary: t("academic_ops.semesters.term_type.supplementary", "Kỳ bổ sung"),
  };
  return <span>{labelMap[val] ?? termTypeLabels[val] ?? val}</span>;
}

export function IsCurrentCell({ getValue }: { getValue: Getter<any> }) {
  const { t } = useTranslation();
  const val = getValue<boolean>();
  return (
    <span className={val ? "font-medium text-green-600" : "text-gray-400"}>
      {val ? t("academic_ops.common.yes", "Có") : t("academic_ops.common.no", "Không")}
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
  row: Row<Semester>;
  table: Table<Semester>;
}) {
  const { t } = useTranslation();
  return <RowActionsCell row={row} table={table} deleteMessages={buildDeleteMessages(t)} />;
}
