import { CellContext } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
import DeleteIcon from "@/assets/icons/DeleteIcon";
import EditIcon from "@/assets/icons/EditIcon";

/**
 * Cell hiển thị nút Xem — gọi meta.viewRow khi click.
 */
export function ViewActionCell<T>({ row, table }: CellContext<T, unknown>) {
  return (
    <button
      onClick={() => table.options.meta?.viewRow?.(row)}
      className="text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
    >
      Xem
    </button>
  );
}

/**
 * Cell hiển thị nút chỉnh sửa — gọi meta.editRow khi click.
 */
export function EditActionCell<T>({ row, table }: CellContext<T, unknown>) {
  const { t } = useTranslation();
  return (
    <Button
      onClick={() => table.options.meta?.editRow?.(row)}
      className="rounded !bg-none p-1 transition-colors hover:text-gray-800"
      title={t("common.actions.edit")}
    >
      <EditIcon />
    </Button>
  );
}

/**
 * Cell hiển thị nút xoá — gọi meta.confirmDeleteRow khi click.
 */
export function DeleteActionCell<T>({ row, table }: CellContext<T, unknown>) {
  const { t } = useTranslation();
  return (
    <Button
      onClick={() => table.options.meta?.confirmDeleteRow?.(row)}
      className="text-primary-600 rounded !bg-transparent p-1 transition-colors hover:text-red-800"
      title={t("common.actions.delete")}
    >
      <DeleteIcon fill="#AD0119" />
    </Button>
  );
}
