import { useTranslation } from "react-i18next";
import { UniButton } from "@/components/shared/UniButton";
import PlusIcon from "@/assets/icons/PlusIcon";

interface ActionButtonsProps {
  onAddNew: () => void;
}

export default function ActionButtons({ onAddNew }: ActionButtonsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap gap-3">
      <UniButton
        variant="orange"
        icon={<PlusIcon className="size-4" />}
        onClick={onAddNew}
      >
        {t("programs_page.buttons.add_new")}
      </UniButton>
    </div>
  );
}
