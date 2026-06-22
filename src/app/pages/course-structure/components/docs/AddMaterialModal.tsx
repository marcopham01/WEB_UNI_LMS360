import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CubeTransparentIcon,
  DocumentArrowUpIcon,
} from "@heroicons/react/24/outline";

import { DocScope, useDocs } from "../../hooks/useDocs";
import DocUploadPanel from "./DocUploadPanel";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";

export type MaterialTab = "interactive" | "doc";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Tab mở mặc định khi bật modal. */
  initialTab?: MaterialTab;
  /** Phạm vi tài liệu (một Bài hoặc toàn khóa). */
  scope: DocScope;
  /**
   * Người dùng chọn luồng "Tạo bài giảng tương tác" → đóng modal này và
   * kích hoạt picker H5P hiện có ở component cha. Giữ NGUYÊN luồng H5P.
   * Nếu không truyền, tab tương tác sẽ bị ẩn (vd phạm vi toàn khóa chỉ upload).
   */
  onPickInteractive?: () => void;
  /** Gọi sau khi upload xong để cha refresh danh sách tài liệu. */
  onUploaded?: () => void;
};

/**
 * Modal "Thêm học liệu" 2 tab:
 *  - Tạo bài giảng tương tác (H5P) — bàn giao về picker hiện có.
 *  - Tải tài liệu số — upload file thật.
 */
const AddMaterialModal = ({
  open,
  onClose,
  initialTab = "interactive",
  scope,
  onPickInteractive,
  onUploaded,
}: Props) => {
  const { t } = useTranslation();
  const showInteractive = !!onPickInteractive;
  const [tab, setTab] = useState<MaterialTab>(
    showInteractive ? initialTab : "doc",
  );

  const { uploading, uploadDocs } = useDocs(scope);

  // Reset tab mỗi lần mở để tôn trọng initialTab.
  useEffect(() => {
    if (open) setTab(showInteractive ? initialTab : "doc");
  }, [open, initialTab, showInteractive]);

  const handleUpload = async (files: File[]) => {
    const count = await uploadDocs(files);
    if (count > 0) {
      onUploaded?.();
      onClose();
    }
    return count;
  };

  const tabBtn = (key: MaterialTab, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => setTab(key)}
      className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
        tab === key
          ? "border-primary-500 text-primary-600 dark:text-primary-400"
          : "dark:text-dark-300 border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-white"
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <UniModal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        <span className="dark:text-dark-100 text-base font-semibold text-gray-800">
          {t("soan_giang.docs.modal.title")}
        </span>
      }
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="dark:border-dark-600 flex border-b border-gray-200">
          {showInteractive &&
            tabBtn(
              "interactive",
              t("soan_giang.docs.modal.tab_interactive"),
              <CubeTransparentIcon className="h-5 w-5" />,
            )}
          {tabBtn(
            "doc",
            t("soan_giang.docs.modal.tab_doc"),
            <DocumentArrowUpIcon className="h-5 w-5" />,
          )}
        </div>

        {tab === "interactive" && showInteractive ? (
          <div className="dark:border-dark-600 dark:bg-dark-800 flex flex-col items-center gap-4 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 py-10 text-center">
            <CubeTransparentIcon className="text-primary-500 h-10 w-10" />
            <p className="dark:text-dark-100 text-sm text-gray-600">
              {t("soan_giang.docs.modal.interactive_hint")}
            </p>
            <UniButton
              variant="primary"
              onClick={() => {
                onClose();
                onPickInteractive?.();
              }}
            >
              {t("soan_giang.docs.modal.interactive_cta")}
            </UniButton>
          </div>
        ) : (
          <DocUploadPanel uploading={uploading} onUpload={handleUpload} />
        )}
      </div>
    </UniModal>
  );
};

export default AddMaterialModal;
