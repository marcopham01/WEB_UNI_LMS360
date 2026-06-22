import React, {
  forwardRef,
  Ref,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowTopRightOnSquareIcon,
  PaperClipIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { toast } from "sonner";

import { DocScope, resolveDocViewUrl, useDocs } from "../../hooks/useDocs";
import { DOC_GROUP_ICON, getDocGroup } from "./docFile";
import { Spinner } from "@/components/ui";
import { UniButton } from "@/components/shared/UniButton";
import ExitWarningModal from "@/components/shared/modal/ExitWarningModal";
import { H5pDoc } from "@/apis/modules/h5p_docs";

type Props = {
  scope: DocScope;
  /** Mở modal thêm tài liệu (cha quản lý modal để dùng chung 2 tab). */
  onAdd: () => void;
};

export type DocListRef = {
  refetch: () => void;
};

/**
 * Khu "📎 Tài liệu" — liệt kê tài liệu số đã upload cho một phạm vi
 * (một Bài hoặc toàn khóa). Mỗi tài liệu: icon + tên + Xem/Tải + Xóa.
 */
const DocList = ({ scope, onAdd }: Props, ref: Ref<DocListRef>) => {
  const { t } = useTranslation();
  const { docs, loading, fetchDocs, deleteDoc } = useDocs(scope);
  const [deleting, setDeleting] = useState<H5pDoc | null>(null);

  useImperativeHandle(ref, () => ({ refetch: fetchDocs }));

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs]);

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteDoc(deleting.id);
      toast.success(t("soan_giang.docs.toasts.delete_success"));
      setDeleting(null);
      await fetchDocs();
    } catch (error) {
      console.error("Error deleting doc:", error);
      toast.error(t("soan_giang.docs.toasts.delete_failed"));
    }
  };

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
          <PaperClipIcon className="h-5 w-5" />
          <span>
            {t("soan_giang.docs.section_title")} ({docs.length})
          </span>
        </div>
        <UniButton
          variant="outline"
          icon={<PlusIcon className="h-4 w-4" />}
          onClick={onAdd}
        >
          {t("soan_giang.docs.add")}
        </UniButton>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-6">
          <Spinner color="primary" className="h-5 w-5" />
          <span className="dark:text-dark-300 text-sm text-gray-500">
            {t("soan_giang.docs.loading")}
          </span>
        </div>
      ) : docs.length === 0 ? (
        <p className="dark:border-dark-600 dark:bg-dark-800 dark:text-dark-300 rounded-lg border border-dashed border-gray-200 bg-white px-4 py-6 text-center text-sm text-gray-400">
          {t("soan_giang.docs.empty")}
        </p>
      ) : (
        <ul className="space-y-2">
          {docs.map((doc) => {
            const group = getDocGroup(doc.uri || doc.title);
            return (
              <li
                key={doc.id}
                className="dark:border-dark-600 dark:bg-dark-800 flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2.5"
              >
                <span className="text-xl">{DOC_GROUP_ICON[group]}</span>
                <p className="dark:text-dark-100 min-w-0 flex-1 truncate text-sm text-gray-800">
                  {doc.title || t("soan_giang.content.untitled")}
                </p>
                <a
                  href={resolveDocViewUrl(doc.uri)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 dark:text-primary-400 dark:hover:bg-dark-700 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium hover:bg-gray-100"
                >
                  <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                  {t("soan_giang.docs.view")}
                </a>
                <button
                  type="button"
                  onClick={() => setDeleting(doc)}
                  className="dark:hover:bg-dark-700 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500"
                  title={t("soan_giang.actions.delete")}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <ExitWarningModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        title={t("soan_giang.docs.delete_title")}
        message={t("soan_giang.docs.delete_message", {
          name: deleting?.title ?? "",
        })}
        cancelText={t("soan_giang.actions.cancel")}
        confirmText={t("soan_giang.actions.delete")}
      />
    </section>
  );
};

export default forwardRef(DocList);
