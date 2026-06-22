import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowUpTrayIcon,
  DocumentArrowUpIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { toast } from "sonner";

import {
  DOC_ACCEPT,
  DOC_FORMAT_LABEL,
  DOC_GROUP_ICON,
  getDocGroup,
} from "./docFile";
import { Upload } from "@/components/ui/Form/Upload";
import { UniButton } from "@/components/shared/UniButton";
import { Spinner } from "@/components/ui";
import { formatBytes } from "@/utils/fileUtils";

type Props = {
  uploading: boolean;
  /** Trả về số file upload thành công. */
  onUpload: (files: File[]) => Promise<number>;
};

/**
 * Vùng kéo-thả / chọn file cho tab "Tải tài liệu số".
 * Người dùng chọn nhiều file → bấm UPLOAD → mỗi file thành 1 tài liệu.
 */
const DocUploadPanel = ({ uploading, onUpload }: Props) => {
  const { t } = useTranslation();
  const [files, setFiles] = useState<File[]>([]);

  const addFiles = (incoming: File[]) => {
    if (!incoming.length) return;
    setFiles((prev) => {
      // Khử trùng theo (name + size) để tránh chọn lại cùng file.
      const seen = new Set(prev.map((f) => `${f.name}:${f.size}`));
      const merged = [...prev];
      for (const f of incoming) {
        const key = `${f.name}:${f.size}`;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(f);
        }
      }
      return merged;
    });
  };

  const removeFile = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleUpload = async () => {
    if (files.length === 0) return;
    const count = await onUpload(files);
    if (count > 0) {
      toast.success(t("soan_giang.docs.toasts.upload_success", { count }));
      setFiles([]);
    }
  };

  return (
    <div className="space-y-4">
      <p className="dark:text-dark-300 text-sm text-gray-500">
        {t("soan_giang.docs.upload.subtitle")}
      </p>

      {/* Drop / choose zone */}
      {/* `multiple` phải đi qua inputProps — Upload chỉ spread inputProps lên
          <input>, các prop top-level khác rơi vào render-prop (không tới input). */}
      <Upload
        accept={DOC_ACCEPT}
        inputProps={{ multiple: true }}
        onChange={addFiles}
      >
        {({ onClick }: { onClick: () => void }) => (
          <button
            type="button"
            onClick={onClick}
            disabled={uploading}
            className="dark:border-dark-500 dark:bg-dark-800 dark:hover:border-primary-400 hover:border-primary-400 flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            <DocumentArrowUpIcon className="text-primary-500 h-10 w-10" />
            <span className="dark:text-dark-100 text-sm font-medium text-gray-700">
              {t("soan_giang.docs.upload.choose_prompt")}
            </span>
            <span className="dark:text-dark-300 text-xs text-gray-400">
              {DOC_FORMAT_LABEL}
            </span>
            <span className="bg-primary-500 mt-2 inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium text-white">
              <ArrowUpTrayIcon className="h-4 w-4" />
              {t("soan_giang.docs.upload.choose_file")}
            </span>
          </button>
        )}
      </Upload>

      {/* Selected files */}
      {files.length === 0 ? (
        <p className="dark:text-dark-300 text-center text-xs text-gray-400">
          {t("soan_giang.docs.upload.no_file")}
        </p>
      ) : (
        <ul className="space-y-2">
          {files.map((file, index) => {
            const group = getDocGroup(file.name);
            return (
              <li
                key={`${file.name}-${file.size}-${index}`}
                className="dark:border-dark-600 dark:bg-dark-800 flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2"
              >
                <span className="text-xl">{DOC_GROUP_ICON[group]}</span>
                <div className="min-w-0 flex-1">
                  <p className="dark:text-dark-100 truncate text-sm text-gray-800">
                    {file.name}
                  </p>
                  <p className="dark:text-dark-300 text-xs text-gray-400">
                    {formatBytes(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={uploading}
                  className="dark:hover:bg-dark-700 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500 disabled:opacity-50"
                  title={t("soan_giang.actions.delete")}
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-end gap-2 pt-2">
        <UniButton
          variant="primary"
          disabled={files.length === 0 || uploading}
          icon={
            uploading ? (
              <Spinner color="primary" className="h-4 w-4" />
            ) : (
              <ArrowUpTrayIcon className="h-4 w-4" />
            )
          }
          onClick={handleUpload}
        >
          {uploading
            ? t("soan_giang.docs.upload.uploading")
            : t("soan_giang.docs.upload.upload_btn")}
        </UniButton>
      </div>
    </div>
  );
};

export default DocUploadPanel;
