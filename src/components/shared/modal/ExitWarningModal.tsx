import { useTranslation } from "react-i18next";
import { UniModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";

interface ExitWarningModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  cancelText?: string;
  confirmText?: string;
}

export default function ExitWarningModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  cancelText,
  confirmText,
}: ExitWarningModalProps) {
  const { t } = useTranslation();

  return (
    <UniModal
      open={open}
      onClose={onClose}
      title={
        <span className="text-base font-semibold text-gray-800 dark:text-gray-200">
          {title ||
            t("common.exit_warning.title", {
              defaultValue: "Bạn vẫn đang nhập thông tin. Xác nhận thoát?",
            })}
        </span>
      }
      size="md"
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          <UniButton
            variant="outline"
            onClick={onClose}
            className="w-24"
            type="button"
          >
            {cancelText ||
              t("common.exit_warning.cancel", { defaultValue: "Quay lại" })}
          </UniButton>
          <UniButton
            variant="primary"
            onClick={onConfirm}
            className="w-24"
            type="button"
          >
            {confirmText ||
              t("common.exit_warning.confirm", { defaultValue: "Đồng ý" })}
          </UniButton>
        </div>
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <span className="text-lg font-bold text-red-600 dark:text-red-400">
            !
          </span>
        </div>
        <div className="flex-1">
          <p className="text-sm text-red-600 dark:text-red-400">
            {message ||
              t("common.exit_warning.message", {
                defaultValue:
                  "Thông tin bạn đã nhập sẽ bị mất và sẽ phải nhập lại từ đầu. Bạn có chắc chắn muốn thoát?",
              })}
          </p>
        </div>
      </div>
    </UniModal>
  );
}
