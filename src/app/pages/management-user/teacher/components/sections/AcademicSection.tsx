import { Controller } from "react-hook-form";
import { Input, Button } from "@/components/ui";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { FormSection } from "../../../components/FormComponents";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { FacultiesApi } from "@/apis/modules/faculties";

interface AcademicSectionProps {
  register: any;
  control: any;
  errors: any;
  subjects: string[];
  newSubject: string;
  setNewSubject: (value: string) => void;
  addSubject: () => void;
  removeSubject: (subject: string) => void;
  disabled?: boolean;
}

// Constants
// academic_degree: BE enum = tien_si | thac_si | cu_nhan | ky_su | trung_cap | cao_dang
const ACADEMIC_DEGREE_LABELS = [
  { value: "tien_si", label: "Tiến sĩ" },
  { value: "thac_si", label: "Thạc sĩ" },
  { value: "cu_nhan", label: "Cử nhân" },
  { value: "ky_su", label: "Kỹ sư" },
  { value: "trung_cap", label: "Trung cấp" },
  { value: "cao_dang", label: "Cao đẳng" },
];
// ================================
// COMPONENT
// ================================
export function AcademicSection({
  register,
  control,
  errors,
  subjects,
  newSubject,
  setNewSubject,
  addSubject,
  removeSubject,
  disabled = false,
}: AcademicSectionProps) {
  const { t } = useTranslation();
  const [optionsFaculties, setOptionsFaculties] = useState<any[]>([]);
  const [optionsMajors, setOptionsMajors] = useState<any[]>([]);

  const fetchFaculties = async () => {
    try {
      const res = await FacultiesApi.getFaculties({
        page_id: 1,
        per_page: 100,
      });
      setOptionsFaculties(
        (res?.items ?? []).map((faculty: any) => ({
          value: faculty.id,
          label: faculty.title,
        })),
      );
    } catch {
      setOptionsFaculties([]);
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  return (
    <FormSection
      title={t("management_user_page.teacher.add_modal.title_section_academic")}
    >
      {/* Faculty and Major */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="faculty_id"
          rules={{
            required: t(
              "management_user_page.teacher.add_modal.lecturer_of_faculty_required",
            ),
          }}
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t(
                  "management_user_page.teacher.add_modal.lecturer_of_faculty",
                )}
                <span className="text-red-500"> *</span>
              </div>
              <UniSelectForm
                placeholder={t(
                  "management_user_page.teacher.add_modal.choose_faculty",
                )}
                options={optionsFaculties}
                value={value ? value.toString() : ""}
                onChange={(v) => onChange(Number(v))}
                disabled={disabled}
              />
            </div>
          )}
        />
        <Controller
          control={control}
          name="major_id"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.teacher.add_modal.lecturer_of_major")}
              </div>
              <UniSelectForm
                placeholder={t(
                  "management_user_page.teacher.add_modal.choose_major",
                )}
                options={optionsMajors}
                value={value ? value.toString() : ""}
                onChange={(v) => onChange(Number(v))}
                disabled={disabled}
              />
            </div>
          )}
        />
      </div>

      {/* Specialization and Position */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="specialization"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.teacher.add_modal.specialization")}
              type="text"
              placeholder={t(
                "management_user_page.teacher.add_modal.input_specialization",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />
        <Controller
          control={control}
          name="position"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.teacher.add_modal.position")}
              required={true}
              type="text"
              placeholder={t(
                "management_user_page.teacher.add_modal.input_position",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />
      </div>

      {/* Academic Title and Degree */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="academic_degree"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.teacher.add_modal.academic_degree")}
              </div>
              <UniSelectForm
                placeholder={t(
                  "management_user_page.teacher.add_modal.choose_academic_degree",
                )}
                options={ACADEMIC_DEGREE_LABELS}
                value={value || ""}
                onChange={onChange}
                disabled={disabled}
              />
            </div>
          )}
        />
        <Controller
          control={control}
          name="employment_type"
          render={({ field: { value, onChange } }) => (
            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("management_user_page.teacher.add_modal.employment_type")}
              </div>
              <UniSelectForm
                placeholder={t(
                  "management_user_page.teacher.add_modal.choose_employment_type",
                )}
                options={[
                  { value: "chinh_thuc", label: "Chính thức" },
                  { value: "hop_dong", label: "Hợp đồng" },
                  { value: "thinh_giang", label: "Thỉnh giảng" },
                  { value: "ban_thoi_gian", label: "Bán thời gian" },
                ]}
                value={value || ""}
                onChange={onChange}
                disabled={disabled}
              />
            </div>
          )}
        />
      </div>

      {/* Hire Date and Experience */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="hire_date"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.teacher.add_modal.hire_date")}
              required={true}
              type="date"
              placeholder="DD/MM/YYYY"
              value={value || ""}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />
        <Controller
          control={control}
          name="teaching_experience"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t(
                "management_user_page.teacher.add_modal.teaching_experience",
              )}
              required={true}
              type="number"
              placeholder={t(
                "management_user_page.teacher.add_modal.input_teaching_experience",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={disabled}
            />
          )}
        />
      </div>

      {/* Certificates */}
      <Controller
        control={control}
        name="certificates"
        render={({ field: { value, onChange } }) => (
          <UniInputForm
            label={t("management_user_page.teacher.add_modal.certificates")}
            type="text"
            placeholder={t(
              "management_user_page.teacher.add_modal.input_certificates",
            )}
            value={value || ""}
            onChange={onChange}
            error={errors.certificates?.message}
            disabled={disabled}
          />
        )}
      />

      {/* Subjects Taught */}
      <div className="space-y-2">
        <div className="dark:text-dark-200 text-sm font-medium text-gray-700">
          {t("management_user_page.teacher.add_modal.subjects_taught")}
        </div>
        <div className="mb-2 flex flex-wrap gap-2">
          {subjects.map((subject, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800"
            >
              {subject}
              <button
                type="button"
                onClick={() => removeSubject(subject)}
                className="ml-1 hover:text-blue-600"
                disabled={disabled}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Nhập môn lập trình (ICS101)"
            disabled={disabled}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSubject();
              }
            }}
          />
          <Button
            type="button"
            onClick={addSubject}
            variant="outlined"
            className="whitespace-nowrap"
            disabled={disabled}
          >
            Thêm
          </Button>
        </div>
      </div>
    </FormSection>
  );
}
