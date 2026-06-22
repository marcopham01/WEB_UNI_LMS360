import { useCallback, useState } from "react";
import { Table } from "@tanstack/react-table";
import { Transition } from "@headlessui/react";
import { TrashIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";
import { Button, GhostSpinner } from "@/components/ui";
import {
  ConfirmModal,
  ConfirmMessages,
} from "@/components/shared/ConfirmModal";

// ----------------------------------------------------------------------

type SelectedRowsActionsProps<T> = {
  table: Table<T>;
  /** Called with the original data of all selected rows when user confirms bulk delete */
  onDeleteMultiple?: (rows: T[]) => void | Promise<unknown>;
  /** Override the ConfirmModal messages */
  messages?: ConfirmMessages;
};

/**
 * Sticky bottom action bar shown when one or more rows are selected.
 * Renders a bulk-delete button with an inline ConfirmModal.
 */
export function SelectedRowsActions<T>({
  table,
  onDeleteMultiple,
  messages,
}: SelectedRowsActionsProps<T>) {
  const { t } = useTranslation();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteError, setDeleteError] = useState(false);

  const selectedRows = table.getSelectedRowModel().rows;

  const defaultMessages: ConfirmMessages = {
    pending: {
      title: t("common.selected_rows.confirm.title"),
      description: t("common.selected_rows.confirm.message", {
        count: selectedRows.length,
      }),
      actionText: t("common.selected_rows.confirm.confirm"),
    },
    success: {
      title: t("common.selected_rows.confirm.success_title"),
      description: "",
      actionText: t("common.selected_rows.confirm.confirm"),
    },
    error: {
      title: t("common.selected_rows.confirm.error_title"),
      description: "",
      actionText: t("common.selected_rows.confirm.confirm"),
    },
    cancelText: t("common.selected_rows.confirm.cancel"),
  };

  const mergedMessages: ConfirmMessages = { ...defaultMessages, ...messages };

  const openDeleteModal = () => {
    setDeleteModalOpen(true);
    setDeleteError(false);
    setDeleteSuccess(false);
  };

  const closeDeleteModal = () => setDeleteModalOpen(false);

  const handleDeleteRows = useCallback(async () => {
    if (selectedRows.length <= 0 || !onDeleteMultiple) return;
    setDeleteLoading(true);
    setDeleteError(false);
    try {
      await onDeleteMultiple(selectedRows.map((r) => r.original));
      setDeleteSuccess(true);
      setTimeout(() => {
        setDeleteModalOpen(false);
        setDeleteSuccess(false);
        table.resetRowSelection();
      }, 900);
    } catch {
      setDeleteError(true);
    } finally {
      setDeleteLoading(false);
    }
  }, [selectedRows, onDeleteMultiple, table]);

  return (
    <>
      <Transition
        show={table.getIsSomeRowsSelected() || table.getIsAllRowsSelected()}
        enter="transition ease-out"
        enterFrom="opacity-0 translate-y-2"
        enterTo="opacity-100 translate-y-0"
        leave="transition ease-in"
        leaveFrom="opacity-100 translate-y-0"
        leaveTo="opacity-0 translate-y-2"
      >
        <div className="pointer-events-none sticky inset-x-0 bottom-0 z-5 flex items-center justify-end">
          <div className="w-full max-w-md px-2 py-4 sm:absolute sm:-translate-y-1/2 sm:px-4">
            <div className="dark:bg-dark-50 dark:text-dark-900 pointer-events-auto flex items-center justify-between rounded-lg bg-gray-800 px-3 py-2 font-medium text-gray-100 sm:px-4 sm:py-3">
              <p>
                <span>
                  {t("common.selected_rows.selected_count", {
                    count: selectedRows.length,
                  })}
                </span>
                <span className="max-sm:hidden">
                  {" "}
                  {t("common.selected_rows.in_total", {
                    total: table.getCoreRowModel().rows.length,
                  })}
                </span>
              </p>
              <div className="flex space-x-1.5">
                <Button
                  onClick={openDeleteModal}
                  className="text-xs-plus w-7 gap-1.5 rounded-full px-3 py-1.5 sm:w-auto sm:rounded-sm"
                  color="error"
                  disabled={deleteLoading || selectedRows.length <= 0}
                >
                  {deleteLoading ? (
                    <div className="flex size-4 items-center justify-center">
                      <GhostSpinner
                        className="size-3.5 shrink-0 border-2"
                        variant="soft"
                      />
                    </div>
                  ) : (
                    <TrashIcon className="size-4 shrink-0" />
                  )}
                  <span className="max-sm:hidden">
                    {t("common.selected_rows.delete")}
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <ConfirmModal
        show={deleteModalOpen}
        onClose={closeDeleteModal}
        messages={mergedMessages}
        onOk={handleDeleteRows}
        confirmLoading={deleteLoading}
        state={deleteError ? "error" : deleteSuccess ? "success" : "pending"}
      />
    </>
  );
}
