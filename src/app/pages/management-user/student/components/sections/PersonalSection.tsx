import { Controller } from "react-hook-form";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { Textarea } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { FormSection } from "../../../components/FormComponents";

import { commonApi } from "@/apis/modules/common";
import { useEffect, useState } from "react";

// ================================
// TYPES & INTERFACES
// ================================

interface PersonalSectionProps {
  register?: any;
  control: any;
  errors: any;
  disabled?: boolean;
}

// ================================
// CONSTANTS
// ================================
const FORM_SECTIONS = {
  PERSONAL: "Thông tin cá nhân",
} as const;

const SELECT_OPTIONS = {
  // Personal Options
  GENDERS: [
    { value: "male", label: "Nam" },
    { value: "female", label: "Nữ" },
    { value: "other", label: "Khác" },
  ],

  ETHNICITIES: [
    { value: "Kinh", label: "Kinh" },
    { value: "Tay", label: "Tày" },
    { value: "Thai", label: "Thái" },
    { value: "Muong", label: "Mường" },
    { value: "Other", label: "Khác" },
  ],

  NATIONALITIES: [
    { value: "Việt Nam", label: "Việt Nam" },
    { value: "Other", label: "Khác" },
  ],

  WARDS: [
    { value: "phuong_1", label: "Phường 1" },
    { value: "phuong_2", label: "Phường 2" },
    { value: "phuong_3", label: "Phường 3" },
  ],

  PROVINCES: [
    { value: "hcm", label: "TP. Hồ Chí Minh" },
    { value: "hanoi", label: "Hà Nội" },
    { value: "danang", label: "Đà Nẵng" },
    { value: "cantho", label: "Cần Thơ" },
  ],
} as const;

// ================================
// COMPONENT
// ================================
export function PersonalSection({
  control,
  register,
  errors,
  disabled = false,
}: PersonalSectionProps) {
  const { t } = useTranslation();
  const [optionsWard, setOptionsWard] = useState<any[]>([]);
  const [optionsProvinces, setOptionsProvinces] = useState<any[]>([]);

  useEffect(() => {
    fetchWards();
    fetchProvinces();
  }, []);

  const fetchWards = async () => {
    const res = await commonApi.getWards();
    setOptionsWard(res.data);
  };
  const fetchProvinces = async () => {
    const res = await commonApi.getProvinces();
    setOptionsProvinces(res.data);
  };

  return (
    <>
      <FormSection
        title={t(
          "management_user_page.student.add_modal.title_section_personal",
        )}
      >
        {/* Basic Information */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="fullname"
            rules={{
              required: t(
                "management_user_page.student.add_modal.required_fullname",
              ),
            }}
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t("management_user_page.student.add_modal.fullname")}
                required={true}
                type="text"
                placeholder={t(
                  "management_user_page.student.add_modal.input_fullname",
                )}
                value={value || ""}
                onChange={onChange}
                error={errors.fullname?.message}
                disabled={disabled}
              />
            )}
          />
          <Controller
            control={control}
            name="date_of_birth"
            rules={{
              required: t(
                "management_user_page.student.add_modal.required_date_of_birth",
              ),
            }}
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t(
                  "management_user_page.student.add_modal.date_of_birth",
                )}
                required={true}
                type="date"
                placeholder={"DD/MM/YYYY"}
                value={value || ""}
                onChange={onChange}
                error={errors.date_of_birth?.message}
                disabled={disabled}
              />
            )}
          />
        </div>

        {/* Student Information */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="code"
            rules={{
              required: t(
                "management_user_page.student.add_modal.required_student_code",
              ),
            }}
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t("management_user_page.student.add_modal.student_code")}
                required={true}
                type="text"
                placeholder={t(
                  "management_user_page.student.add_modal.input_student_code",
                )}
                value={value || ""}
                onChange={onChange}
                error={errors.code?.message}
                disabled={disabled}
              />
            )}
          />
          <Controller
            control={control}
            name="ministry_id"
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t("management_user_page.student.add_modal.ministry_id")}
                type="text"
                placeholder={t(
                  "management_user_page.student.add_modal.input_ministry_id",
                )}
                value={value || ""}
                onChange={onChange}
                error={errors.ministry_id?.message}
                disabled={disabled}
              />
            )}
          />
        </div>

        {/* Identity Information */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="identity_card"
            rules={{
              required: t(
                "management_user_page.student.add_modal.required_identity_card",
              ),
            }}
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t(
                  "management_user_page.student.add_modal.identity_card",
                )}
                required={true}
                type="text"
                placeholder={t(
                  "management_user_page.student.add_modal.input_identity_card",
                )}
                value={value || ""}
                onChange={onChange}
                error={errors.identity_card?.message}
                disabled={disabled}
              />
            )}
          />
          <Controller
            control={control}
            name="gender"
            render={({ field: { value, onChange } }) => (
              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("management_user_page.student.add_modal.gender")}
                </div>
                <UniSelectForm
                  options={[
                    { value: "male", label: t("common.male") },
                    { value: "female", label: t("common.female") },
                    { value: "other", label: t("common.other") },
                  ]}
                  value={value || "other"}
                  onChange={onChange}
                  disabled={disabled}
                />
              </div>
            )}
          />
        </div>

        {/* Identity Card Details */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="identity_card_issue_date"
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t(
                  "management_user_page.student.add_modal.identity_card_issue_date",
                )}
                type="date"
                placeholder={"DD/MM/YYYY"}
                value={value || ""}
                onChange={onChange}
                disabled={disabled}
              />
            )}
          />
          <Controller
            control={control}
            name="identity_card_issue_place"
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t(
                  "management_user_page.student.add_modal.identity_card_issue_place",
                )}
                type="text"
                value={value || "Công an"}
                onChange={onChange}
                disabled={disabled}
              />
            )}
          />
        </div>

        {/* Contact Information */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="phone"
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t("management_user_page.student.add_modal.phone")}
                type="text"
                placeholder={t(
                  "management_user_page.student.add_modal.input_phone",
                )}
                value={value || ""}
                onChange={onChange}
                disabled={disabled}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            rules={{
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: t(
                  "management_user_page.student.add_modal.email_invalid",
                ),
              },
            }}
            render={({ field: { value, onChange } }) => (
              <UniInputForm
                label={t("management_user_page.student.add_modal.email")}
                type="email"
                placeholder={t(
                  "management_user_page.student.add_modal.input_email",
                )}
                value={value || ""}
                onChange={onChange}
                error={errors.email?.message}
                disabled={disabled}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="academic_status"
            rules={{
              required: t(
                "management_user_page.student.add_modal.required_academic_status",
              ),
            }}
            render={({ field: { value, onChange } }) => (
              <div>
                <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                  {t("management_user_page.student.add_modal.academic_status")}
                  <span className="text-red-500"> *</span>
                </div>
                <UniSelectForm
                  placeholder={t(
                    "management_user_page.student.add_modal.choose_academic_status",
                  )}
                  options={[
                    { value: "studying", label: t("common.studying") },
                    { value: "graduated", label: t("common.graduated") },
                    { value: "suspended", label: t("common.suspended") },
                    { value: "dropped_out", label: t("common.dropped_out") },
                  ]}
                  value={value || ""}
                  onChange={onChange}
                  disabled={disabled}
                />
              </div>
            )}
          />
        </div>
      </FormSection>

      <div className="grid grid-cols-3 gap-6">
        {/* Demographics */}
        <Controller
          control={control}
          name="ethnicity"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.ethnicity")}
              type="text"
              value={value || "Kinh"}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />

        <Controller
          control={control}
          name="nationality"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.nationality")}
              type="text"
              value={value || "Việt Nam"}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />
        <Controller
          control={control}
          name="religion"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.religion")}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.input_religion",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />

        <Controller
          control={control}
          name="address"
          rules={{
            required: t(
              "management_user_page.student.add_modal.required_address",
            ),
          }}
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.address")}
              required={true}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.input_address",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />
        <Controller
          control={control}
          name="ward"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.student.add_modal.ward")}
              </div>
              <UniSelectForm
                placeholder={t(
                  "management_user_page.student.add_modal.choose_ward",
                )}
                options={optionsWard}
                value={value || ""}
                onChange={onChange}
                disabled={disabled}
              />
            </div>
          )}
        />

        <Controller
          control={control}
          name="province"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.student.add_modal.province")}
              </div>
              <UniSelectForm
                placeholder={t(
                  "management_user_page.student.add_modal.choose_province",
                )}
                options={optionsProvinces}
                value={value || ""}
                onChange={onChange}
                disabled={disabled}
              />
              {errors.province?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.province.message}
                </div>
              )}
            </div>
          )}
        />
      </div>

      <div className="mb-6">
        <Controller
          control={control}
          name="description"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.student.add_modal.description")}
              </div>
              <Textarea
                placeholder={t(
                  "management_user_page.student.add_modal.input_description",
                )}
                rows={3}
                value={value || ""}
                onChange={onChange}
                className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
              />
              {errors.description?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.description.message}
                </div>
              )}
            </div>
          )}
        />
      </div>
    </>
  );
}
