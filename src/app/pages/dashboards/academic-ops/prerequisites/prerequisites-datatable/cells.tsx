import { Row, Table } from "@tanstack/react-table";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { SubjectPrerequisite } from "@/apis/modules/subject_prerequisites";
import { ConfirmModal, ConfirmMessages } from "@/components/shared/ConfirmModal";
import EditIcon from "@/assets/icons/EditIcon";
import DeleteIcon from "@/assets/icons/DeleteIcon";
import { Button } from "@/components/ui";
import clsx from "clsx";

const RELATION_LABELS: Record<string, { vi: string; className: string }> = {
  prerequisite: { vi: "Tiên quyết", className: "bg-red-100 text-red-700" },
  corequisite: { vi: "Song hành", className: "bg-yellow-100 text-yellow-700" },
  previous: { vi: "Học trước", className: "bg-blue-100 text-blue-700" },
};

const buildDeleteMessages = (t: ReturnType<typeof useTranslation>["t"]): ConfirmMessages => ({
  pending: {
    title: t("academic_ops.prerequisites.delete_confirm.title", "Xóa điều kiện tiên quyết"),
    description: t("academic_ops.prerequisites.delete_confirm.description", "Bạn có chắc muốn xóa điều kiện này?"),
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

export function SttCell({ row }: { row: Row<SubjectPrerequisite> }) {
  return <span>{row.index + 1}</span>;
}

export function RelationCell({ getValue }: { getValue: () => unknown }) {
  const { t } = useTranslation();
  const val = getValue() as string;
  const meta = RELATION_LABELS[val] ?? { vi: val, className: "bg-gray-100 text-gray-500" };
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", meta.className)}>
      {t(`academic_ops.prerequisites.relation.${val}`, meta.vi)}
    </span>
  );
}

export function EditActionCell({
  row,
  table,
}: {
  row: Row<SubjectPrerequisite>;
  table: Table<SubjectPrerequisite>;
}) {
  const { t } = useTranslation();
  return (
    <Button
      onClick={() => table.options.meta?.editRow?.(row)}
      className="rounded !bg-transparent p-1 transition-colors hover:text-gray-800"
      title={t("academic_ops.common.edit", "Sửa")}
    >
      <EditIcon />
    </Button>
  );
}

export function DeleteActionCell({
  row,
  table,
}: {
  row: Row<SubjectPrerequisite>;
  table: Table<SubjectPrerequisite>;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(false);

  const handleDelete = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const result = await table.options.meta?.deleteRow?.(row);
      if (result) {
        setSuccess(true);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [row, table]);

  const state = error ? "error" : success ? "success" : "pending";

  return (
    <>
      <Button
        onClick={() => { setOpen(true); setError(false); setSuccess(false); }}
        className="text-primary-600 rounded !bg-transparent p-1 transition-colors hover:text-red-800"
        title={t("academic_ops.common.delete", "Xóa")}
      >
        <DeleteIcon fill="#AD0119" />
      </Button>
      <ConfirmModal
        show={open}
        onClose={() => setOpen(false)}
        messages={buildDeleteMessages(t)}
        onOk={handleDelete}
        confirmLoading={loading}
        state={state}
      />
    </>
  );
}
