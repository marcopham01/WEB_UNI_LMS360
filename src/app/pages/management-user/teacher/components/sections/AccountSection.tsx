import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormSection } from "../../../components/FormComponents";

// ================================
// TYPES & INTERFACES

interface AccountSectionProps {
  register: any;
  control: any;
  errors: any;
  disabled?: boolean;
  // When true, the username field is permanently read-only. Username is the
  // login key (and the BE update endpoint does not accept changing it), so the
  // detail/edit page locks it while the create form keeps it editable.
  lockUsername?: boolean;
}

const SELECT_OPTIONS = {
  // Account Options
  ROLES: [
    { value: "teacher", label: "normal_teacher" },
    { value: "head_teacher", label: "head_teacher" },
    { value: "vice_head", label: "vice_head" },
  ],
};

// ================================
// COMPONENT
// ================================
export function AccountSection({
  control,
  register,
  errors,
  disabled = false,
  lockUsername = false,
}: AccountSectionProps) {
  const { t } = useTranslation();
  return (
    <FormSection
      title={t("management_user_page.teacher.add_modal.title_section_account")}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UniInputForm
          label={t("management_user_page.teacher.add_modal.username")}
          required={!lockUsername}
          type="text"
          placeholder={t(
            "management_user_page.teacher.add_modal.input_username",
          )}
          error={errors.username?.message}
          {...register(
            "username",
            lockUsername
              ? {}
              : {
                  required: t(
                    "management_user_page.teacher.add_modal.required_username",
                  ),
                },
          )}
          disabled={disabled || lockUsername}
        />
        <UniInputForm
          label={t("management_user_page.teacher.add_modal.password")}
          required={true}
          type="password"
          placeholder={t(
            "management_user_page.teacher.add_modal.input_password",
          )}
          error={errors.password?.message}
          {...register("password", {
            required: t(
              "management_user_page.teacher.add_modal.required_password",
            ),
          })}
          disabled={disabled}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="role"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.teacher.add_modal.role")}
              </div>
              <UniSelectForm
                options={SELECT_OPTIONS.ROLES.map((role) => ({
                  value: role.value,
                  label: t(
                    `management_user_page.teacher.add_modal.${role.label}`,
                  ),
                }))}
                value={value || "teacher"}
                onChange={onChange}
                disabled={disabled}
              />
            </div>
          )}
        />
        <Controller
          control={control}
          name="account_status"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.teacher.add_modal.account_status")}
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
