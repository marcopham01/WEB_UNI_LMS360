import { Controller, useWatch } from "react-hook-form";
import { useEffect } from "react";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { useTranslation } from "react-i18next";
import useMajors from "../../../services/useMajors";
import useTrainingPrograms from "../../../services/useTrainingPrograms";
import useNominalClasses from "../../../services/useNominalClasses";
import useFaculties from "../../../services/useFaculties";
import useAcademicYears from "../../../services/useAcademicYears";
import { FormSection } from "../../../components/FormComponents";

interface AcademicSectionProps {
  register?: any;
  control: any;
  errors: any;
  setValue?: any;
  disabled?: boolean;
}

// ================================
// COMPONENT
// ================================
export function AcademicSection({
  control,
  register,
  errors,
  setValue,
  disabled = false,
}: AcademicSectionProps) {
  const { t } = useTranslation();

  // Fetch data from APIs
  const { faculties, isLoading: facultiesLoading } = useFaculties();
  const { majors, isLoading: majorsLoading } = useMajors({ status: "active" });
  const { trainingPrograms, isLoading: trainingProgramsLoading } =
    useTrainingPrograms();
  const { academicYearOptions, isLoading: academicYearsLoading } =
    useAcademicYears();
  const { nominalClasses, isLoading: nominalClassesLoading } =
    useNominalClasses({
      status: "active",
    });

  // Transform API data to dropdown options
  const facultyOptions = faculties?.map((faculty) => ({
    value: faculty.id,
    label: faculty.title || faculty.name,
  }));

  const majorOptions = majors?.map((major) => ({
    value: major.id,
    label: major.title,
  }));

  const trainingProgramOptions = trainingPrograms?.map((program) => ({
    value: program.id,
    label: program.program_name,
  }));

  const nominalClassOptions = nominalClasses?.map((nominalClass) => ({
    value: nominalClass.id,
    label: nominalClass.title,
  }));

  return (
    <>
      <FormSection
        title={t(
          "management_user_page.student.add_modal.title_section_academic",
        )}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Sinh viên thuộc khoa */}
            <Controller
              control={control}
              name="faculty_id"
              rules={{
                required: t(
                  "management_user_page.student.add_modal.required_faculty",
                ),
              }}
              render={({ field: { value, onChange } }) => (
                <div>
                  <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                    {t("management_user_page.student.add_modal.faculty")}
                    <span className="text-red-500"> *</span>
                  </div>
                  <UniSelectForm
                    placeholder={t(
                      "management_user_page.student.add_modal.choose_faculty",
                    )}
                    options={facultyOptions || []}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                    disabled={disabled || facultiesLoading}
                  />
                </div>
              )}
            />

            {/* Sinh viên thuộc CTĐT */}
            <Controller
              control={control}
              name="training_program_id"
              rules={{
                required: t(
                  "management_user_page.student.add_modal.required_training_program",
                ),
              }}
              render={({ field: { value, onChange } }) => (
                <div>
                  <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                    {t(
                      "management_user_page.student.add_modal.training_program",
                    )}
                    <span className="text-red-500"> *</span>
                  </div>
                  <UniSelectForm
                    placeholder={t(
                      "management_user_page.student.add_modal.choose_training_program",
                    )}
                    options={trainingProgramOptions || []}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                    disabled={disabled || trainingProgramsLoading}
                  />
                </div>
              )}
            />

            {/* Hệ số năm đào tạo */}
            <Controller
              control={control}
              name="training_duration"
              render={({ field: { value, onChange } }) => (
                <UniInputForm
                  label={t(
                    "management_user_page.student.add_modal.training_duration",
                  )}
                  type="text"
                  placeholder={t(
                    "management_user_page.student.add_modal.according_to_program",
                  )}
                  value={value || ""}
                  onChange={onChange}
                  disabled={true}
                />
              )}
            />

            {/* Khóa nhập học */}
            <Controller
              control={control}
              name="admission_course"
              render={({ field: { value, onChange } }) => (
                <UniInputForm
                  label={t(
                    "management_user_page.student.add_modal.admission_course",
                  )}
                  type="text"
                  placeholder={t(
                    "management_user_page.student.add_modal.according_to_year",
                  )}
                  value={value || ""}
                  onChange={onChange}
                  disabled={true}
                />
              )}
            />

            {/* Lớp danh nghĩa */}
            <Controller
              control={control}
              name="nominal_class_id"
              rules={{
                required: t(
                  "management_user_page.student.add_modal.required_nominal_class",
                ),
              }}
              render={({ field: { value, onChange } }) => (
                <div>
                  <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                    {t("management_user_page.student.add_modal.nominal_class")}
                    <span className="text-red-500"> *</span>
                  </div>
                  <UniSelectForm
                    placeholder={t(
                      "management_user_page.student.add_modal.choose_nominal_class",
                    )}
                    options={nominalClassOptions || []}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                    disabled={disabled || nominalClassesLoading}
                  />
                </div>
              )}
            />
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Sinh viên thuộc ngành */}
            <Controller
              control={control}
              name="major_id"
              rules={{
                required: t(
                  "management_user_page.student.add_modal.required_major",
                ),
              }}
              render={({ field: { value, onChange } }) => (
                <div>
                  <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                    {t("management_user_page.student.add_modal.major")}
                    <span className="text-red-500"> *</span>
                  </div>
                  <UniSelectForm
                    placeholder={t(
                      "management_user_page.student.add_modal.choose_major",
                    )}
                    options={majorOptions || []}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                    disabled={disabled || majorsLoading}
                  />
                </div>
              )}
            />

            {/* Loại hình chương trình */}
            <Controller
              control={control}
              name="program_type"
              render={({ field: { value, onChange } }) => (
                <UniInputForm
                  label={t(
                    "management_user_page.student.add_modal.program_type",
                  )}
                  type="text"
                  placeholder={t(
                    "management_user_page.student.add_modal.according_to_program",
                  )}
                  value={value || ""}
                  onChange={onChange}
                  disabled={true}
                />
              )}
            />

            {/* Niên khóa */}
            <Controller
              control={control}
              name="academic_year_id"
              rules={{
                required: t(
                  "management_user_page.student.add_modal.required_academic_year",
                ),
              }}
              render={({ field: { value, onChange } }) => (
                <div>
                  <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                    {t("management_user_page.student.add_modal.academic_year")}
                    <span className="text-red-500"> *</span>
                  </div>
                  <UniSelectForm
                    placeholder={t(
                      "management_user_page.student.add_modal.choose_academic_year",
                    )}
                    options={academicYearOptions || []}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                    disabled={disabled || academicYearsLoading}
                  />
                </div>
              )}
            />

            {/* Tên khóa */}
            <Controller
              control={control}
              name="course_name"
              render={({ field: { value, onChange } }) => (
                <UniInputForm
                  label={t(
                    "management_user_page.student.add_modal.course_name",
                  )}
                  type="text"
                  placeholder={t(
                    "management_user_page.student.add_modal.according_to_class",
                  )}
                  value={value || ""}
                  onChange={onChange}
                  disabled={true}
                />
              )}
            />

            {/* Giảng viên chủ nhiệm */}
            <Controller
              control={control}
              name="homeroom_teacher"
              render={({ field: { value, onChange } }) => (
                <UniInputForm
                  label={t(
                    "management_user_page.student.add_modal.homeroom_teacher",
                  )}
                  type="text"
                  placeholder={t(
                    "management_user_page.student.add_modal.according_to_class",
                  )}
                  value={value || ""}
                  onChange={onChange}
                  disabled={true}
                />
              )}
            />
          </div>
        </div>
      </FormSection>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Cấu trúc đào tạo */}
        <Controller
          control={control}
          name="training_structure"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t(
                "management_user_page.student.add_modal.training_structure",
              )}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.according_to_program",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={true}
            />
          )}
        />

        {/* Trình độ đào tạo */}
        <Controller
          control={control}
          name="training_level"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.training_level")}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.according_to_program",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={true}
            />
          )}
        />

        {/* Hệ đào tạo */}
        <Controller
          control={control}
          name="training_system"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t(
                "management_user_page.student.add_modal.training_system",
              )}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.according_to_program",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={true}
            />
          )}
        />

        {/* Hình thức đào tạo */}
        <Controller
          control={control}
          name="training_form"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.training_form")}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.according_to_program",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={true}
            />
          )}
        />

        {/* Văn bằng */}
        <Controller
          control={control}
          name="degree"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t("management_user_page.student.add_modal.degree")}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.according_to_program",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={true}
            />
          )}
        />

        {/* Tổng số tín chỉ yêu cầu để tốt nghiệp */}
        <Controller
          control={control}
          name="total_credits_required"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t(
                "management_user_page.student.add_modal.total_credits_required",
              )}
              type="text"
              placeholder={t(
                "management_user_page.student.add_modal.according_to_program",
              )}
              value={value || ""}
              onChange={onChange}
              disabled={true}
            />
          )}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Ngày nhập học */}
        <Controller
          control={control}
          name="enrollment_date"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t(
                "management_user_page.student.add_modal.enrollment_date",
              )}
              type="date"
              placeholder="DD/MM/YYYY"
              value={value || ""}
              onChange={onChange}
              error={errors.enrollment_date?.message}
              disabled={disabled}
            />
          )}
        />

        {/* Ngày tốt nghiệp (dự kiến) */}
        <Controller
          control={control}
          name="expected_graduation_date"
          render={({ field: { value, onChange } }) => (
            <UniInputForm
              label={t(
                "management_user_page.student.add_modal.expected_graduation_date",
              )}
              type="date"
              placeholder="DD/MM/YYYY"
              value={value || ""}
              onChange={onChange}
              error={errors.expected_graduation_date?.message}
              disabled={disabled}
            />
          )}
        />
      </div>
    </>
  );
}
