import { useState, useCallback } from "react";
import { Row } from "@tanstack/react-table";
import {
  ConfirmModal,
  ConfirmMessages,
} from "@/components/shared/ConfirmModal";

type UseConfirmDeleteOptions<T> = {
  /** Called when user confirms deletion. Return true on success. */
  onDelete?: (item: T) => Promise<boolean | void>;
  /** Override ConfirmModal messages */
  messages?: ConfirmMessages;
};

/**
 * Extracts the single-row delete confirmation pattern used across multiple tables.
 *
 * Returns a `deleteRowMeta` function to pass into `useReactTable` meta.deleteRow,
 * plus a `modal` element to render in the component tree.
 */
export function useConfirmDelete<T>({
  onDelete,
  messages,
}: UseConfirmDeleteOptions<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<T | null>(null);
  const [resolveRef, setResolveRef] = useState<
    ((v: boolean) => void) | null
  >(null);

  /** Pass this as `meta.deleteRow` (or `meta.confirmDeleteRow`) in useReactTable */
  const deleteRowMeta = useCallback(
    (row: Row<T>): Promise<boolean> => {
      setItemToDelete(row.original);
      setIsOpen(true);
      setIsError(false);
      setIsSuccess(false);
      return new Promise<boolean>((resolve) => {
        setResolveRef(() => resolve);
      });
    },
    [],
  );

  const handleConfirm = useCallback(async () => {
    if (!itemToDelete) return;
    setIsLoading(true);
    setIsError(false);
    try {
      const ok = await onDelete?.(itemToDelete);
      setIsLoading(false);
      if (ok !== false) {
        setIsSuccess(true);
        resolveRef?.(true);
        setItemToDelete(null);
        setTimeout(() => {
          setIsOpen(false);
          setIsSuccess(false);
        }, 900);
      } else {
        setIsSuccess(false);
        setIsError(true);
        resolveRef?.(false);
      }
    } catch {
      setIsLoading(false);
      setIsSuccess(false);
      setIsError(true);
      resolveRef?.(false);
    }
  }, [itemToDelete, onDelete, resolveRef]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    resolveRef?.(false);
  }, [resolveRef]);

  const modal = (
    <ConfirmModal
      show={isOpen}
      onClose={handleClose}
      onOk={handleConfirm}
      messages={messages}
      confirmLoading={isLoading}
      state={isError ? "error" : isSuccess ? "success" : "pending"}
    />
  );

  return { deleteRowMeta, modal };
}
