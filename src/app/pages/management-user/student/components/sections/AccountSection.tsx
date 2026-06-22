import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormSection } from "../../../components/FormComponents";

interface AccountSectionProps {
  register: any;
  control: any;
  errors: any;
  disabled?: boolean;
}

// ================================
// COMPONENT
// ================================
export function AccountSection({
  control,
  register,
  errors,
  disabled = false,
}: AccountSectionProps) {
  const { t } = useTranslation();
  return (
    <FormSection
      title={t("management_user_page.student.add_modal.title_section_account")}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UniInputForm
          label={t("management_user_page.student.add_modal.username")}
          required={true}
          type="text"
          placeholder={t(
            "management_user_page.student.add_modal.input_username",
          )}
          error={errors.username?.message}
          {...register("username", {
            required: t(
              "management_user_page.student.add_modal.required_username",
            ),
          })}
          disabled={disabled}
        />
        <UniInputForm
          label={t("management_user_page.student.add_modal.password")}
          required={true}
          type="password"
          placeholder={t(
            "management_user_page.student.add_modal.input_password",
          )}
          error={errors.password?.message}
          {...register("password", {
            required: t(
              "management_user_page.student.add_modal.required_password",
            ),
          })}
          disabled={disabled}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="account_status"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.student.add_modal.account_status")}
              </div>
              <UniSelectForm
                options={[
                  { value: "active", label: t("common.active") },
                  { value: "inactive", label: t("common.inactive") },
                ]}
                value={value || "active"}
                onChange={onChange}
                disabled={disabled}
              />
            </div>
          )}
        />
      </div>
    </FormSection>
  );
}
