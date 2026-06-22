import { useTranslation } from "react-i18next";
import { UniButton } from "@/components/shared/UniButton";
import ProgramIcon from "@/assets/icons/ProgramIcon";
import PlusIcon from "@/assets/icons/PlusIcon";

interface EmptyStateProps {
  hasActiveFilters: boolean;
  onAddNew: () => void;
}

export default function EmptyState({
  hasActiveFilters,
  onAddNew,
}: EmptyStateProps) {
  const { t } = useTranslation();

  return (
    <div className="flex h-96 items-center justify-center">
      <div className="text-center">
        <div className="dark:bg-dark-700 mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
          <ProgramIcon className="dark:text-dark-400 h-10 w-10 text-gray-400" />
        </div>
        <h3 className="dark:text-dark-100 mb-2 text-lg font-medium text-gray-900">
          {t("programs_page.empty.title")}
        </h3>
        <p className="dark:text-dark-300 mb-4 text-sm text-gray-500">
          {hasActiveFilters
            ? t("programs_page.empty.filter_no_results")
            : t("programs_page.empty.no_items")}
        </p>
        {!hasActiveFilters && (
          <UniButton
            variant="orange"
            icon={<PlusIcon className="size-4" />}
            onClick={onAddNew}
          >
            {t("programs_page.buttons.add_first")}
          </UniButton>
        )}
      </div>
    </div>
  );
}
