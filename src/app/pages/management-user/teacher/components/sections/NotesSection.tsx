import { Controller } from "react-hook-form";
import { Textarea } from "@/components/ui";
import UniFormSection from "@/components/shared/UniFormSection";
import { useTranslation } from "react-i18next";

interface NotesSectionProps {
  control: any;
  errors: any;
  disabled?: boolean;
}

// ================================
// COMPONENT
// ================================
export function NotesSection({
  control,
  errors,
  disabled = false,
}: NotesSectionProps) {
  const { t } = useTranslation();
  return (
    <div>
      <Controller
        control={control}
        name="notes"
        render={({ field: { value, onChange } }) => (
          <div>
            <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
              {t("management_user_page.teacher.add_modal.notes")}
            </div>
            <Textarea
              placeholder={t(
                "management_user_page.teacher.add_modal.input_notes",
              )}
              rows={3}
              value={value || ""}
              onChange={onChange}
              className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
              disabled={disabled}
            />
            {errors.notes?.message && (
              <div className="mt-1 text-xs text-red-500">
                {errors.notes.message}
              </div>
            )}
          </div>
        )}
      />
    </div>
  );
}
