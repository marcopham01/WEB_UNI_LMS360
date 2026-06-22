import { Row, Table } from "@tanstack/react-table";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { PencilSquareIcon, TrashIcon, EyeIcon } from "@heroicons/react/20/solid";
import { ConfirmModal, ConfirmMessages } from "@/components/shared/ConfirmModal";
import { RowActionsMenu } from "@/components/shared/table/RowActionsMenu";

interface RowActionsCellProps<T> {
  row: Row<T>;
  table: Table<T>;
  /** Optional override for the delete confirmation messages. */
  deleteMessages?: ConfirmMessages;
}

/**
 * A single collapsed "..." actions cell for academic-ops datatables. Combines
 * Edit + Delete (with a confirmation modal) using the meta.editRow / meta.deleteRow
 * handlers wired on the table instance.
 */
export function RowActionsCell<T>({
  row,
  table,
  deleteMessages,
}: RowActionsCellProps<T>) {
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
      if (result) setSuccess(true);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [row, table]);

  const messages: ConfirmMessages = deleteMessages ?? {
    pending: {
      title: t("academic_ops.common.delete", "Xóa"),
      description: t("academic_ops.common.delete_confirm", "Bạn có chắc muốn xóa mục này?"),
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
  };

  const state = error ? "error" : success ? "success" : "pending";

  const hasView = !!table.options.meta?.viewRow;

  return (
    <div className="flex justify-center">
      <RowActionsMenu
        actions={[
          ...(hasView
            ? [
                {
                  label: t("academic_ops.common.detail", "Chi tiết"),
                  icon: EyeIcon,
                  onClick: () => table.options.meta?.viewRow?.(row),
                },
              ]
            : []),
          {
            label: t("academic_ops.common.edit", "Sửa"),
            icon: PencilSquareIcon,
            onClick: () => table.options.meta?.editRow?.(row),
          },
          {
            label: t("academic_ops.common.delete", "Xóa"),
            icon: TrashIcon,
            danger: true,
            onClick: () => {
              setError(false);
              setSuccess(false);
              setOpen(true);
            },
          },
        ]}
      />
      <ConfirmModal
        show={open}
        onClose={() => setOpen(false)}
        messages={messages}
        onOk={handleDelete}
        confirmLoading={loading}
        state={state}
      />
    </div>
  );
}

export default RowActionsCell;
