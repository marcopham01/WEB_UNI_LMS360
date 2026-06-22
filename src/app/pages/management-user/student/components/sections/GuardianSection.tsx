import { Controller } from "react-hook-form";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { useTranslation } from "react-i18next";
import { FormSection } from "../../../components/FormComponents";

interface GuardianSectionProps {
  register?: any;
  control: any;
  errors: any;
  disabled?: boolean;
}

// ================================
// CONSTANTS
// ================================
const FORM_SECTIONS = {
  GUARDIAN: "Thông tin người giám hộ",
} as const;

// ================================
// COMPONENT
// ================================
export function GuardianSection({
  control,
  register,
  errors,
  disabled = false,
}: GuardianSectionProps) {
  const { t } = useTranslation();
  return (
    <FormSection
      title={t("management_user_page.student.add_modal.title_section_guardian")}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="guardian_name"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.guardian_name")}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.input_guardian_name",
              )}
              value={value || ""}
              onChange={onChange}
              error={errors.guardian_name?.message}
              disabled={disabled}
            />
          )}
        />
        <Controller
          control={control}
          name="guardian_phone"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.guardian_phone")}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.input_guardian_phone",
              )}
              value={value || ""}
              onChange={onChange}
              error={errors.guardian_phone?.message}
              disabled={disabled}
            />
          )}
        />
      </div>
    </FormSection>
  );
}
