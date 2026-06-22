import { useTranslation } from "react-i18next";
import { UniButton } from "@/components/shared/UniButton";

import PlusIcon from "@/assets/icons/PlusIcon";

type ActionsGroupProps = {
  onAddNewNominalClass: any;
  // Kept optional so existing callers compile; only "Thêm lớp danh nghĩa" is shown.
  onAddNewNominalClassByFile?: any;
  onDownloadTemplate?: any;
  onExportExcel?: any;
  onExportPdf?: any;
  onDelete?: any;
};

const ActionsGroup = ({ onAddNewNominalClass }: ActionsGroupProps) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap gap-3">
      <UniButton
        variant="orange"
        icon={<PlusIcon className="size-4 shrink-0" />}
        onClick={onAddNewNominalClass}
      >
        {t("train_ops.nominal_class.actions.add_nominal_class")}
      </UniButton>
    </div>
  );
};

export default ActionsGroup;
